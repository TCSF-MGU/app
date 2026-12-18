'use strict';
const fs = require('fs'),
  path = require('path'),
  mgu = require('./kit/mgu'),
  mainPage = require('./home-main'),
  { layout, RADIUS_STEP } = require('./zoom'),
  { tr } = require('./locale'),
  { code } = require('./failure'),
  { Canvas } = require('./kit/canvas'),
  sample = require('./kit/png').decode(
    fs.readFileSync(path.join(__dirname, 'zoom-sample.png')),
  ).data,
  { make } = require('./pilot'),
  { Relay } = require('./relay'),
  V = require('./video-link'),
  T = require('./turn-link'),
  { make: link } = require('./background-turn'),
  { make: preflight } = require('./icam-warm');
mgu.run({
  start(e) {
    const i = e.ui,
      t = path.join(e.dataDir, 'tc-sideview-enabled.json'),
      n = path.join(e.dataDir, 'tc-sideview-language.json');
    let r = 'zh';
    try {
      'en' === JSON.parse(fs.readFileSync(n, 'utf8')).language && (r = 'en');
    } catch (e) {}
    const a = path.join(e.dataDir, 'tc-sideview-zoom.json');
    let s = Object.assign(layout(), { fixed: !1 }),
      l = s,
      o = 0,
      c = '',
      u = null,
      f = -1 / 0,
      d = '',
      g = 0;
    try {
      const e = JSON.parse(fs.readFileSync(a, 'utf8'));
      s = Object.assign(layout(e), { fixed: !0 === e.fixed });
    } catch (e) {}
    l = s;
    const m = () => 0 === u && Date.now() - f <= 3e3,
      y = (e) => () => {
        if (!m()) return;
        c = '';
        const i = e(l);
        return (l = Object.assign(layout(i), { fixed: !0 === i.fixed })), A(!0);
      };
    let p = !0,
      h = !1,
      S = null,
      b = !1,
      N = !1;
    try {
      const e = JSON.parse(fs.readFileSync(t, 'utf8'));
      'boolean' == typeof e.enabled && (p = e.enabled);
    } catch (e) {
      'ENOENT' !== e.code && ((p = !1), (h = !0));
    }
    const w = make({
        camera: preflight(e.signals, e.log),
        call: (i, t, n, r) => e.signals.call(i, t, n, r),
        renderer: () => new Relay(void 0, s),
        receiver: () => V.make(),
        log: (i) => e.log.info(i),
      }),
      C = link(w, void 0, (i) => e.log.info(i)),
      k = () => !(!S || !S.available || S.error);
    function v() {
      p
        ? k() &&
          !C.enabled() &&
          (C.toggle(!0),
          C.enabled() && 'function' == typeof S.refresh && S.refresh())
        : C.enabled() && C.disarm();
    }
    function O() {
      if (!i.isVisible('MAIN')) return;
      if (((N = !0), b)) return;
      b = !0;
      return (async () => {
        try {
          for (; N && i.isVisible('MAIN'); ) {
            N = !1;
            const e = r,
              t = p;
            for (const [n, r] of [
              ['BTN_TURN', t ? '转向侧摄：开' : '转向侧摄：关'],
              ['MAIN_TITLE', 'TCsF 转向视频 Beta'],
              ['Z_ITEM', '切换调节项'],
              ['Z_SAVE', '保存'],
            ])
              await i.text(n, tr(r, e));
          }
        } catch (i) {
          e.log.info('TC sideview labels: ' + i.message);
        } finally {
          (b = !1), N && i.isVisible('MAIN') && O();
        }
      })();
    }
    function I() {
      i.onClick('BTN_TURN', () => {
        if (((p = !p), !p)) {
          C.disarm();
          const e = w('GET').state;
          'ready' !== e && 'done' !== e && 'blocked' !== e && w('CANCEL');
        }
        return (
          (function () {
            try {
              fs.writeFileSync(t + '.tmp', JSON.stringify({ enabled: p })),
                fs.renameSync(t + '.tmp', t),
                (h = !1);
            } catch (i) {
              (h = !0), e.log.info('TC sideview setting: ' + i.message);
            }
          })(),
          v(),
          O(),
          A(!0)
        );
      }),
        i.onClick('Z_ITEM', () => {
          if (m()) return (o = (o + 1) % 6), (c = ''), A(!0);
        });
      for (const [e, t] of [
        ['Z_MINUS', -1],
        ['Z_PLUS', 1],
      ])
        i.onClick(
          e,
          y((e) => {
            if (0 === o) return Object.assign({}, e, { pct: e.pct + 5 * t });
            if (3 === o)
              return Object.assign({}, e, {
                radius: e.radius + t * RADIUS_STEP,
              });
            if (4 === o) return Object.assign({}, e, { x: 0, y: 0 });
            if (5 === o) return Object.assign({}, e, { fixed: t < 0 });
            const i = 1 === o ? 'x' : 'y';
            return Object.assign({}, e, { [i]: e[i] + 10 * t });
          }),
        );
      i.onClick('Z_LANG', () => {
        const i = 'en' === r ? 'zh' : 'en';
        try {
          fs.writeFileSync(n + '.tmp', JSON.stringify({ language: i })),
            fs.renameSync(n + '.tmp', n),
            (r = i),
            (c = ''),
            O();
        } catch (i) {
          (c = '语言未保存，请重试'),
            e.log.info('TC sideview language: ' + i.message);
        }
        return A(!0);
      }),
        i.onClick('Z_SAVE', () => {
          if (m()) {
            try {
              fs.writeFileSync(
                a + '.tmp',
                JSON.stringify({
                  pct: l.pct,
                  tier: l.tier,
                  x: l.x,
                  y: l.y,
                  radius: l.radius,
                  fixed: l.fixed,
                }),
              ),
                fs.renameSync(a + '.tmp', a),
                (s = l),
                (c = '已保存，下次打灯生效');
            } catch (i) {
              (c = '保存失败，请重试'),
                e.log.info('TC sideview zoom: ' + i.message);
            }
            return A(!0);
          }
        });
    }
    let E = !1;
    const x = () => {
      !E && i.rhmi && ((E = !0), I(), O());
    };
    function A(e) {
      if (!i.isVisible('MAIN')) return;
      const t = m(),
        n = (function (e) {
          if (h) return '设置未保存';
          if (!p) return '已关闭';
          if (!k()) return S ? '信号不可用' : '正在启动';
          const i = C.status(),
            t = String(e.stage || '');
          if ('blocked' === e.state) return tr('侧摄暂不可用', r) + ' [C2]';
          if (C.hazards() || 0 === i.indexOf('Hazards:')) return '双闪已暂停';
          if ('live' === e.state)
            return 3 === e.side ? '左侧已显示' : '右侧已显示';
          if ('waiting' === e.state || 'working' === e.state) return '正在连接';
          if ('ending' === e.state || 'done' === e.state) {
            if (0 === t.indexOf('YIELDED:')) return '泊车中';
            if ('Cancelled.' !== t && 0 !== t.indexOf('Complete:'))
              return code(t) === 'H4'
                ? 'en' === r
                  ? 'Update Helper 0.1.50+ [H4]'
                  : '请更新 Helper 至 0.1.50+ [H4]'
                : tr('侧摄暂不可用', r) + ' [' + code(t) + ']';
          }
          return '等待转向灯';
        })(w('GET')),
        a = [l.pct, l.x, l.y, l.radius, l.fixed, o, c, t, n, r].join('/');
      if (!e && a === d && Date.now() - g < 4e3) return;
      const s = mainPage.draw(new Canvas(1600, 514), l, o, t, c, sample, n, r);
      return (d = a), (g = Date.now()), i.image('MAIN_GFX', s);
    }
    x(),
      i.onVisible((e, i) => {
        x(), 'MAIN' === e && i && ((d = ''), O());
      }),
      e.signals
        .watch(
          'de.bmw.infotainment.vehicle.Vehicle2',
          '1',
          {
            statusCarSpeed2: (e) => {
              (u =
                e &&
                Number.isFinite(e.speedVehicleCentreOfGravity) &&
                65535 !== e.speedVehicleCentreOfGravity
                  ? e.speedVehicleCentreOfGravity
                  : null),
                (f = Date.now());
            },
          },
          e.log,
          {
            pollMs: 1e3,
            orderedReads: !0,
            onAvailability: (e) => {
              e || ((u = null), (f = -1 / 0));
            },
          },
        )
        .catch(() => {
          u = null;
        });
    const j = {};
    T.FIELDS.forEach((e) => {
      j[e] = (i) => C.feed(e, i);
    }),
      e.signals
        .watch(T.IFACE, T.INSTANCE, j, e.log)
        .then((e) => {
          (S = e), v();
        })
        .catch(() => {
          S = null;
        }),
      setInterval(() => {
        x(), v(), C.tick(k());
      }, 100),
      e.loop('MAIN', 4, () => A(!1)),
      O();
  },
});
