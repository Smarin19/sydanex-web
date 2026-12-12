import {
  BoxGeometry,
  BackSide,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * Studio product lighting, built from emissive panels ("lightformers") and baked once into a PMREM
 * environment map. No HDRI download, no coloured lights (03 §5.8):
 *   - one large soft key, top-left and slightly in front;
 *   - two thin vertical strips behind the object that draw the chamfer highlights;
 *   - a broad overhead softbox for the plate faces, a faint front fill and a floor bounce.
 * The idle "highlight sweep" rotates this environment (scene.environmentRotation), so no re-bake.
 */
export function studioEnvironment(gl: WebGLRenderer): { texture: Texture; dispose: () => void } {
  const scene = new Scene();
  const geos: Array<PlaneGeometry | BoxGeometry> = [];
  const mats: MeshBasicMaterial[] = [];

  // Near-black studio walls, a touch of navy so dark metals never clip to pure black.
  const roomGeo = new BoxGeometry(60, 40, 60);
  const roomMat = new MeshBasicMaterial({ color: new Color("#0b0f1c"), side: BackSide, toneMapped: false });
  geos.push(roomGeo);
  mats.push(roomMat);
  scene.add(new Mesh(roomGeo, roomMat));

  const panel = (w: number, h: number, intensity: number, x: number, y: number, z: number) => {
    const geo = new PlaneGeometry(w, h);
    const mat = new MeshBasicMaterial({
      color: new Color(1, 1, 1).multiplyScalar(intensity),
      side: DoubleSide,
      toneMapped: false,
    });
    geos.push(geo);
    mats.push(mat);
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
    return m;
  };

  panel(12, 7, 2.6, -9, 10, 8); // key, top-left, in front
  panel(18, 10, 1.15, 1, 13, -4); // overhead softbox: gradients across the plate faces
  panel(0.7, 16, 5.5, -10, 1, -9); // rim strip left
  panel(0.7, 16, 4.2, 10, 1, -9); // rim strip right
  panel(20, 6, 0.32, 0, 2, 15); // front fill
  const floor = panel(24, 24, 0.1, 0, -11, 0); // floor bounce
  floor.lookAt(0, 0, 0);

  const pmrem = new PMREMGenerator(gl);
  const target = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());

  return { texture: target.texture, dispose: () => target.dispose() };
}
