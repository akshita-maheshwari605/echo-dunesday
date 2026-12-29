/* Deterministic synthetic identity evidence and decision pipeline. All data is simulated. */
(()=>{'use strict';
 const AGENTS=Array.from({length:8},(_,i)=>({id:`AGENT-${String(i+1).padStart(2,'0')}`,peerGroup:'AI agents',normalTools:['read_ticket','search_docs','summarise'],permissions:['read_ticket','search_docs','summarise','create_ticket']}));
 const STAFF=[{id:'STAFF-014',peerGroup:'Operations staff',device:'LAB-PC-07'},{id:'STAFF-022',peerGroup:'Operations staff',device:'CMD-WS-01'},{id:'STAFF-031',peerGroup:'Operations staff',device:'CMD-WS-02'}];
 const BASE=[
  {id:'evt-001',identity:'AGENT-07',device:'AGENT-07',t:1,kind:'tool',detail:'read_ticket',source:'Agent audit',sourceId:'agent-audit-01'},
  {id:'evt-002',identity:'AGENT-07',device:'AGENT-07',t:2,kind:'tool',detail:'search_docs',source:'Agent audit',sourceId:'agent-audit-02'},
  {id:'evt-003',identity:'STAFF-014',device:'LAB-PC-07',t:3,kind:'login',detail:'Successful staff sign-in',source:'Identity provider',sourceId:'idp-100'},
  {id:'evt-004',identity:'STAFF-014',device:'LAB-PC-07',t:4,kind:'log',detail:'Endpoint activity window recorded',source:'Endpoint sensor',sourceId:'edr-204'},
  {id:'evt-005',identity:'STAFF-022',device:'CMD-WS-01',t:5,kind:'access',detail:'Admin gateway access',source:'Gateway audit',sourceId:'gw-301'}
 ];
 let extra=[],stage=0,chain=[],tamper=[];
 const clone=x=>JSON.parse(JSON.stringify(x));
 const canonical=x=>JSON.stringify({id:x.id,identity:x.identity,device:x.device,t:x.t,kind:x.kind,detail:x.detail,source:x.source,sourceId:x.sourceId});
 const sha=async s=>{if(globalThis.crypto?.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return 'fallback-'+(h>>>0).toString(16).padStart(8,'0')};
 const all=()=>[...BASE,...extra];
 async function seal(){chain=[];let prev='0'.repeat(64);for(const e of all()){const hash=await sha(prev+canonical(e));chain.push({id:e.id,prev,hash,canonical:canonical(e)});prev=hash}return chain}
 async function verify(){const live=all(),edits=[],deleted=[];for(const c of chain){const e=live.find(x=>x.id===c.id);if(!e){deleted.push(c.id);continue}const actual=canonical(e);if(actual!==c.canonical)edits.push(c.id)}return{valid:!edits.length&&!deleted.length,edits,deleted,sealed:chain.length,warning:'Sealing detects changes after sealing; it cannot vouch for events before they were sealed.'}}
 function reset(){extra=[];stage=0;tamper=[];return seal()}
 function setStage(n){stage=Math.max(0,Math.min(3,n));extra=[];tamper=[];
  if(stage>=1)extra.push({id:'evt-006',identity:'AGENT-07',device:'AGENT-07',t:6,kind:'tool',detail:'export_workspace (rare among sibling agents)',source:'Agent audit',sourceId:'agent-audit-03'});
  if(stage>=2)extra.push({id:'evt-007',identity:'STAFF-014',device:'LAB-PC-07',t:10,kind:'gap',detail:'Four-minute endpoint log gap',source:'Endpoint sensor',sourceId:'edr-gap-01'});
  if(stage>=3){extra.push({id:'evt-008',identity:'STAFF-014',device:'LAB-PC-07',t:11,kind:'decoy',detail:'Touched DECOY-EXAM-DB',source:'Decoy sensor',sourceId:'decoy-77'});extra.push({id:'evt-009',identity:'STAFF-014',device:'LAB-PC-07',t:12,kind:'confirm',detail:'Independent gateway record confirms decoy touch',source:'Gateway audit',sourceId:'gw-402'})}
  return seal();
 }
 function evidence(){const s=stage;const claims=[];if(s>=1)claims.push({name:'AGENT-07 used a peer-rare tool',status:'SUSPECTED',sources:['Agent audit'],detail:'export_workspace is absent from the normal tool set of its seven sibling agents.',lr:8});if(s>=2)claims.push({name:'STAFF-014 has a four-minute log gap',status:'SUSPECTED',sources:['Endpoint sensor'],detail:'A four-minute interval is missing from LAB-PC-07 telemetry.',lr:12});if(s>=3)claims.push({name:'A decoy asset was touched',status:'PROVEN',sources:['Decoy sensor','Gateway audit'],detail:'Two independent sources report access to DECOY-EXAM-DB.',lr:40});return claims}
 function confidence(claims){let odds=.02/.98,steps=[{label:'Prior probability',prob:.02,lr:null}];for(const c of claims){odds*=c.lr;steps.push({label:c.name,lr:c.lr,prob:odds/(1+odds)})}return{prob:odds/(1+odds),steps}}
 function verdict(claims,cost=30){const c=confidence(claims),proven=claims.some(x=>x.status==='PROVEN'),score=c.prob*40;return{...c,proven,score,cost,decision:score>cost&&proven?'ACT NOW':'WAIT',next:proven?'Review the confirmed decoy touch and investigate the related identity trail.':claims.length?'Seek an independent corroborating source; do not disrupt operations yet.':'Run the guided demo or ingest simulated evidence to begin.'}}
 function peer(){return AGENTS.map(a=>({id:a.id,baseline:a.normalTools.length,observed:a.id==='AGENT-07'&&stage>=1?4:3,rare:a.id==='AGENT-07'&&stage>=1?['export_workspace']:[]}))}
 function indicators(){return all().filter(e=>['tool','decoy','confirm','gap'].includes(e.kind)).map(e=>({indicator:e.detail,identity:e.identity,source:e.source,type:e.kind}))}
 window.EchoEvidence={AGENTS,STAFF,all,reset,setStage,get stage(){return stage},seal,verify,evidence,confidence,verdict,peer,indicators,canonical,async simulateTamper(){if(!chain.length)await seal();if(extra.length)extra[0].detail+=' [edited after seal]';else extra.push({id:'evt-forged',identity:'UNKNOWN',device:'UNKNOWN',t:99,kind:'tamper',detail:'Injected event',source:'Untrusted',sourceId:'x'});return verify()},async deleteSealed(){if(!chain.length)await seal();const id=BASE[0].id;const idx=BASE.findIndex(e=>e.id===id);BASE.splice(idx,1);return verify()},restoreBase(){BASE.splice(0,BASE.length,...[
  {id:'evt-001',identity:'AGENT-07',device:'AGENT-07',t:1,kind:'tool',detail:'read_ticket',source:'Agent audit',sourceId:'agent-audit-01'},
  {id:'evt-002',identity:'AGENT-07',device:'AGENT-07',t:2,kind:'tool',detail:'search_docs',source:'Agent audit',sourceId:'agent-audit-02'},
  {id:'evt-003',identity:'STAFF-014',device:'LAB-PC-07',t:3,kind:'login',detail:'Successful staff sign-in',source:'Identity provider',sourceId:'idp-100'},
  {id:'evt-004',identity:'STAFF-014',device:'LAB-PC-07',t:4,kind:'log',detail:'Endpoint activity window recorded',source:'Endpoint sensor',sourceId:'edr-204'},
  {id:'evt-005',identity:'STAFF-022',device:'CMD-WS-01',t:5,kind:'access',detail:'Admin gateway access',source:'Gateway audit',sourceId:'gw-301'}]);return reset()}}
})();
