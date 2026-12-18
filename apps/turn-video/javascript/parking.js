'use strict';
const C=require('./sideview-camera');
function classify(state,now,asked,side){
 if(!state||!state.v||now<state.at||now-state.at>=2200)return 'unknown';
 const v=state.v,a=C.value(v.application),m=C.value(v.mode),n=Number(C.value(v.perspective));
 if(a==='TOPREARVIEW')return 'active';
 if(a==='OFF'&&n===0&&(m==='AUTOMATIC_CAMERA'||m==='BIRDSEYE_VIEW'))return 'clear';
 if(a==='OFF'&&(n===1||n===2)&&m==='AUTOMATIC_CAMERA')return 'clear';
 if(a==='OFF'&&C.mosaic(v)&&[3,4,7].includes(n))return 'clear';
 // The foreground baseline permits this exact passive DR standby state
 // for a normal indirect attach; it is NOT ownership and cannot draw.
 if(C.app(v)==='standby'&&C.mosaic(v)&&n===7)return 'clear';
 if(asked&&C.app(v)==='standby'&&C.mosaic(v)&&[side,7].includes(n))return 'clear';
 if(asked&&C.app(v)==='active'&&C.mosaic(v)&&[side,7].includes(n))return 'clear';
 return 'unknown';
}
module.exports={classify};
