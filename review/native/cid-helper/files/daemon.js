'use strict';
const net = require('net'),
  fs = require('fs'),
  { RenderClient, videoOp } = require('./mgu_render_client'),
  { layout } = require('./zoom'),
  FILE = '/dev/shm/mgu-video-bimmerhub-cam34',
  ID = 6;
function outputFor(e) {
  const r = e && e.w,
    t = e && e.h;
  if (
    !Number.isInteger(r) ||
    !Number.isInteger(t) ||
    r < 640 ||
    t < 240 ||
    r > 4096 ||
    t > 4096 ||
    r <= t
  )
    return null;
  const n = Math.min(r / 1920, t / 720),
    o = (r - 1920 * n) / 2,
    i = (t - 720 * n) / 2;
  return (e) => {
    const c = e.place,
      s = e.video,
      R = Math.round(o + c.x * n),
      u = Math.round(i + c.y * n),
      a = Math.min(r, Math.round(o + (c.x + c.w) * n)) - R,
      d = Math.min(t, Math.round(i + (c.y + c.h) * n)) - u,
      l = s.w * n,
      f = s.h * n;
    return {
      place: { x: R, y: u, w: a, h: d, scale: 1, ox: 0, oy: 0 },
      video: { x: (a - l) / 2, y: (d - f) / 2, w: l, h: f, r: s.r * n },
    };
  };
}
function serve(e, r) {
  const t = r || fs;
  let n = !1;
  return (r) => {
    if (n) return void r.end('ERROR H3\n');
    n = !0;
    let o,
      i,
      c,
      s,
      R,
      u,
      a,
      d = layout(void 0, !0),
      l = !1,
      f = !1,
      O = '',
      m = !1,
      E = !1,
      y = !1,
      h = !1,
      p = 0,
      v = 0;
    const I = setTimeout(() => w(), 24e3);
    function L(e) {
      !m && r.writable && r.write(e + '\n');
    }
    function w(e) {
      if (!m) {
        if (
          (e && L(e),
          (m = !0),
          clearTimeout(I),
          clearTimeout(u),
          clearTimeout(a),
          c)
        ) {
          try {
            c.show(!1);
          } catch (e) {}
          c.close();
        }
        if (void 0 !== R)
          try {
            t.closeSync(R);
          } catch (e) {}
        (n = !1), e ? r.end() : r.destroy();
      }
    }
    r.on('error', () => w()), r.on('close', () => w());
    try {
      (c = e()),
        (a = setTimeout(() => w('ERROR R2'), 3400)),
        c.on('ready', (e, r) => {
          if (!m) {
            if (((o = outputFor(e)), !o)) return w('ERROR R1');
            if (!(r && r.video && r.modes && r.modes.includes('layer')))
              return w('ERROR R2');
            try {
              (i = o(d)),
                c.place(i.place),
                clearTimeout(a),
                (E = !0),
                L('READY');
            } catch (e) {
              w('ERROR R3');
            }
          }
        }),
        c.on('state', (e) => {
          !m && h && (e.onScreen ? y || ((y = !0), L('ON')) : y && w('OFF'));
        });
      for (const e of ['close', 'closed', 'renderer-error'])
        c.on(e, () => w('ERROR R2'));
      c.connect();
    } catch (e) {
      return void w('ERROR R2');
    }
    r.on('data', (e) => {
      if (m) return;
      if (((O += e.toString('ascii')), O.length > 4096)) return w('ERROR H2');
      let r;
      for (; !m && -1 !== (r = O.indexOf('\n')); ) {
        if (r > 48) return w('ERROR H2');
        const e = O.slice(0, r);
        O = O.slice(r + 1);
        if ('VERSION' === e && E && !l && !f) {
          L('VERSION 0.1.51');
          continue;
        }
        const n = /^G ([012]) (-?[0-9]{1,3}) (-?[0-9]{1,3})$/.exec(e),
          a =
            /^([PQ]) (50|55|60|65|70|75|80|85|90|95|100) (-?[0-9]{1,3}) (-?[0-9]{1,3})$/.exec(
              e,
            ),
          m =
            /^R (50|55|60|65|70|75|80|85|90|95|100) (-?[0-9]{1,3}) (-?[0-9]{1,3}) (0|8|16|24|32|40|48|56|64)$/.exec(
              e,
            );
        if (!(n || a || m) || !E || l || f) {
          if ('F' !== e || !E) return w('ERROR H2');
          f = !0;
          try {
            if (
              void 0 === R &&
              ((R = t.openSync(
                FILE,
                fs.constants.O_RDONLY |
                  fs.constants.O_NOFOLLOW |
                  fs.constants.O_NONBLOCK,
              )),
              !t.fstatSync(R).isFile())
            )
              return w('ERROR V1');
            const e = Buffer.alloc(64);
            if (
              64 !== t.readSync(R, e, 0, 64, 0) ||
              1180059469 !== e.readUInt32LE(0) ||
              1 !== e.readUInt32LE(4) ||
              1088 !== e.readUInt32LE(8) ||
              408 !== e.readUInt32LE(12) ||
              3 !== e.readUInt32LE(24) ||
              0 !== e.readUInt32LE(36)
            )
              return w('ERROR V1');
            const r = e.readUInt32LE(16);
            if (!r) return w('ERROR V1');
            const n = 0 === v;
            if (
              (r !== v && ((s = Date.now()), (v = r)), !h && (n || p === r))
            ) {
              if (((p = r), Date.now() - s > 550)) return w('ERROR V1');
              continue;
            }
            if (Date.now() - s > 550) return w('ERROR V1');
            h || c.video(6, FILE);
            const o = i.video;
            if (!c.frameWords(videoOp(6, o.x, o.y, o.w, o.h, o.r)))
              return w('ERROR R3');
            h ||
              ((h = !0),
              clearTimeout(I),
              c.show(!0),
              console.info('TC CID Helper 0.1.51: submitted selected layer')),
              clearTimeout(u),
              (u = setTimeout(() => w('ERROR V1'), 650));
          } catch (e) {
            return w('ERROR V1');
          }
        } else {
          const e = !!(m || (a && 'Q' === a[1]));
          (d = layout(
            m
              ? { pct: +m[1], x: +m[2], y: +m[3], radius: +m[4] }
              : a
                ? { pct: +a[2], x: +a[3], y: +a[4] }
                : { tier: +n[1], x: +n[2], y: +n[3] },
            !e,
          )),
            (l = !0);
          try {
            (i = o(d)),
              (e || 100 !== d.pct) && c.place(i.place),
              L(m ? 'ROK' : e ? 'QOK' : 'GOK');
          } catch (e) {
            return w('ERROR R3');
          }
        }
      }
      O.length > 48 && w('ERROR H2');
    });
  };
}
if (require.main === module) {
  if (
    1 !== Number(process.env.LISTEN_FDS) ||
    Number(process.env.LISTEN_PID) !== process.pid
  )
    throw Error('socket activation required');
  const e = net.createServer(
    serve(
      () =>
        new RenderClient('bimmerhub-cid-bg', console, {
          mode: 'layer',
          socket: '/run/mgu-render/render.sock',
        }),
    ),
  );
  e.on('error', () => process.exit(1)), e.listen({ fd: 3 });
}
module.exports = { serve, outputFor };
