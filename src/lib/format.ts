const cop = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

/** 2500000 -> "$2.500.000" */
export function formatCop(value: number): string {
  return `$${cop.format(value)}`;
}
