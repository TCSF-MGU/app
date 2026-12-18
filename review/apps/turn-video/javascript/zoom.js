'use strict';
const SCALE = [100, 75, 50],
  MAX_RADIUS = 64,
  RADIUS_STEP = 8;
function layout(t, i) {
  t = t && 'object' == typeof t ? t : {};
  const e = Number.isInteger(t.tier) && t.tier >= 0 && t.tier < 3 ? t.tier : 0,
    r = Number.isFinite(t.pct)
      ? Math.max(50, Math.min(100, 5 * Math.round(t.pct / 5)))
      : SCALE[e],
    a = r >= 90 ? 0 : r >= 65 ? 1 : 2,
    u = i ? 208 : 0,
    o = 1920 - u,
    n = 2 * Math.round((o * r) / 200),
    m = (720 * r) / 100,
    s = (1920 * r) / 100,
    h = (o - n) / 2,
    M = (720 - m) / 2,
    c = (t, i) =>
      (Number.isFinite(t) && Math.max(-i, Math.min(i, Math.round(t)))) || 0,
    x = c(t.x, h),
    y = c(t.y, M),
    d =
      i || !Number.isFinite(t.radius)
        ? 0
        : Math.max(0, Math.min(64, 8 * Math.round(t.radius / 8)));
  return {
    pct: r,
    tier: a,
    x,
    y,
    mx: h,
    my: M,
    radius: d,
    place: { x: u + h + x, y: M + y, w: n, h: m, scale: 1, ox: 0, oy: 0 },
    video: { x: (n - s) / 2, y: 0, w: s, h: m, r: d },
  };
}
module.exports = { layout, MAX_RADIUS: 64, RADIUS_STEP: 8 };
