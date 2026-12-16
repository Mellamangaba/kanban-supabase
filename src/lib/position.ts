/**
 * Posiciones fraccionarias: en vez de renumerar toda la lista al mover un
 * elemento, se calcula una posición entre sus vecinos y se guarda solo esa fila.
 */
export const POSITION_STEP = 1024

/** Posición para añadir al final de una lista. */
export function positionAtEnd(positions: number[]): number {
  if (positions.length === 0) return POSITION_STEP
  return Math.max(...positions) + POSITION_STEP
}

/**
 * Posición entre dos vecinos (null = no hay vecino en ese lado).
 * - Sin vecinos: primera posición.
 * - Sin vecino anterior: la mitad del siguiente (antes de todos).
 * - Sin vecino siguiente: después del último.
 */
export function positionBetween(before: number | null, after: number | null): number {
  if (before === null && after === null) return POSITION_STEP
  if (before === null) return (after as number) / 2
  if (after === null) return before + POSITION_STEP
  return (before + after) / 2
}

/** true si dos posiciones quedaron tan juntas que conviene reequilibrar. */
export function isTooClose(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-6
}
