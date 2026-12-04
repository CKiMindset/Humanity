export type GameMode = 'adventure' | 'combat'
export type GameTheme = 'classic' | 'vice-city'
export interface Point { x: number; y: number }
export interface Rect extends Point { w: number; h: number }
export interface Platform extends Rect { alive: boolean }
export interface GameStats { destroyed: number; total: number; percent: number }
export const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'] as const
export const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n))
export const approach = (n: number, target: number, step: number): number => n < target ? Math.min(n + step, target) : Math.max(n - step, target)
export function advanceKonami(progress: number, key: string): { progress: number; unlocked: boolean } {
  const sequence = [...KONAMI.slice(0, progress), key]
  if (sequence.length === KONAMI.length && sequence.every((v, i) => v === KONAMI[i])) return { progress: 0, unlocked: true }
  for (let n = Math.min(sequence.length, KONAMI.length - 1); n > 0; n--) {
    if (sequence.slice(-n).every((v, i) => v === KONAMI[i])) return { progress: n, unlocked: false }
  }
  return { progress: 0, unlocked: false }
}
export function landingAt(platforms: readonly Platform[], x: number, previous: number, next: number, floor: number, dropping: boolean, halfWidth = 12): number | null {
  let best: number | null = next >= floor ? floor : null
  if (dropping || next < previous) return best
  for (const p of platforms) {
    if (p.alive && x + halfWidth > p.x && x - halfWidth < p.x + p.w && p.y >= previous - 1 && p.y <= next && (best === null || p.y < best)) best = p.y
  }
  return best
}
// Segment/rectangle intersection; prevents bullets tunnelling through small targets.
export function segmentHit(a: Point, b: Point, r: Rect): number | null {
  let lo = 0, hi = 1
  for (const [origin, delta, min, max] of [[a.x, b.x - a.x, r.x, r.x + r.w], [a.y, b.y - a.y, r.y, r.y + r.h]]) {
    if (Math.abs(delta) < 1e-8) { if (origin < min || origin > max) return null; continue }
    const t1 = (min - origin) / delta, t2 = (max - origin) / delta
    lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2))
    if (lo > hi) return null
  }
  return lo
}
export function firstHit<T extends Platform>(a: Point, b: Point, platforms: readonly T[]): { target: T; t: number } | null {
  let best: { target: T; t: number } | null = null
  for (const target of platforms) {
    if (!target.alive) continue
    const t = segmentHit(a, b, target)
    if (t !== null && (!best || t < best.t)) best = { target, t }
  }
  return best
}
export const canShoot = (mode: GameMode, paused: boolean): boolean => mode === 'combat' && !paused
export function statsFor(platforms: readonly Platform[]): GameStats {
  const total = platforms.length, destroyed = platforms.filter(p => !p.alive).length
  return { total, destroyed, percent: total ? Math.round(100 * destroyed / total) : 0 }
}
