'use strict';
const fs=require('fs'),net=require('net');
const PATH='/dev/shm/mgu-video-bimmerhub-cam34', SOCK='/run/bimmerhub-cam34/ctl.sock';
const ID=6;
function make(clock) {
    const now=clock||Date.now;
    let sock, ready=false, published=false, lastSeq=0, lastAt=0, handle=null, gpu=null, bound=false, retryAt=0;
    let status='RX IDLE';
    const report=(code)=>{status=code; return false;};
    function close() {
        if (gpu) { try { gpu.dropVideo(ID); } catch(_) {} gpu=null; }
        if (handle!==null) { try { fs.closeSync(handle); } catch(_) {} handle=null; }
        if (sock) { const s=sock;sock=null;try{s.end('S');}catch(_){}s.destroy(); }
        ready=published=bound=false;lastSeq=lastAt=retryAt=0;
    }
    function open() {
        close();
        status='RX CONNECT';
        return new Promise((resolve,reject)=>{
            const s=sock=net.createConnection(SOCK);
            let settled=false;
            const finish=(e)=>{if(settled)return;settled=true;clearTimeout(timer);if(e){if(sock===s)close();reject(e);}else resolve();};
            const timer=setTimeout(()=>finish(Error('AVB receiver not ready')),7500);
            s.on('connect',()=>{if(sock===s)s.write('H');});
            s.on('data',buf=>{if(sock===s && buf.toString().includes('R')){ready=true;status='RX READY';finish();}});
            s.on('error',e=>{finish(e); if(sock===s)close();});
            s.on('close',()=>{finish(Error('Camera receiver disconnected'));if(sock===s)close();});
        });
    }
    function pulse() { if(sock&&sock.readyState==='open'&&sock.writable) sock.write('H'); }
    function feed(g) {
        if (!ready||!sock) return report('RX OFFLINE');
        if (!g||!g.ready||!g.native||!g.info||!g.info.video) return report('GFX NOT READY');
        try {
            if(!published){sock.write('P');published=true;}
            if(handle===null) handle=fs.openSync(PATH,'r');
            const buf=Buffer.alloc(64);
            if(fs.readSync(handle,buf,0,64,0)!==64) return report('RX HEADER SHORT');
            if(buf.readUInt32LE(0)!==0x4656474d||buf.readUInt32LE(4)!==1||
               buf.readUInt32LE(8)!==1088||buf.readUInt32LE(12)!==408||
               buf.readUInt32LE(24)!==3||buf.readUInt32LE(36)!==0)return report('RX FRAME FORMAT');
            const seq=buf.readUInt32LE(16);
            if(!seq)return report('RX NO FRAME');
            if(seq!==lastSeq){lastSeq=seq;lastAt=now();}
            if(now()-lastAt>550)return report('RX FRAME STALLED');
            if(gpu!==g){if(gpu){try{gpu.dropVideo(ID);}catch(_){}}
                gpu=g;bound=false;retryAt=0;
            }
            if(!bound){
                if(now()<retryAt)return report('GFX LINK BUSY');
                retryAt=now()+300;
                try {
                    // Socket write false may just be backpressure, not a DRM/display failure.
                    if(g.video(ID,PATH)===false)return report('GFX LINK BUSY');
                } catch(_) {return report('GFX LINK ERROR');}
                bound=true;
            }
            status='GFX FEED READY';
            return true;
        } catch(e) {
            if(e && e.code==='ENOENT')return report('RX FRAME FILE MISSING');
            if(e && e.code==='EACCES')return report('RX FRAME ACCESS');
            return report('RX READ ERROR');
        }
    }
    return {open,close,pulse,feed,ready:()=>ready,status:()=>status};
}
module.exports={make,ID};
