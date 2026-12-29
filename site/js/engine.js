/* Detection (z-score), propagation (probabilistic BFS), metrics, event log. */
const sdOf=b=>b.sd>0?b.sd:Math.max(.1*Math.abs(b.mu),1); // zero-sd fallback
function analyse(id){const d=DEV[id];let score=0;
 const f=FEATS.map((k,i)=>{const b=d.base[k],z=(d.cur[k]-b.mu)/sdOf(b),n=Math.min(100,Math.abs(z)/4*100);score+=W[i]*n;
  return{k,label:FL[k],x:d.cur[k],mu:b.mu,z,n,w:W[i],sev:Math.abs(z)>=3?'HIGH':Math.abs(z)>=2?'WARN':'OK'}});
 score=Math.round(score);const cls=score>=85?'CRITICAL':score>=70?'HIGH RISK':score>=50?'SUSPICIOUS':score>=30?'LOW CONCERN':'NORMAL';
 return{score,cls,f,top:[...f].sort((a,b)=>b.n*b.w-a.n*a.w).slice(0,3)}}
const iso=id=>M.isolated.includes(id),usable=e=>!M.blocked.includes(e.id)&&!iso(e.a)&&!iso(e.b);
const pe=e=>Math.min(1,Math.max(0,.45*(1-e.trust)+.3*PORT[e.port]+.25*(e.sens/5)));
function status(id){if(iso(id))return'OFFLINE';if(M.comp.includes(id))return'COMPROMISED';return analyse(id).score>=50?'SUSPICIOUS':'HEALTHY'}
const isTarget=d=>d.crit>=5&&!d.decoy;
function paths(){const out=[],q=M.comp.filter(c=>!iso(c)).map(c=>({p:[c],pr:1}));
 while(q.length){const{p,pr}=q.shift(),u=p[p.length-1];if(p.length>1&&isTarget(DEV[u]))out.push({p,pr});
  if(p.length>=5)continue;
  EDGES.filter(e=>e.a==u&&usable(e)&&!p.includes(e.b)).forEach(e=>{const np=pr*pe(e);if(np>=.03)q.push({p:[...p,e.b],pr:np})})}
 return out.sort((a,b)=>b.pr-a.pr)}
const traffic=e=>M.blocked.includes(e.id)||iso(e.a)||iso(e.b)?0:Math.round(e.base*(M.comp.includes(e.a)&&analyse(e.a).score>=70?3.2:1));
const sus=e=>usable(e)&&(traffic(e)>e.base*1.5||status(e.a)=='SUSPICIOUS'&&status(e.b)!='HEALTHY');
function metrics(){const st=Object.keys(DEV).map(status),comp=st.filter(s=>s=='COMPROMISED').length,susp=st.filter(s=>s=='SUSPICIOUS').length,top=paths()[0],
 avail=Math.round(100*EDGES.filter(usable).length/EDGES.length),open=M.events.filter(e=>e.sev!='INFO'&&!e.done).length;
 const risk=Math.min(100,Math.round((top?top.pr*100*.6:0)+comp*10+susp*5));
 return{total:Object.keys(DEV).length,threats:comp+susp,comp,susp,risk,avail,open,top,
  state:M.rogue=='DORMANT'?'OPERATIONAL':M.rogue=='CONTAINED'?'OPERATIONAL':M.blocked.length||M.isolated.length?'CONTAINMENT IN PROGRESS':'UNDER ATTACK',
  level:risk>=70?'CRITICAL':risk>=40?'ELEVATED':'LOW'}}
function ev(sev,dev,cat,msg){M.tick++;M.events.push({t:M.tick,sev,dev,cat,msg,done:false,time:simTime(M.tick)})}
const simTime=t=>{const s=9*3600+t*45,p=n=>String(n).padStart(2,'0');return`${p(s/3600|0)}:${p(s/60%60|0)}:${p(s%60)}`};
const route=p=>p.join(' → ');
