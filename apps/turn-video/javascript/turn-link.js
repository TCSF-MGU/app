'use strict';
const Indicators=require('./indicators');
const Camera=require('./sideview-camera');
const IFACE='de.bmw.body.Light', INSTANCE='1';
const FIELDS=['StatusFunctionsIndicators','StatusFunctionsIndicators2'];
// An explicit opt-in test, in the foreground only. Read the logical indicator
// function, not individual flashing lamp pulses. Keep one notifier as the
// direction authority until disarmed; a hazard from either stops preview.
function make(onSide, onStop) {
    let armed=false, source=null, direction=null, hazardSource=null, observed='waiting';
    function stop(reason) {
        direction=null;
        onStop(reason);
    }
    function disarm(reason) {
        armed=false; source=hazardSource=null;
        stop(reason);
    }
    function feed(field,value) {
        if(FIELDS.indexOf(field)<0)return;
        const decoded=Indicators.decode(value && {
            controlIndicateDirection:Camera.value(value.controlIndicateDirection),
            activeFunctionIndicateDirection:Camera.value(value.activeFunctionIndicateDirection)
        });
        if (decoded==null) {
            if (armed && source===field) {observed='unknown';stop('Turn signal state unreadable.');}
            return;
        }
        if (decoded==='hazard') {
            observed='hazard';
            if(armed){hazardSource=field;stop('Hazards: no preview.');}
            return;
        }
        if(hazardSource && !(hazardSource===field && decoded==='off'))return;
        if(hazardSource){hazardSource=null;source=null;}
        if(armed && source && field!==source)return;
        observed=decoded;
        if(!armed)return;
        if(!source && (decoded==='left' || decoded==='right'))source=field;
        if(decoded!=='left' && decoded!=='right') {
            if(direction!==null)stop(decoded==='off'?'Turn signal off.':'Turn signal unavailable.');
            return;
        }
        if(decoded===direction)return;
        direction=decoded;
        onSide(decoded==='left'?3:4);
    }
    return { feed, disarm, arm:()=>{source=hazardSource=null;direction=null;armed=true;}, armed:()=>armed, observed:()=>observed };
}
module.exports={make,IFACE,INSTANCE,FIELDS};
