import {
  AdditiveBlending,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  ShaderMaterial,
  TorusGeometry,
  BoxGeometry,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";
import { plates, type Plate } from "@/content/nucleo";
import { copy } from "@/content";
import { band, dowelPin, markEmboss, markSeamLine, plateBody, polarRing, raisedRing } from "./geometry";
import { groovesTexture, knurlTexture, rimTexture, shadowTexture, turnedTexture } from "./textures";

export type Tier = "high" | "mid";

/** Millimetres → world units (cm). */
const MM = 0.1;
const CHAMFER = 0.7 * MM;
/** Vertical gap between plates in the exploded view (units). */
export const EXPLODE_GAP = 1.35;

export const CYAN = new Color("#00D1FF");
const CHANNEL_OFF = new Color("#0c1826");

export type PlateRig = {
  plate: Plate;
  index: number;
  radius: number;
  thickness: number;
  /** y of the plate centre when the stack is in register (units, stack centred on 0). */
  alignedY: number;
  /** Slot in the exploded view, +2.5 (top) … -2.5 (bottom). */
  slot: number;
  group: Group;
  channel: MeshBasicMaterial;
  halo: ShaderMaterial;
  /** The transmissive glass meshes (swapped to the mid-tier material if frames drop). */
  glassMeshes: Mesh[];
};

export type NucleoModel = {
  root: Group;
  tilt: Group;
  spin: Group;
  rigs: PlateRig[];
  seam: MeshBasicMaterial;
  seamHalo: ShaderMaterial;
  shadow: MeshBasicMaterial;
  shadowMesh: Mesh;
  height: number;
  /** Replace transmission with a tinted metal (mid tier, or when the frame rate drops). */
  dropTransmission: () => void;
  dispose: () => void;
};

const haloVertex = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const haloFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uIntensity;
varying vec3 vN;
varying vec3 vV;
void main() {
  float f = pow(abs(dot(normalize(vN), normalize(vV))), 3.0);
  gl_FragColor = vec4(uColor, f * uIntensity);
}`;

/** Soft additive sheath around a lit channel: the page's only "bloom", tied to the channel only. */
function haloMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: haloVertex,
    fragmentShader: haloFragment,
    uniforms: { uColor: { value: new Color(0.0, 0.82, 1.0) }, uIntensity: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

function baseMaterial(p: Plate, tier: Tier): MeshPhysicalMaterial {
  switch (p.material) {
    case "titanium":
      return new MeshPhysicalMaterial({ color: "#8e95a4", metalness: 1, roughness: 0.38 });
    case "graphite":
      return new MeshPhysicalMaterial({ color: "#555c6c", metalness: 1, roughness: 0.42 });
    case "aluminium":
      return new MeshPhysicalMaterial({
        color: "#c9ced8",
        metalness: 1,
        roughness: 0.24,
        anisotropy: 0.6,
        anisotropyRotation: 0,
      });
    case "anodised":
      // Brand blue #1E5BFF, desaturated ~30% and lifted so it reads as anodised metal, not paint.
      return new MeshPhysicalMaterial({
        color: "#3f66c8",
        metalness: 1,
        roughness: 0.3,
        clearcoat: 0.4,
        clearcoatRoughness: 0.12,
      });
    case "glass":
      return tier === "high" ? glassMaterial() : smokedMetal();
  }
}

function glassMaterial(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: "#ffffff",
    metalness: 0,
    roughness: 0.12,
    transmission: 1,
    thickness: 0.65,
    ior: 1.5,
    // Smoked, not black: the transmission buffer sees a transparent (black) page behind the object,
    // so a light tint plus a clear coat keeps the plate's edges and reflections readable on navy.
    attenuationColor: new Color("#6d7fa6"),
    attenuationDistance: 2.4,
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.5,
  });
}

/** Mid-tier stand-in for the glass: a smoked, rough, tinted metal (03 §5.8 performance tiers). */
function smokedMetal(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({ color: "#3a4459", metalness: 0.65, roughness: 0.32, clearcoat: 0.6 });
}

export function buildNucleo(tier: Tier, maxAnisotropy: number): NucleoModel {
  const segments = tier === "high" ? 192 : 112;
  const texWidth = tier === "high" ? 4096 : 2048;
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const textures: Texture[] = [];
  const keep = <T extends BufferGeometry>(g: T) => (geometries.push(g), g);
  const keepM = <T extends Material>(m: T) => (materials.push(m), m);
  const keepT = <T extends Texture>(t: T) => (textures.push(t), t);

  const root = new Group();
  const tilt = new Group();
  const spin = new Group();
  root.add(tilt);
  tilt.add(spin);

  const height = plates.reduce((s, p) => s + p.thickness * MM, 0);
  let cursor = height / 2;
  const n = plates.length;

  const pinGeo = keep(dowelPin(0.14, 0.32));
  const pinMat = keepM(new MeshPhysicalMaterial({ color: "#d7dbe2", metalness: 1, roughness: 0.16 }));
  const plateCopy = copy.nucleo.plates;

  const rigs: PlateRig[] = plates.map((p, i) => {
    const r = p.radius * MM;
    const t = p.thickness * MM;
    const c = p.material === "glass" ? CHAMFER * 0.8 : CHAMFER;
    const alignedY = cursor - t / 2;
    cursor -= t;

    const group = new Group();
    spin.add(group);
    const mat = keepM(baseMaterial(p, tier));
    const glassMeshes: Mesh[] = [];

    // Body (walls, chamfers, bottom) + top face.
    const body = new Mesh(keep(plateBody({ r, t, c }, segments)), mat);
    group.add(body);
    if (p.material === "glass") glassMeshes.push(body);

    const faceY = t / 2;
    if (p.feature === "grooves") {
      const inner = 3.6;
      group.add(new Mesh(keep(polarRing(0, inner, faceY, segments, 2)), mat));
      const tex = keepT(groovesTexture(maxAnisotropy));
      const ringMat = keepM(mat.clone());
      ringMat.map = tex;
      ringMat.bumpMap = tex;
      ringMat.bumpScale = 1.4;
      group.add(new Mesh(keep(polarRing(inner, r - c, faceY, segments, 3)), ringMat));
    } else if (p.feature === "turned") {
      const tex = keepT(turnedTexture(maxAnisotropy));
      const faceMat = keepM(mat.clone());
      faceMat.bumpMap = tex;
      faceMat.bumpScale = 0.6;
      group.add(new Mesh(keep(polarRing(0, r - c, faceY, segments, 6)), faceMat));
    } else {
      const face = new Mesh(keep(polarRing(0, r - c, faceY, segments, 4)), mat);
      group.add(face);
      if (p.material === "glass") glassMeshes.push(face);
    }

    if (p.feature === "raised-ring") {
      group.add(new Mesh(keep(raisedRing(2.0, 3.3, 0.06, faceY, segments)), mat));
    }

    // Engraved rim: code, module name, graduations (lens-barrel style). The glass plate stays clear.
    const wallTop = t / 2 - c;
    const wallBottom = -t / 2 + c;
    const rimBottom = p.feature === "knurl" ? 0 : wallBottom;
    if (p.material !== "glass") {
      const rimTex = keepT(
        rimTexture({
          radius: r,
          height: wallTop - rimBottom,
          code: p.code,
          name: plateCopy[p.id].name,
          spec: `Ø${p.radius * 2} · ${String(p.thickness).replace(".", ",")} MM`,
          at: 0.035 + (i % 2 ? 0.012 : -0.008),
          ticks: p.thickness >= 5,
          width: texWidth,
          maxAnisotropy,
        }),
      );
      const rimMat = keepM(mat.clone());
      rimMat.map = rimTex;
      rimMat.bumpMap = rimTex;
      rimMat.bumpScale = 0.8;
      group.add(new Mesh(keep(band(r + 0.0015, rimBottom, wallTop, segments)), rimMat));
    }

    if (p.feature === "knurl") {
      const k = keepT(knurlTexture(maxAnisotropy));
      const km = keepM(mat.clone());
      km.bumpMap = k;
      km.bumpScale = 2.2;
      km.roughness = 0.5;
      group.add(new Mesh(keep(band(r + 0.0015, wallBottom, -0.02, segments)), km));
    }

    // Dowel pins register the plate above (hidden inside it when the stack is aligned).
    if (i > 0) {
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + Math.PI / 2;
        const pin = new Mesh(pinGeo, pinMat);
        pin.position.set(Math.sin(a) * 3.9, faceY, Math.cos(a) * 3.9);
        group.add(pin);
      }
    }

    // Cyan channel in the V-groove at the top outer edge; lights when the plate is in register.
    const channel = keepM(new MeshBasicMaterial({ color: CHANNEL_OFF.clone(), toneMapped: false }));
    const ringGeo = keep(new TorusGeometry(r - c * 0.45, 0.022, 8, segments));
    ringGeo.rotateX(Math.PI / 2);
    const ring = new Mesh(ringGeo, channel);
    ring.position.y = t / 2 - c * 0.45;
    group.add(ring);
    const halo = keepM(haloMaterial());
    const haloGeo = keep(new TorusGeometry(r - c * 0.45, 0.065, 10, segments));
    haloGeo.rotateX(Math.PI / 2);
    const haloMesh = new Mesh(haloGeo, halo);
    haloMesh.position.y = ring.position.y;
    haloMesh.renderOrder = 2;
    group.add(haloMesh);

    return {
      plate: p,
      index: i,
      radius: r,
      thickness: t,
      alignedY,
      slot: (n - 1) / 2 - i,
      group,
      channel,
      halo,
      glassMeshes,
    };
  });

  // The S on the top plate, embossed in polished titanium, with a cyan inlay along the ribbon seam.
  const top = rigs[0];
  const markSize = 5.0;
  const markMat = keepM(new MeshPhysicalMaterial({ color: "#a9b0be", metalness: 1, roughness: 0.2 }));
  const mark = new Mesh(keep(markEmboss(markSize, 0.035)), markMat);
  mark.position.y = top.thickness / 2;
  top.group.add(mark);

  const seamLine = markSeamLine(markSize);
  const seam = keepM(new MeshBasicMaterial({ color: CHANNEL_OFF.clone(), toneMapped: false }));
  const seamMesh = new Mesh(keep(new BoxGeometry(seamLine.length, 0.03, 0.05)), seam);
  seamMesh.position.set((seamLine.a.x + seamLine.b.x) / 2, top.thickness / 2 + 0.03, (seamLine.a.y + seamLine.b.y) / 2);
  seamMesh.rotation.y = -seamLine.angle;
  top.group.add(seamMesh);
  const seamHalo = keepM(haloMaterial());
  const seamHaloMesh = new Mesh(keep(new BoxGeometry(seamLine.length * 1.05, 0.08, 0.22)), seamHalo);
  seamHaloMesh.position.copy(seamMesh.position);
  seamHaloMesh.rotation.copy(seamMesh.rotation);
  seamHaloMesh.renderOrder = 2;
  top.group.add(seamHaloMesh);

  // Contact shadow on the "bench" under the stack.
  const shadowTex = keepT(shadowTexture());
  const shadow = keepM(
    new MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false, color: "#000000" }),
  );
  const shadowMesh = new Mesh(keep(new PlaneGeometry(17, 17)), shadow);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.renderOrder = -1;
  tilt.add(shadowMesh);

  const dropTransmission = () => {
    rigs.forEach((rig) => {
      if (!rig.glassMeshes.length) return;
      const m = keepM(smokedMetal());
      rig.glassMeshes.forEach((mesh) => (mesh.material = m));
    });
  };

  return {
    root,
    tilt,
    spin,
    rigs,
    seam,
    seamHalo,
    shadow,
    shadowMesh,
    height,
    dropTransmission,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
