'use strict';
const ICAM='de.bmw.infotainment.video.cameraproxy.ICAM2Proxy';
// Read-only from app startup. The pilot remains the sole owner of camera
// commands, and only receives state while it has an active request.
function make(signals,log,clock){
 const now=clock||Date.now;
 let sub=null,listener=null,failed=null;
 const onAvailability=available=>{
   if(available)return;
   if(listener)listener.update(null,null);
 };
 function receive(v){
   if(listener&&sub&&sub.available)listener.update({v,at:now()},sub.proxy);
 }
 function fail(){
   failed='OAP ICAM preflight unavailable.';
   if(listener)listener.fail(failed);
 }
 // Demand a fresh sample after the trigger; preflight never trusts an
 // idle snapshot. The existing OFF/view 2 double-check still applies.
 function refresh(){
   if(sub&&sub.available)sub.refresh();
 }
 try{
   Promise.resolve(signals.watch(ICAM,'1',{currentState:receive},log,{pollMs:400,orderedReads:true,onAvailability}))
     .then(r=>{
       sub=r;
       if(r.error){r.shutdown();fail();return;}
       if(listener)refresh();
     },fail);
 }catch(_){fail();}
 return function attach(_begin,update,onFail){
   const l={update,fail:onFail};
   listener=l;
   // Never call the pilot before it has stored the unsubscribe function.
   setImmediate(()=>{if(listener!==l)return;if(failed)l.fail(failed);else refresh();});
   return ()=>{if(listener===l)listener=null;};
 };
}
module.exports={make};
