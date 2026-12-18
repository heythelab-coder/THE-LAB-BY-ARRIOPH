/**
 * La boucle d'apprentissage montree sur l'accueil : trois routes, des
 * visiteurs, et un partage du trafic qui suit ce qui marche.
 */
export const FLOOR = 0.08;

/** Met a jour l'estimation d'une route apres un visiteur. Oublie doucement le passe. */
export function learn(estimate: number, converted: boolean) {
  return estimate + 0.14 * ((converted ? 1 : 0) - estimate);
}

/** Part de trafic de chaque route. Aucune ne tombe sous FLOOR : on continue d'explorer. */
export function shares(estimates: number[]) {
  const weights = estimates.map((e) => Math.exp(e * 6));
  const total = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => FLOOR + (1 - FLOOR * estimates.length) * (w / total));
}

export function pick(parts: number[], roll: number) {
  let sum = 0;
  for (let i = 0; i < parts.length; i++) if (roll < (sum += parts[i])) return i;
  return parts.length - 1;
}
