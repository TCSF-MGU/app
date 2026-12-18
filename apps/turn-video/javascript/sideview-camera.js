'use strict';
// Camera transport adapted from M850i-amn/Side View 0.5.4 (MIT; see NOTICE).
// apps/amn_sideview/cam/camera.js at 0dfa583151e0c59ba8d2a8d9272a1d8685b66d2a.
// Foreground CID port: retain only Side View's left/right indirect requests.
// No front view, turn-signal listener, cluster commands, or automatic reclaims.
const VIEW = { left: 3, right: 4 };
const INSTANCE = '1';
function value(v) { return v && typeof v === 'object' ? (v.name || v.value) : v; }
function app(v) {
    const a = v && value(v.application);
    if (a === 'DR_STANDBY' || a === 50 || a === '50') return 'standby';
    if (a === 'DR_ACTIVE' || a === 51 || a === '51') return 'active';
    if (a === 'OFF') return 'off';
    return 'other';
}
function desired(cookie, view) {
    if (view !== VIEW.left && view !== VIEW.right) throw new Error('not a side view');
    return {cookie, desiredState:{application:'DR_ACTIVE', mode:'MODE_MOSAIK', perspective:view}};
}
function confirmed(v, view) { return app(v) === 'active' && Number(value(v.perspective)) === view; }
function standby(cookie, view) {
    const d=desired(cookie,view);
    d.desiredState.application='DR_STANDBY';
    return d;
}
function mosaic(v) {
    const m=v && value(v.mode);
    return m==='MODE_MOSAIK' || m===50 || m==='50';
}
const attach = () => ({type:'CLIENT_INDIRECT'});
module.exports = {VIEW, INSTANCE, value, app, desired, confirmed, standby, mosaic, attach};
