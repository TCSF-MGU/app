'use strict';
const P = require('./probe'),
  C = require('./sideview-camera'),
  { videoOp } = require('./mgu_render_client'),
  V = require('./video-link'),
  { classify } = require('./parking'),
  FRAME = videoOp(V.ID, -104, 0, 1920, 720, 0);
function make(e, r) {
  const n = Object.assign(
      {
        delay: 3e3,
        preflight: 10500,
        setup: 16e3,
        live: 5e3,
        interval: 100,
        cleanup: 18e3,
        clock: Date.now,
      },
      r || {},
    ),
    a = n.clock;
  let t = null,
    i = 0,
    o = { state: 'ready', stage: 'Ready', side: 0, serial: 0 };
  function d(e, r, n) {
    t === e &&
      (o = { state: r, stage: n, side: e.side, serial: e.id, marks: e.marks });
  }
  function l(r, n) {
    if (r.fromTurn) {
      const t = a() - (Number.isFinite(r.edgeAt) ? r.edgeAt : r.trigger);
      if ((t >= 0 && (r.marks[n] = t), !e.log)) return;
      try {
        e.log(
          'CID first-frame ' +
            r.id +
            ' side ' +
            r.side +
            ' ' +
            n +
            ' +' +
            t +
            ' ms',
        );
      } catch (e) {}
    }
  }
  function s(e, r) {
    if (t === e && !e.ending) {
      if (
        ((e.releasePermitted =
          'clear' === e.guard &&
          ('Cancelled.' === r || r.startsWith('Complete:'))),
        (e.ending = !0),
        (e.cleanupAt = a() + n.cleanup),
        d(e, 'ending', r),
        l(e, 'stop: ' + r),
        e.gpu)
      ) {
        try {
          e.gpu.show(!1);
        } catch (e) {}
        try {
          e.gpu.close();
        } catch (e) {}
        e.gpu = null;
      }
      e.rx.close(), e.core.stop(r, !1);
    }
  }
  function c(e) {
    return t === e && !e.ending && 'clear' === e.guard;
  }
  function u(r, u = !1, g) {
    if (t || !C.VIEW || ![C.VIEW.left, C.VIEW.right].includes(r)) return;
    const p = a(),
      m = (t = {
        id: ++i,
        side: r,
        edgeAt: g,
        marks: Object.create(null),
        guard: 'unknown',
        guardDetail: 'W0: Waiting for display inventory',
        state: null,
        proxy: null,
        trigger: p + (u ? 0 : n.delay),
        fromTurn: u,
        off2At: null,
        off2Confirmed: !1,
        limit: p + (u ? 0 : n.delay) + n.preflight,
        rx: e.receiver(),
        opened: !1,
        ready: !1,
        once: !1,
        asked: !1,
        playing: !1,
        drawn: !1,
        ending: !1,
        lock: !1,
      });
    (m.core = P.make({
      now: a,
      read: () => ({
        good: c(m) || (m.releasePermitted && 'clear' === m.guard),
        state: m.state,
        proxy: m.proxy,
      }),
      call: (r, n, a, t) => (
        m.ending || 'changeState' !== n || l(m, 'icam-request'),
        e.call(r, n, a, t)
      ),
      log: (r) => {
        e.log && e.log(r);
      },
    })),
      (m.timer = setInterval(
        () =>
          (function (r) {
            try {
              !(function (r) {
                if (t !== r) return;
                const i = a();
                if (r.ending)
                  return r.core.locked() ||
                    (i >= r.cleanupAt && r.core.running())
                    ? (clearInterval(r.timer),
                      r.cameraOff && r.cameraOff(),
                      r.guardOff && r.guardOff(),
                      void d(
                        r,
                        'blocked',
                        'ICAM RELEASE UNCERTAIN. Stop testing.',
                      ))
                    : void (
                        r.core.running() ||
                        (function (e, r) {
                          e.guardOff && e.guardOff(),
                            e.cameraOff && e.cameraOff(),
                            clearInterval(e.timer),
                            (t = null),
                            (o = {
                              state: 'done',
                              stage: r,
                              side: e.side,
                              serial: e.id,
                              marks: e.marks,
                            });
                        })(r, o.stage)
                      );
                if ((f(r), r.ending)) return;
                if (!r.once) {
                  if (i < r.trigger) return;
                  const t = P.startupBlock(r.state, i);
                  return 'clear' !== r.guard || !r.proxy || t
                    ? void (
                        i >= r.limit &&
                        s(
                          r,
                          'clear' !== r.guard
                            ? r.guardDetail + ' | No camera request sent.'
                            : t || 'ICAM unavailable.',
                        )
                      )
                    : (function (r) {
                        (r.once = !0),
                          (r.deadline = a() + n.setup),
                          l(r, 'guard-clear'),
                          d(
                            r,
                            'working',
                            'Connecting renderer and existing receiver.',
                          );
                        const t = (r.gpu = e.renderer());
                        t.on('ready', (e, n) => {
                          if (c(r) && r.gpu === t)
                            if (
                              !n ||
                              !n.video ||
                              n.modes.indexOf('layer') < 0 ||
                              1920 !== e.w ||
                              720 !== e.h
                            )
                              s(
                                r,
                                'Expected 1920 x 720 CID with native video layer.',
                              );
                            else
                              try {
                                t.place({
                                  x: 208,
                                  y: 0,
                                  w: 1712,
                                  h: 720,
                                  scale: 1,
                                  ox: 0,
                                  oy: 0,
                                }),
                                  (r.ready = !0),
                                  l(
                                    r,
                                    'renderer-ready helper ' + t.helperVersion,
                                  );
                              } catch (e) {
                                s(r, 'Cannot place layer.');
                              }
                        }),
                          t.on('state', (e) => {
                            c(r) &&
                              r.gpu === t &&
                              r.drawn &&
                              (e.onScreen && !r.playing
                                ? ((r.playing = !0),
                                  l(r, 'on-screen'),
                                  r.fromTurn || (r.until = a() + n.live),
                                  d(
                                    r,
                                    'live',
                                    'Renderer reports the selected live side on screen.',
                                  ))
                                : !e.onScreen &&
                                  r.playing &&
                                  s(r, 'YIELDED: renderer removed the layer.'));
                          }),
                          t.on('close', () => {
                            r.gpu === t &&
                              s(
                                r,
                                t.fault
                                  ? 'D-' + t.fault
                                  : 'D-' + (r.ready ? 'R3' : 'H1'),
                              );
                          }),
                          t.on('closed', () => {
                            r.gpu === t && s(r, 'Renderer closed the layer.');
                          }),
                          t.on('renderer-error', () => {
                            r.gpu === t &&
                              s(
                                r,
                                t.fault
                                  ? 'D-' + t.fault
                                  : 'Renderer rejected video.',
                              );
                          }),
                          t.connect(),
                          Promise.resolve(r.rx.open()).then(
                            () => {
                              c(r) && ((r.opened = !0), l(r, 'receiver-ready'));
                            },
                            () => {
                              r.ending ||
                                s(
                                  r,
                                  'Receiver unavailable. Check CID Camera 3/4 receiver 0.2.1.',
                                );
                            },
                          );
                      })(r);
                }
                if (!c(r)) return s(r, 'Camera visual guard is not clear.');
                if (!r.fromTurn && r.playing && i >= r.until)
                  return s(
                    r,
                    'Complete: selected side shown. Scheduled end for parked test.',
                  );
                if (!r.playing && i >= r.deadline)
                  return s(
                    r,
                    (r.core.stage() || 'Timed out') + ' / ' + r.rx.status(),
                  );
                if (!r.asked) {
                  const e = P.startupBlock(r.state, i);
                  if (!r.proxy || e) return s(r, e || 'ICAM unavailable.');
                  if (!r.opened || !r.ready) return;
                  return (
                    (r.asked = !0),
                    l(r, 'icam-start'),
                    d(
                      r,
                      'working',
                      'ICAM requested; waiting for the selected side.',
                    ),
                    void Promise.resolve(r.core.start(r.side, r.id)).then(
                      (e) => {
                        e ||
                          r.ending ||
                          s(r, r.core.stage() || r.core.report());
                      },
                      () => s(r, 'Camera request failed.'),
                    )
                  );
                }
                if (
                  (r.rx.pulse(),
                  r.core.tick(),
                  r.core.stopping() || !r.core.running())
                )
                  return s(r, r.core.stage() || r.core.report());
                if (r.core.liveView() !== r.side)
                  return void (
                    r.drawn && s(r, 'ICAM is no longer on the selected side.')
                  );
                r.confirmedLogged ||
                  ((r.confirmedLogged = !0), l(r, 'icam-confirmed'));
                if (!r.ready) return;
                if (!r.rx.feed(r.gpu))
                  return void (
                    r.drawn && s(r, 'Video stopped: ' + r.rx.status())
                  );
                if (!r.gpu.frameWords(FRAME))
                  return void s(r, 'Could not submit live frame.');
                r.core.frame(r.side),
                  r.drawn
                    ? !r.playing &&
                      i >= r.readyBy &&
                      s(r, 'Renderer could not show the live layer.')
                    : ((r.drawn = !0),
                      (r.readyBy = i + 2200),
                      l(r, 'first-frame-submitted'),
                      d(
                        r,
                        'working',
                        'Live frame sent. Waiting for displayed layer.',
                      ),
                      r.gpu.show(!0));
              })(r);
            } catch (e) {
              s(r, 'Test stopped: ' + String(e.message || e));
            }
          })(m),
        n.interval,
      )),
      d(m, 'waiting', 'Armed. Camera checks in progress.');
    try {
      m.cameraOff = e.camera(
        () => {},
        (e, r) => {
          if (t !== m) return;
          const n = e && e.v;
          n &&
          'OFF' === C.value(n.application) &&
          'AUTOMATIC_CAMERA' === C.value(n.mode) &&
          2 === Number(C.value(n.perspective))
            ? ((m.proxy === r && null !== m.off2At) || (m.off2At = e.at),
              (m.off2Confirmed = e.at - m.off2At >= 250))
            : ((m.off2At = null), (m.off2Confirmed = !1)),
            (m.state = e),
            (m.proxy = r),
            e && m.core.observeState(e),
            f(m);
        },
        (e) => s(m, e),
        u,
      );
    } catch (e) {
      s(m, 'Unavailable: ' + String(e.message || e));
    }
  }
  function f(e) {
    (e.guard = classify(e.state, a(), e.asked, e.side)),
      'clear' !== e.guard ||
        null === e.off2At ||
        e.off2Confirmed ||
        (e.guard = 'unknown'),
      (e.guardDetail = 'unknown' === e.guard ? P.statusLine(e.state, a()) : ''),
      e.ending
        ? 'clear' !== e.guard && (e.releasePermitted = !1)
        : 'active' === e.guard
          ? s(e, 'YIELDED: factory parking TOPREARVIEW.')
          : 'clear' !== e.guard &&
            e.once &&
            s(e, 'ICAM unsafe: ' + e.guardDetail);
  }
  return function (e, r) {
    return (
      'LEFT' === e
        ? u(3)
        : 'RIGHT' === e
          ? u(4)
          : 'TURN_LEFT' === e
            ? u(3, !0, r)
            : 'TURN_RIGHT' === e
              ? u(4, !0, r)
              : 'CANCEL' === e && t && s(t, 'Cancelled.'),
      o
    );
  };
}
module.exports = { make };
