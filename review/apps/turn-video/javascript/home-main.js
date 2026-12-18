'use strict';
const { layout } = require('./zoom'),
  spec = require('./kit/amn-spec.json'),
  home = require('./home-page'),
  { tr, copyEn } = require('./locale'),
  names = [
    '尺寸',
    'X 坐标（左右）',
    'Y 坐标（上下）',
    '圆角',
    '恢复居中',
    '显示模式',
  ];
function picture(t, e, o, c, i, l, r, a, n, f) {
  if ((t.drawImage(e, 320, 135, o, c, i, l), r <= 0))
    return (
      t.fillRect(o, c, i, 2, a),
      t.fillRect(o, c + l - 2, i, 2, a),
      t.fillRect(o, c, 2, l, a),
      void t.fillRect(o + i - 2, c, 2, l, a)
    );
  t.fillRect(o + r, c, i - 2 * r, 1, a),
    t.fillRect(o + r, c + l - 1, i - 2 * r, 1, a),
    t.fillRect(o, c + r, 1, l - 2 * r, a),
    t.fillRect(o + i - 1, c + r, 1, l - 2 * r, a);
  const s = Math.round(o),
    u = Math.round(c),
    d = Math.round(o + i),
    p = Math.round(c + l);
  for (const e of [s, d - 1])
    for (const a of [u, p - 1]) {
      const d = e === s,
        p = a === u,
        h = d ? o + r : o + i - r,
        x = p ? c + r : c + l - r;
      for (let o = 0; o < Math.ceil(r); o++)
        for (let c = 0; c < Math.ceil(r); c++) {
          const i = e + (d ? c : -c),
            l = a + (p ? o : -o),
            s = Math.hypot(i + 0.5 - h, l + 0.5 - x) - r;
          if (s <= -1.5) continue;
          const u = Math.max(0, Math.min(1, 0.5 - s)),
            R = Math.max(0, Math.min(1, s + 1.5)),
            m =
              (i >= n + 383 && i < n + 385) || (l >= f + 143 && l < f + 145)
                ? [57, 75, 99]
                : [38, 54, 74],
            M = [146, 229, 216],
            y = 4 * (l * t.w + i);
          for (let e = 0; e < 3; e++)
            t.d[y + e] = Math.round(
              m[e] * (1 - u) + (t.d[y + e] * (1 - R) + M[e] * R) * u,
            );
        }
    }
}
function draw(t, e, o, c, i, l, r, a) {
  const n = layout(e),
    f = e.fixed ? layout(void 0, !0).place : n.place,
    s = { literal: !0 },
    u = '#a8b8ca',
    d = '#edf2fa',
    p = '#92e5d8',
    h = (t) => tr(t, a),
    x = (e, o, c, i = 24, l = d) => t.text(h(e), o, c, i, l, s);
  t.fillRect(0, 0, 1600, 514, '#121821'),
    x('TCsF 转向视频 Beta', 52, 61, 42),
    x(h('测试版 · v') + spec.version, 54, 101, 22, u),
    x('当前状态', 54, 155, 22, u),
    x(r, 54, 204, 35),
    x(h('正在调：') + h(names[o]), 54, 271, 31, p),
    x(e.fixed ? '固定布局' : '全屏浮窗', 510, 269, 23, u);
  const R = (t) => (t > 0 ? '+' + t : String(t));
  [
    n.pct + '%',
    h('X 坐标 ') + R(n.x) + ' px',
    h('Y 坐标 ') + R(n.y) + ' px',
    h('圆角 ') + n.radius + ' px',
  ].forEach((e, c) => {
    t.roundRect(53 + 161 * c, 305, 149, 57, 8, c === o ? '#26564c' : '#223146'),
      x(e, 65 + 161 * c, 343, 20, c === o ? p : d);
  });
  const m = c
    ? i ||
      (5 === o
        ? '− 固定布局 / + 全屏浮窗，再按保存'
        : e.fixed
          ? '固定布局不应用尺寸、坐标和圆角'
          : 4 === o
            ? '按 − 或 + 恢复居中，再按保存'
            : 3 === o
              ? '− 减小 / + 加大，每次 8 px · 0 为直角'
              : 0 === o
                ? '− 缩小 / + 放大，每次 5% · 范围 50% 至 100%'
                : 100 === n.pct
                  ? '100% 已铺满整屏，缩小后可移动'
                  : 1 === o
                    ? '− 向左 / + 向右，每次 10 px'
                    : '− 向上 / + 向下，每次 10 px')
    : '车辆未确认静止，设置已锁定';
  x(m, 54, 412, 22, u), x('整屏预览 · 示例画面', 743, 119, 26, u);
  const M = 743,
    y = 139,
    w = 0.4;
  t.fillRect(M, y, 768, 288, '#26364a'),
    t.fillRect(1126, y, 2, 288, '#394b63'),
    t.fillRect(M, 282, 768, 2, '#394b63');
  const q = M + f.x * w,
    v = y + f.y * w,
    E = f.w * w,
    b = f.h * w;
  picture(t, l, q, v, E, b, e.fixed ? 0 : n.radius * w, p, M, y),
    t.fillRect(53, 451, 1458, 1, '#354256');
  const g = 'en' === a ? copyEn : home.copy;
  return (
    x(g.required, 53, 477, 17, u),
    x(g.notice + '  |  ' + g.social, 53, 502, 17, u),
    t
  );
}
module.exports = { draw };
