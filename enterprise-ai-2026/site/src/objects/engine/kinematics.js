// Millimetres; θ=0 is TDC at the beginning of the intake stroke.
export const TAU = Math.PI * 2;
export const CRANK_RADIUS = 22;
export const ROD_LENGTH = 76;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function smooth(a, b, t) { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); }
export function valveLift(phase, start, end) {
  if (phase <= start || phase >= end) return 0;
  return 7 * Math.sin(Math.PI * (phase - start) / (end - start)) ** 2;
}
export function mechanismState(t) {
  t = clamp(Number.isFinite(t) ? t : 0);
  // A deterministic drive, 24 crank revolutions; decelerates into the final hold.
  const stop = clamp((t - .78) / .1);
  const u = t < .78 ? t : .78 + .05 * (2 * stop - stop * stop);
  const theta = Math.PI * .34 + u * TAU * 24;
  const phase = ((theta % (2 * TAU)) + 2 * TAU) % (2 * TAU);
  const crankX = CRANK_RADIUS * Math.sin(theta);
  const crankY = CRANK_RADIUS * Math.cos(theta);
  const pistonY = crankY + Math.sqrt(ROD_LENGTH ** 2 - crankX ** 2);
  // Governor demonstration: a small speed excursion, then a held equilibrium.
  const speed = 1 + .15 * Math.sin(t * Math.PI * 4) * (1 - smooth(.78, .96, t));
  const armLength = 31;
  // Watt governor equilibrium h=g/ω², with speed expressed relative to nominal.
  const height = 21 / (speed * speed);
  const radius = Math.sqrt(armLength ** 2 - height ** 2);
  const sleeveY = 83 - 2 * height;
  const bellAngle = -Math.asin((sleeveY - 37) / 25);
  const feedbackX = 30 - 15 * Math.sin(bellAngle), feedbackY = 37 + 15 * Math.cos(bellAngle);
  const dx = 52 - feedbackX, dy = 79 - feedbackY, d = Math.hypot(dx, dy);
  const throttleAngle = Math.acos(clamp((d*d + 100 - 31.5**2) / (20*d), -1, 1)) - Math.atan2(dx, dy);
  return { t, theta, phase, crankX, crankY, pistonY, camAngle: theta / 2,
    intake: valveLift(phase, 0, Math.PI), exhaust: valveLift(phase, 3 * Math.PI, 4 * Math.PI),
    stroke: ['INTAKE', 'COMPRESSION', 'POWER', 'EXHAUST'][Math.floor(phase / Math.PI)],
    speed, governorRadius: radius, governorHeight: height, sleeveY,
    bellAngle, feedbackX, feedbackY, throttleAngle, throttle: 1.3 - throttleAngle,
    covers: smooth(.12, .43, t), cylinder: smooth(.30, .60, t), isolate: smooth(.68, 1, t),
  };
}
