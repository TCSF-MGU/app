'use strict';
const { EventEmitter } = require('events'),
  net = require('net'),
  { layout } = require('./zoom');
class Relay extends EventEmitter {
  constructor(e, t) {
    super(),
      (this.geom = layout(t)),
      (this.fixed = !(!t || !t.fixed)),
      (this.fault = ''),
      (this.open =
        e || (() => net.createConnection('/run/bimmerhub-cid-bg/ctl.sock')));
  }
  connect() {
    const e = (this.s = this.open());
    let t = '',
      i = '';
    const s = () => {
        (this.ready = this.native = !0),
          (this.info = { modes: ['layer'], video: !0 }),
          this.emit('ready', { w: 1920, h: 720 }, this.info);
      },
      r = (e) => {
        (this.fault = e), this.emit('renderer-error');
      };
    e.on('error', () => r('H1')),
      e.on('close', () => {
        (this.ready = this.native = !1), this.emit('close');
      }),
      e.on('data', (o) => {
        if (((t += o.toString('ascii')), t.length > 128)) return e.destroy();
        let n;
        for (; -1 !== (n = t.indexOf('\n')); ) {
          const o = t.slice(0, n);
          t = t.slice(n + 1);
          if (o === 'READY' && !i && !this.ready) {
            i = 'VERSION';
            e.write('VERSION\n');
            continue;
          }
          if (i === 'VERSION') {
            const match = /^VERSION (\d+)\.(\d+)\.(\d+)$/.exec(o);
            if (
              !match ||
              !(
                +match[1] > 0 ||
                +match[2] > 1 ||
                (+match[2] === 1 && +match[3] >= 50)
              )
            ) {
              return r(
                /^ERROR [HRV][0-9]$/.test(o) && o !== 'ERROR H2'
                  ? o.slice(6)
                  : 'H4',
              );
            }
            this.helperVersion = o.slice(8);
            i = '';
            if (this.fixed) {
              s();
              continue;
            }
            const g = this.geom;
            i = g.radius ? 'ROK' : 'QOK';
            e.write(
              (g.radius ? 'R ' : 'Q ') +
                g.pct +
                ' ' +
                g.x +
                ' ' +
                g.y +
                (g.radius ? ' ' + g.radius : '') +
                '\n',
            );
            continue;
          }
          if ('READY' === o) return r('H2');
          if (i && o === i) (i = ''), s();
          else {
            if ('ON' !== o && 'OFF' !== o)
              return 'ERROR' === o || /^ERROR [HRV][0-9]$/.test(o)
                ? void r(
                    o.length > 5
                      ? o.slice(6)
                      : i
                        ? 'H2'
                        : this.ready
                          ? 'R3'
                          : 'H1',
                  )
                : void e.destroy();
            this.emit('state', { onScreen: 'ON' === o });
          }
        }
      });
  }
  place() {}
  video() {
    return this.ready;
  }
  dropVideo() {}
  frameWords() {
    return !!(this.ready && this.s.writable && this.s.write('F\n'));
  }
  show(e) {
    e || this.close();
  }
  close() {
    this.s && (this.s.destroy(), (this.s = null)),
      (this.ready = this.native = !1);
  }
}
module.exports = { Relay };
