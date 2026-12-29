/* Shared ECHO timeline integrity engine. SHA-256 via Web Crypto; synthetic data only. */
const ECHOIntegrity=(()=>{
 const GENESIS='ECHO-GENESIS-v1';
 const canonical=o=>JSON.stringify({id:o.id,seq:o.seq,timestamp:o.timestamp,identity:o.identity,category:o.category,severity:o.severity,description:o.description,source:o.source});
 async function sha(s){if(!globalThis.crypto?.subtle)throw new Error('Web Crypto unavailable. Open ECHO through localhost (for example: python -m http.server 8000).');const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 async function seal(events){let prev=GENESIS;const out=[];for(const e of events){const hash=await sha(prev+canonical(e));out.push({...e,prevHash:prev,hash});prev=hash}return out}
 async function verify(events,expectedCount){let prev=GENESIS,checked=0,bad=[],seen=new Set();for(let i=0;i<events.length;i++){const e=events[i];if(seen.has(e.id))bad.push({index:i,id:e.id,reason:'Duplicate event ID'});seen.add(e.id);if(e.prevHash!==prev)bad.push({index:i,id:e.id,reason:'Previous-hash link mismatch'});let calc;try{calc=await sha(prev+canonical(e))}catch(err){return{status:'UNVERIFIED',checked,bad:[{reason:err.message}],gaps:[]}}if(calc!==e.hash)bad.push({index:i,id:e.id,reason:'Event contents do not match sealed SHA-256 hash'});prev=e.hash||'';checked++}
 const gaps=[];for(let i=1;i<events.length;i++){const dt=Date.parse(events[i].timestamp)-Date.parse(events[i-1].timestamp);if(Number.isFinite(dt)&&dt>10*60*1000)gaps.push({after:events[i-1].id,before:events[i].id,minutes:Math.round(dt/60000)})}
 if(expectedCount!=null&&events.length!==expectedCount)bad.push({reason:`Record count changed: expected ${expectedCount}, found ${events.length}`});return{status:bad.length?'TAMPERED':gaps.length?'GAP DETECTED':'VERIFIED',checked,bad,gaps};}
 return{GENESIS,canonical,sha,seal,verify};
})();
