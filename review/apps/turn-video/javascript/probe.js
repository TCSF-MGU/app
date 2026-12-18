'use strict';

// One manual foreground preview at a time. Never attach in the background.
const CONFIRM_MS = 12000;
const TRANSITION_GRACE_MS = 1600;
const RECENT_SIDE_MS = 5000;
const SETUP_MAX_MS = 27000;
const MAX_STATE_AGE_MS = 3000;
const STANDBY_ACK_MS = 1250;
const IDLE_LEASE_MS = 30000;
const Camera = require('./sideview-camera');
const { app, value } = Camera;
function fresh(state, time) {
  return !!state && time >= state.at && time - state.at < MAX_STATE_AGE_MS;
}
const knownView = (v) =>
  [3, 4, 7].indexOf(Number(value(v && v.perspective))) >= 0;
// An explicit idle state is permission to ask through an agreed indirect
// claim, not proof of an active view. Unknown/OEM state is never used.
function idle(v) {
  const mode = app(v);
  // CID 0.4.4 field snapshot: ICAM explicitly OFF while the selected
  // factory mode is AUTOMATIC_CAMERA, perspective 1. Only this exact
  // idle tuple may open an ordinary indirect session. Do not send view 1.
  if (mode === 'off' && value(v.mode) === 'AUTOMATIC_CAMERA') {
    const p = value(v.perspective);
    if (p === 0 || p === '0' || p === 2 || p === '2') return true;
    if (p === 1 || p === '1') return true;
  }
  if (
    mode === 'off' &&
    value(v.mode) === 'BIRDSEYE_VIEW' &&
    (value(v.perspective) === 0 || value(v.perspective) === '0')
  )
    return true;
  return (
    knownView(v) &&
    ((mode === 'off' && Camera.mosaic(v)) ||
      (mode === 'standby' && (v.mode == null || Camera.mosaic(v))))
  );
}
function startupBlock(state, time) {
  if (!state || state.v == null) return 'ICAM: no camera state received.';
  if (!fresh(state, time)) return 'ICAM: camera state is stale.';
  const a = app(state.v);
  if (idle(state.v)) return null;
  if (a === 'off')
    return 'ICAM: OFF with unknown mode/view; no camera request.';
  if (a === 'active') return 'ICAM: active. Close other camera views.';
  return 'ICAM: original camera or unknown state; no camera request.';
}
function statusLine(state, time) {
  const v = state && state.v;
  if (v == null) return 'ICAM state: no data';
  const label = (raw) => {
    const x = value(raw);
    if (typeof x === 'number' && Number.isFinite(x)) return '' + x;
    return typeof x === 'string'
      ? x.slice(0, 32).replace(/[^a-z0-9_.-]/gi, '?') || '-'
      : '-';
  };
  return (
    'ICAM: ' +
    label(v.application) +
    ' / ' +
    label(v.mode) +
    ' / view ' +
    label(v.perspective) +
    (fresh(state, time) ? '' : ' (stale)')
  );
}
const FIRST_FRAME_MS = 6500;
function make(o) {
  let seq = 0,
    active = null,
    held = null,
    dropping = false,
    locked = false;
  let releaseNote = '',
    stage = '',
    stopEvidence = null,
    lastSide = null;
  const delay =
    o.delay || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
  let report = 'Press 3 for left or 4 for right.';
  const now = o.now || Date.now;
  const tell = (s) => {
    report = s;
    if (o.log) o.log(s);
  };
  const invoke = (s, name, args, ms) => o.call(s.proxy, name, args, ms);
  function safe(job, s, time) {
    if (!s || !s.good || !fresh(s.state, time)) return false;
    if (idle(s.state.v)) return true;
    return !!(
      job &&
      job.requested &&
      Camera.confirmed(s.state.v, job.side) &&
      (s.state.v.mode == null || Camera.mosaic(s.state.v))
    );
  }
  function endNote(s) {
    releaseNote = s;
    if (o.log) o.log(s);
  }
  function ours(j, s, t) {
    return (
      j.confirmed !== null &&
      !j.ownershipLost &&
      s &&
      s.good &&
      s.proxy === j.proxy &&
      fresh(s.state, t) &&
      Camera.confirmed(s.state.v, j.side) &&
      Camera.mosaic(s.state.v)
    );
  }
  // Read-only latching: an intervening OEM/foreign state invalidates this job's
  // authority even if the same numerical view happens to come back later.
  function ownedStandby(v, side) {
    return (
      app(v) === 'standby' &&
      Camera.mosaic(v) &&
      Number(value(v.perspective)) === side
    );
  }
  // After an acknowledged transition our side may be replaced by the
  // stock standby perspective (7). It is not an active OEM camera view.
  function standbyAck(v, side) {
    return ownedStandby(v, side) || ownedStandby(v, 7);
  }
  function holdSafe(h, s, t) {
    return (
      h &&
      !h.lost &&
      t < h.until &&
      s &&
      s.good &&
      s.proxy === h.proxy &&
      fresh(s.state, t) &&
      ownedStandby(s.state.v, h.standbyView)
    );
  }
  // Record state labels only, not images or cookies. Freeze the decision before
  // detach updates the live state. Keep a separate latch for a transient edge.
  function evidence(j, why, state) {
    const t = now(),
      eventTime = state && state.at;
    const label = statusLine(state, state && state.at).replace(/^ICAM: /, '');
    const snap = {
      side: j.side,
      why,
      label,
      at: eventTime,
      sent: !!j.requested,
      ack: !!j.changeAck,
      seen: !!j.observedOwn,
      confirmed: j.confirmed !== null,
      frame: j.firstFrame !== null,
    };
    if (!stopEvidence) stopEvidence = snap;
    if (o.log)
      o.log('ICAM STOP SNAPSHOT ' + JSON.stringify(snap) + ' decisionAt=' + t);
  }
  // Field data showed ACTIVE/MOSAIC/7 after requesting 4 but before its
  // confirmation. This is not ownership or permission to send another call.
  function pendingTransition(j, s) {
    return (
      j.requested &&
      j.cookie !== null &&
      s.at >= j.sent &&
      !j.stop &&
      !j.releasing &&
      !j.foreign &&
      !j.observedOwn &&
      j.confirmed === null &&
      app(s.v) === 'active' &&
      Camera.mosaic(s.v) &&
      (Number(value(s.v.perspective)) === 7 ||
        (j.previousSide &&
          Number(value(s.v.perspective)) === j.previousSide.side &&
          s.at < j.previousSide.until))
    );
  }
  function observeState(s) {
    if (!s) return;
    const j = active;
    if (lastSide && !idle(s.v)) lastSide = null;
    if (held && !ownedStandby(s.v, held.standbyView)) held.lost = true;
    if (!j) return;
    // A new owner (including a different DR_ACTIVE side) disqualifies
    // recovery, even if it appeared and went away between timer ticks.
    const matches = Camera.confirmed(s.v, j.side) && Camera.mosaic(s.v);
    if (pendingTransition(j, s)) {
      if (!j.transition) {
        j.transition = s;
        j.transitionView = Number(value(s.v.perspective));
        j.transitionDeadline = Math.min(
          s.at + TRANSITION_GRACE_MS,
          j.sent + CONFIRM_MS,
        );
        if (j.transitionView !== 7)
          j.transitionDeadline = Math.min(
            j.transitionDeadline,
            j.previousSide.until,
          );
        tell(
          'View ' +
            j.side +
            ': ICAM still reports view ' +
            j.transitionView +
            '; waiting for the requested side.',
        );
      }
    } else if (j.requested && !idle(s.v) && !matches) {
      j.foreign = true;
      if (!j.foreignEvent && !j.stop && !j.releasing) j.foreignEvent = s;
    }
    if (j.requested && !j.stop && s.at >= j.sent && matches) {
      j.observedOwn = true;
      if (j.transition && !j.transitionTarget && s.at < j.transitionDeadline)
        j.transitionTarget = s;
    }
    if (!j.requested && !idle(s.v)) {
      j.attachInterrupted = true;
      if (!j.attachEvent && !j.stop && !j.releasing) j.attachEvent = s;
    }
    if (
      j.confirmed !== null &&
      (!Camera.confirmed(s.v, j.side) ||
        (s.v && s.v.mode != null && !Camera.mosaic(s.v)))
    ) {
      j.ownershipLost = true;
      if (!j.ownerEvent && !j.stop && !j.releasing) j.ownerEvent = s;
    }
    if (!j.awaiting || s === j.awaiting.before) return;
    const mode = app(s.v);
    if (!idle(s.v) && !Camera.confirmed(s.v, j.side))
      j.awaiting.interrupted = true;
    if (mode === 'standby' && !standbyAck(s.v, j.side))
      j.awaiting.unowned = true;
  }
  async function standbyBeforeDetach(j) {
    const before = o.read();
    if (!ours(j, before, now())) return 'standby skipped';
    const watch = (j.awaiting = {
      before: before.state,
      interrupted: false,
      unowned: false,
    });
    try {
      endNote('Release: requesting standby...');
      await invoke(j, 'changeState', Camera.standby(j.cookie, j.side), 1900);
      // A synchronous status callback may have already arrived during the API call.
      for (let waited = 0; waited <= STANDBY_ACK_MS; waited += 125) {
        const next = o.read(),
          t = now();
        if (watch.interrupted || !next || !next.good || next.proxy !== j.proxy)
          return 'standby interrupted';
        if (
          fresh(next.state, t) &&
          next.state !== watch.before &&
          app(next.state.v) === 'standby'
        )
          return !watch.unowned && standbyAck(next.state.v, j.side)
            ? 'standby confirmed'
            : 'unmatched standby';
        if (
          !fresh(next.state, t) ||
          (app(next.state.v) !== 'off' &&
            (!Camera.confirmed(next.state.v, j.side) ||
              !Camera.mosaic(next.state.v)))
        )
          return 'standby not confirmed';
        if (waited < STANDBY_ACK_MS) await delay(125);
      }
      return 'standby not confirmed';
    } catch (e) {
      if (o.log)
        o.log(
          'Standby request failed: ' +
            String((e && e.message) || e).slice(0, 85),
        );
      return 'standby request failed';
    } finally {
      j.awaiting = null;
    }
  }
  async function detach(j, status) {
    try {
      await invoke(j, 'clientDetach', { cookie: j.cookie }, 4000);
      endNote('Release: ' + status + ' / detach returned.');
      return true;
    } catch (e) {
      locked = true;
      stage = 'ICAM RELEASE UNCERTAIN';
      endNote('Release: ' + status + ' / detach failed; do not retry.');
    }
  }
  async function closeHeld(status) {
    if (!held || dropping) return;
    const h = held;
    held = null;
    dropping = true;
    try {
      await detach(h, status);
    } finally {
      dropping = false;
    }
    if (locked) tell('Release not confirmed; do not retry.');
  }
  async function release(j, result) {
    if (j.releasing) return;
    j.releasing = true;
    let detached = false;
    if (j.cookie !== null) {
      const status = await standbyBeforeDetach(j).catch(
        () => 'standby check failed',
      );
      const t = now(),
        snapshot = o.read();
      const standbyView = Number(
        value(
          snapshot &&
            snapshot.state &&
            snapshot.state.v &&
            snapshot.state.v.perspective,
        ),
      );
      const h = {
        cookie: j.cookie,
        proxy: j.proxy,
        side: j.side,
        standbyView,
        until: j.manualClose ? Infinity : t + IDLE_LEASE_MS,
      };
      // Close stops the live receiver but can keep only a freshly acknowledged
      // standby claim in this foreground page. Exit/OEM still detach.
      if (
        j.allowHold &&
        status === 'standby confirmed' &&
        snapshot &&
        snapshot.state &&
        standbyAck(snapshot.state.v, j.side) &&
        holdSafe(h, snapshot, t)
      ) {
        held = h;
        endNote('Release: standby confirmed / session ready for next press.');
      } else {
        detached = await detach(j, status);
        if (locked) result += ' / Release not confirmed; do not retry.';
      }
    }
    if (active === j) {
      active = null;
      tell(result);
      const s = o.read(),
        t = now();
      // The only side allowed as a transitional report is a side our
      // own foreground preview actually drew, then cleanly handed off.
      if (
        j.handoffUntil &&
        t < j.handoffUntil &&
        !j.foreign &&
        !locked &&
        (detached || (held && holdSafe(held, s, t))) &&
        s &&
        s.good &&
        s.proxy === j.proxy &&
        fresh(s.state, t) &&
        idle(s.state.v)
      )
        lastSide = { side: j.side, proxy: j.proxy, until: j.handoffUntil };
      if (
        detached &&
        j.recover &&
        !j.foreign &&
        j.changeAck &&
        j.firstFrame === null &&
        !locked &&
        s &&
        s.good &&
        s.proxy === j.proxy &&
        fresh(s.state, t) &&
        app(s.state.v) === 'off' &&
        idle(s.state.v) &&
        o.recover
      )
        o.recover(j.side, j.token);
    }
  }
  async function start(side, token) {
    if (side !== Camera.VIEW.left && side !== Camera.VIEW.right) return false;
    if (locked || active || dropping) return false;
    const t = now(),
      s = o.read();
    stage = '';
    if (!s || !s.proxy || !safe(null, s, t)) {
      tell(
        s && s.good && s.proxy
          ? startupBlock(s.state, t)
          : 'Blocked: page not focused or camera service unavailable.',
      );
      return false;
    }
    if (held && !holdSafe(held, s, t)) {
      await closeHeld('retained session expired or invalid');
      return false; // cannot fall through and reattach on this press
    }
    const reuse = held;
    held = null;
    const previousSide =
      lastSide &&
      lastSide.side !== side &&
      lastSide.proxy === s.proxy &&
      t < lastSide.until
        ? lastSide
        : null;
    lastSide = null;
    const j = (active = {
      id: ++seq,
      side,
      token,
      proxy: s.proxy,
      start: t,
      cookie: reuse ? reuse.cookie : null,
      requested: false,
      confirmed: null,
      firstFrame: null,
      releasing: false,
      stop: null,
      allowHold: false,
      previousSide,
    });
    if (reuse) endNote('Session: reusing confirmed standby.');
    else {
      endNote('Session: requesting indirect camera attach.');
      tell('View ' + side + ': attaching to ICAM2');
    }
    let end,
      step = 'ICAM ATTACH';
    try {
      if (!reuse) {
        const r = await invoke(j, 'clientAttach', Camera.attach(), 6000);
        const c = typeof r === 'object' && r !== null ? r.cookie : r;
        if (!Number.isInteger(c) || c < 0 || c > 0xffffffff)
          throw Error('unknown attach response');
        j.cookie = c;
      }
      if (!reuse) endNote('Session: indirect attach accepted.');
      if (j.attachInterrupted) {
        end = 'ICAM changed to an original or unknown state during attach.';
        if (!j.stop && j.attachEvent) evidence(j, 'ATTACH', j.attachEvent);
      }
      const fresh = o.read();
      if (
        end ||
        j.stop ||
        !safe(null, fresh, now()) ||
        fresh.proxy !== j.proxy ||
        (reuse && !holdSafe(reuse, fresh, now()))
      ) {
        end = end || j.stop || 'Cancelled: conditions changed before request.';
      } else {
        step = 'ICAM CHANGE';
        j.requested = true;
        j.sent = now();
        endNote(
          'Session: view ' +
            side +
            ' requested from ' +
            app(fresh.state.v) +
            '.',
        );
        tell(
          'View ' + side + ': request sent; waiting for camera confirmation',
        );
        await invoke(j, 'changeState', Camera.desired(j.cookie, side), 6500);
        j.changeAck = true;
        end = j.stop;
      }
    } catch (e) {
      if (!j.stop) stage = step + ' FAILED';
      if (j.cookie === null) locked = true; // request may have arrived even without the reply
      end =
        'View ' +
        side +
        ': ' +
        String((e && e.message) || e).slice(0, 85) +
        (locked ? ' / Attach uncertain; do not retry.' : '');
    }
    j.inflightDone = true;
    if (end) await release(j, end);
    return !end;
  }
  function stop(why, allowHold, manualClose = false) {
    const j = active;
    if (!allowHold || manualClose) {
      lastSide = null;
      if (j) j.handoffUntil = 0;
    }
    if (!j)
      return allowHold ? undefined : closeHeld('leaving retained standby');
    if (!allowHold) j.allowHold = false;
    j.manualClose = !!manualClose;
    if (j.stop || j.releasing) return;
    j.allowHold = !!allowHold || !!manualClose;
    const t = now();
    if (
      allowHold &&
      !manualClose &&
      !j.foreign &&
      j.firstFrame !== null &&
      ours(j, o.read(), t)
    )
      j.handoffUntil = t + RECENT_SIDE_MS;
    j.stop = why || 'Stopped.';
    if (j.inflightDone) return release(j, j.stop);
  }
  function tick() {
    if (held && !holdSafe(held, o.read(), now()))
      return closeHeld('retained standby ended');
    const j = active;
    if (!j || j.stop || j.releasing) return;
    const t = now(),
      s = o.read();
    if (
      !s ||
      !s.good ||
      s.proxy !== j.proxy ||
      !fresh(s.state, t) ||
      s.state.v == null
    ) {
      stage = 'ICAM STATE LOST';
      evidence(j, 'STATE LOST', s && s.state);
      return stop('Stopped: current ICAM state or connection lost.');
    }
    if (j.transition && j.confirmed === null) {
      if (j.foreign) {
        stage = 'ICAM OWNER CHANGED';
        evidence(j, 'UNEXPECTED', j.foreignEvent || s.state);
        return stop('Stopped: original camera or ICAM view changed.');
      }
      if (!(j.transitionTarget && j.changeAck)) {
        if (t < j.transitionDeadline) return; // passive: no render or camera commands
        stage =
          j.transitionView === 7
            ? 'ICAM VIEW 7 TIMEOUT'
            : 'ICAM SWITCH TIMEOUT';
        evidence(j, 'VIEW ' + j.transitionView, j.transition);
        return stop('Stopped: ICAM did not switch to the requested side.');
      }
    }
    const earlyOff =
      j.requested &&
      j.observedOwn &&
      !j.foreign &&
      j.firstFrame === null &&
      app(s.state.v) === 'off' &&
      idle(s.state.v);
    if (earlyOff || j.attachInterrupted || j.ownershipLost || !safe(j, s, t)) {
      if (earlyOff) j.recover = true;
      const off = app(s.state.v) === 'off' && idle(s.state.v);
      stage = off ? 'ICAM RETURNED OFF' : 'ICAM OWNER CHANGED';
      if (earlyOff) evidence(j, 'BEFORE FRAME', s.state);
      else if (j.attachEvent) evidence(j, 'ATTACH', j.attachEvent);
      else if (j.ownerEvent) evidence(j, 'OWNER LOST', j.ownerEvent);
      else if (!safe(j, s, t)) evidence(j, 'UNEXPECTED', s.state);
      else evidence(j, 'STATE CHANGE', j.foreignEvent || s.state);
      return stop(
        off
          ? 'Stopped: ICAM returned to OFF.'
          : 'Stopped: original camera or ICAM view changed.',
      );
    }
    if (
      (j.firstFrame === null && t - j.start >= SETUP_MAX_MS) ||
      (j.requested && j.confirmed === null && t - j.sent >= CONFIRM_MS)
    ) {
      stage = 'ICAM NO CONFIRM';
      evidence(j, 'NO CONFIRM', s.state);
      return stop(
        'View ' + j.side + ': ICAM2 did not confirm the requested view.',
      );
    }
    if (!j.requested) return;
    if (app(s.state.v) === 'active') {
      if (s.state.at >= j.sent && Camera.confirmed(s.state.v, j.side)) {
        if (j.confirmed === null) {
          j.confirmed = t;
          tell(
            'View ' +
              j.side +
              ': ICAM2 confirmed - waiting for decoded picture.',
          );
        }
      } else if (j.confirmed !== null)
        return stop('Stopped: ICAM view changed.');
    } else if (j.confirmed !== null)
      return stop('Stopped: ICAM returned to standby.');
    if (
      j.confirmed !== null &&
      j.firstFrame === null &&
      t - j.confirmed >= FIRST_FRAME_MS
    ) {
      stage = 'RX FIRST FRAME TIMEOUT';
      evidence(j, 'NO FRAME', s.state);
      return stop(
        'View ' + j.side + ': ICAM confirmed, but no video frame arrived.',
      );
    }
  }
  function liveView() {
    return active &&
      !active.ownershipLost &&
      !active.stop &&
      !active.releasing &&
      active.confirmed !== null
      ? active.side
      : null;
  }
  function frame(side) {
    if (liveView() !== side) return;
    if (active.firstFrame === null) {
      active.firstFrame = now();
      tell('View ' + side + ': first live frame.');
    }
  }
  return {
    start,
    stop,
    tick,
    frame,
    liveView,
    observeState,
    stage: () => stage,
    stopEvidence: () => stopEvidence,
    clearStage: () => {
      if (!locked) {
        stage = '';
        stopEvidence = null;
      }
    },
    releaseStatus: () => releaseNote,
    stopping: () => Boolean(active && (active.stop || active.releasing)),
    report: () => report,
    running: () => Boolean(active || dropping),
    hasSession: () => Boolean(active || held || dropping),
    locked: () => locked,
    ownView: () =>
      (active &&
        !active.ownershipLost &&
        active.confirmed !== null &&
        active.side) ||
      null,
  };
}
module.exports = { make, app, value, fresh, startupBlock, statusLine };
