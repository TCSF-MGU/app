'use strict';
const Turn = require('./turn-link'),
  { decode } = require('./indicators'),
  { value } = require('./sideview-camera');
function make(e, n, t) {
  const i = n || Date.now,
    a = new Set();
  let r = !1,
    o = 0,
    c = null,
    u = !1,
    d = !1,
    s = 'Turn Link OFF';
  function l(n) {
    (c = null), u && e('CANCEL'), (s = n);
  }
  const f = Turn.make((n) => {
    if (!r || d || a.size) return;
    (o = i()),
      (c = n),
      (s = 'Turn seen: camera ' + n),
      t && t('CID turn detected side ' + n + ' at ' + o);
    const l = e('GET');
    u && 'done' !== l.state && 'ready' !== l.state && e('CANCEL');
  }, l);
  function T(e) {
    (r = !1), (d = !1), f.disarm(e || 'Turn Link OFF');
  }
  return {
    tick: function (n) {
      const t = e('GET');
      if (
        ('blocked' === t.state &&
          ((d = !0), l('Release uncertain. Turn Link stopped.')),
        !u || ('done' !== t.state && 'blocked' !== t.state) || (u = !1),
        r)
      )
        if (n) {
          if (null !== c && ['ready', 'done'].includes(t.state) && !d) {
            const n = c;
            (c = null), (u = !0), e(3 === n ? 'TURN_LEFT' : 'TURN_RIGHT', o);
          }
        } else T('Turn Link OFF: lamp signal unavailable.');
    },
    disarm: T,
    feed: function (e, n) {
      if (!Turn.FIELDS.includes(e)) return;
      const t = decode(
        n && {
          controlIndicateDirection: value(n.controlIndicateDirection),
          activeFunctionIndicateDirection: value(
            n.activeFunctionIndicateDirection,
          ),
        },
      );
      'hazard' === t && (a.add(e), l('Hazards: no preview.')),
        'off' === t && a.delete(e),
        f.feed(e, n);
    },
    hazards: () => a.size > 0,
    enabled: () => r,
    toggle(n) {
      if (r) return void T();
      if (!n)
        return void (s =
          'Turn Link waiting for lamp interface. Try again when ready.');
      const t = e('GET');
      'ready' === t.state || 'done' === t.state
        ? ((r = !0),
          (d = !1),
          f.arm(),
          (s = 'Turn Link ON: signal on any page.'))
        : (s = 'Finish the current test first.');
    },
    status: () => s,
  };
}
module.exports = { make };
