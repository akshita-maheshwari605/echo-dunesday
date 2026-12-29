/* Shell, shared actions, shared renderers. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],fx=(n,d=1)=>(+n).toFixed(d);
let GR,PAGE;
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className=bad?'bad':'';t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2800)}
function shell(key,title){load();document.body.innerHTML=`<aside><a class="logo" href="index.html" aria-label="ECHO home"><img src="assets/echo-logo-nav.png" alt="ECHO — The Multiverse Cyber Defense System" onerror="this.replaceWith('ECHO')"></a>
 <nav><a href="index.html">Home</a><a href="command-centre.html" class="${key=='cc'?'on':''}">Command Centre</a><a href="network-intelligence.html" class="${key=='ni'?'on':''}">Network Intelligence</a><a href="threat-intelligence.html" class="${key=='ti'?'on':''}">Threat Intelligence</a><a href="attack-prediction.html" class="${key=='ap'?'on':''}">Attack Prediction</a><a href="multiverse-simulator.html" class="${key=='mv'?'on':''}">Multiverse Simulator</a><a href="defense-coordination.html" class="${key=='dc'?'on':''}">Defense Coordination</a><a href="incident-timeline.html" class="${key=='it'?'on':''}">Incident Timeline</a><a href="security-performance.html" class="${key=='sp'?'on':''}">Security Performance</a></nav>
 <div class="st"><b>System status</b><span>Network: <b id="s1"></b></span><span>Threat monitoring: <b id="s2"></b></span><span>Simulation: <b id="s3"></b></span></div>
 <div class="op"><b>Operator 01</b><div style="color:var(--mu)">SOC analyst · simulated</div></div></aside>
 <main><div class="top"><div><b>${title}</b></div><div class="sp"></div><span class="badge b-WARN">SIMULATED ENVIRONMENT</span><span class="mono" id="clk"></span>
 <input id="q" placeholder="Search device or IP" aria-label="Search device or IP"><button id="nb" aria-label="Notifications">Alerts <b id="nc">0</b></button></div><div id="notif"></div><div class="pg" id="pg"></div>${footerHTML(false)}</main><div id="toast"></div><div id="scan"><div>Scanning synthetic network…</div></div>`}
function boot(renderPage,onGraph){PAGE=renderPage;const cv=$('#gc');if(cv){GR=new Graph(cv,id=>dispatch(()=>{M.sel=id}));onGraph&&onGraph(GR)}render()}
function render(){const m=metrics();$('#s1').textContent=m.avail+'% available';$('#s2').textContent=M.monitored.length?'Enhanced ('+M.monitored.length+')':'Standard';$('#s3').textContent=M.paused?'PAUSED':'RUNNING';
 $('#clk').textContent='Sim '+simTime(M.tick)+' · T+'+M.tick;const hi=M.events.filter(e=>(e.sev=='HIGH'||e.sev=='CRITICAL')&&!e.done);$('#nc').textContent=hi.length;
 $('#notif').innerHTML='<b>Latest high-severity events</b>'+(hi.slice(-5).reverse().map(e=>`<div class="ev" data-sel="${e.dev||''}"><span class="badge b-${e.sev}">${e.sev}</span> ${e.msg}</div>`).join('')||'<div style="color:var(--mu)">No open high-severity events.</div>');
 PAGE(m);GR&&GR.draw()}
function dispatch(fn){fn();save();render()}
const blockedPause=()=>{if(M.paused){toast('Simulation is paused. Resume it first.',1);return true}};
function startScenario(){if(blockedPause())return;if(M.comp.length)return toast('Scenario already running. Reset to restart.',1);
 M.comp=['LAB-PC-07'];M.inject['LAB-PC-07']=[5,4.5,4,3.8,4];M.rogue='ACTIVE';applyInject();
 ev('INFO',null,'Simulation','Rogue AI introduced into the network');ev('HIGH','LAB-PC-07','Compromise','Initial compromise of LAB-PC-07');
 ev('CRITICAL','LAB-PC-07','Anomaly',`Anomaly detected on LAB-PC-07 — score ${analyse('LAB-PC-07').score}`);const t=paths()[0];
 if(t){ev('HIGH','LAB-PC-07','Attack route','Attack route identified: '+route(t.p));ev('CRITICAL',t.p[t.p.length-1],'Target','Critical asset targeted: '+t.p[t.p.length-1])}
 M.sel='LAB-PC-07';GR&&(GR.hl=t?t.p:[]);toast('Threat scenario started')}
function adapt(){const ps=paths(),b=ps[0];if(!b){M.rogue='CONTAINED';ev('INFO',null,'Containment','No remaining propagation path to critical assets — threat contained');return}
 M.rogue='ADAPTING';const nx=b.p[1];if(!M.inject[nx]){M.inject[nx]=[3.6,3,3.5,2.6,3.2];applyInject()}
 ev('HIGH',nx,'Adaptation','Rogue AI attempting alternate route: '+route(b.p)+' ('+fx(b.pr*100,0)+'% est.)');GR&&(GR.hl=b.p)}
function doBlock(a,b){if(blockedPause())return;const id=a+'>'+b;if(!confirm('Block connection '+a+' → '+b+'? (simulated)'))return;
 M.blocked.push(id);ev('MEDIUM',a,'Defence','Connection blocked: '+a+' → '+b);if(M.rogue=='ACTIVE'||M.rogue=='ADAPTING')adapt();else if(M.comp.length==0)GR&&(GR.hl=[]);toast('Connection blocked')}
function quickBlock(){const s=M.sel;if(!s)return toast('Select a node first.',1);const p=paths().find(x=>x.p.slice(0,-1).includes(s));let e;
 if(p){const i=p.p.indexOf(s);e=EDGES.find(x=>x.a==s&&x.b==p.p[i+1])}else e=EDGES.filter(x=>x.a==s&&usable(x)).sort((a,b)=>pe(b)-pe(a))[0];
 if(!e)return toast('No outgoing connection to block from '+s,1);doBlock(e.a,e.b)}
const ACT={scenario:()=>dispatch(startScenario),reset:()=>confirm('Reset to the original seeded network?')&&resetAll(),
 pause:()=>dispatch(()=>{M.paused=!M.paused}),
 block:b=>dispatch(()=>doBlock(b.dataset.a,b.dataset.b)),qblock:()=>dispatch(quickBlock),
 restore:b=>dispatch(()=>{if(blockedPause())return;if(!confirm('Restore '+b.dataset.a+' → '+b.dataset.b+'?'))return;M.blocked=M.blocked.filter(x=>x!=b.dataset.a+'>'+b.dataset.b);ev('INFO',b.dataset.a,'Defence','Connection restored: '+b.dataset.a+' → '+b.dataset.b);toast('Connection restored')}),
 isolate:()=>dispatch(()=>{if(blockedPause())return;const s=M.sel;if(!s)return toast('Select a node first.',1);if(iso(s))return toast(s+' already isolated',1);if(!confirm('Isolate '+s+'? It will go offline (simulated).'))return;
  M.isolated.push(s);ev('MEDIUM',s,'Defence','Device isolated: '+s);if(M.rogue=='ACTIVE'||M.rogue=='ADAPTING')adapt();toast(s+' isolated')}),
 monitor:()=>dispatch(()=>{const s=M.sel;if(!s)return toast('Select a node first.',1);if(!M.monitored.includes(s)){M.monitored.push(s);ev('INFO',s,'Monitoring','Enhanced monitoring enabled on '+s)}toast('Monitoring enabled on '+s)}),
 investigate:()=>dispatch(()=>{const s=M.sel;if(!s)return toast('Select a node first.',1);const a=analyse(s);ev('INFO',s,'Investigation',`Investigated ${s}: score ${a.score} (${a.cls})`);toast('Investigation logged')}),
 analyse:()=>dispatch(()=>{const s=M.sel;if(!s)return toast('Select a node first.',1);const a=analyse(s);ev(a.score>=50?'HIGH':'INFO',s,'Anomaly',`Behaviour analysis on ${s}: score ${a.score} (${a.cls}); top feature ${a.top[0].label}`);toast('Analysis complete: '+a.score+' '+a.cls)}),
 scan:()=>{if(blockedPause())return;$('#scan').style.display='grid';setTimeout(()=>{$('#scan').style.display='none';dispatch(()=>{M.scans++;const f=Object.keys(DEV).filter(i=>analyse(i).score>=50);
  ev('INFO',null,'Scan',`Network scan #${M.scans}: ${Object.keys(DEV).length} devices, ${EDGES.filter(usable).length} usable connections`);f.forEach(i=>ev('HIGH',i,'Scan','Scan flagged '+i+' (score '+analyse(i).score+')'));toast('Scan complete: '+f.length+' flagged')})},1200)},
 report:()=>{const m=metrics(),t=`ECHO INCIDENT REPORT (simulated)\nNetwork state: ${m.state}\nRisk score: ${m.risk}\nCompromised: ${m.comp}  Suspicious: ${m.susp}\nBlocked: ${M.blocked.join(', ')||'none'}\nIsolated: ${M.isolated.join(', ')||'none'}\n\nEvents:\n`+M.events.map(e=>`T+${e.t} ${e.time} [${e.sev}] ${e.dev||'-'} ${e.msg}`).join('\n');dl('echo-incident-report.txt',t);toast('Report generated')},
 csv:()=>{dl('echo-log.csv','time,tick,device,type,severity,message,status\n'+M.events.map(e=>[e.time,e.t,e.dev||'',e.cat,e.sev,'"'+e.msg+'"',e.done?'investigated':'open'].join(',')).join('\n'));toast('CSV exported')},
 ack:b=>dispatch(()=>{M.events[+b.dataset.i].done=true}),resetview:()=>GR.reset()};
function dl(n,t){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=n;a.click()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.stopPropagation();ACT[b.dataset.act](b);return}
 const s=e.target.closest('[data-sel]');if(s&&s.dataset.sel){dispatch(()=>{M.sel=s.dataset.sel})}
 const p=e.target.closest('[data-path]');if(p){GR.hl=paths()[+p.dataset.path].p;GR.draw()}
 if(e.target.closest('#nb'))$('#notif').style.display=$('#notif').style.display=='block'?'none':'block'});
document.addEventListener('keydown',e=>{if(e.target.id=='q'&&e.key=='Enter'){const q=e.target.value.toLowerCase(),d=Object.values(DEV).find(d=>d.id.toLowerCase().includes(q)||d.ip.includes(q));d?dispatch(()=>{M.sel=d.id}):toast('No device matches "'+e.target.value+'"',1)}});
document.addEventListener('change',e=>{if(e.target.dataset.view){GR.view=e.target.value;GR.draw()}else if(e.target.dataset.f)render()});
const bsev=s=>`<span class="badge b-${s.split(' ')[0]}">${s}</span>`;
function featTable(id){const a=analyse(id);return`<table><tr><th>Feature</th><th>Observed</th><th>Baseline</th><th>z</th><th>Contribution</th><th>Severity</th></tr>`+a.f.map(f=>`<tr><td>${f.label}</td><td class="m">${fx(f.x)}</td><td class="m">${fx(f.mu)}±${fx(sdOf(DEV[id].base[f.k]))}</td><td class="m">${fx(f.z)}</td><td><div class="bar"><i style="width:${f.n}%;background:${f.n>=75?'var(--red)':f.n>=50?'var(--amb)':'var(--teal)'}"></i></div>${fx(f.n,0)}×${f.w}</td><td>${bsev(f.sev)}</td></tr>`).join('')+'</table>'}
function inspector(){const id=M.sel;if(!id)return'<h3>Device inspection</h3><p style="color:var(--mu)">Select a node on the graph, or press Enter in the search box, to inspect it.</p>';
 const d=DEV[id],a=analyse(id),st=status(id),out=EDGES.filter(e=>e.a==id),inn=EDGES.filter(e=>e.b==id),bl=out.concat(inn).filter(e=>M.blocked.includes(e.id));
 return`<h3>${id} ${bsev(st)}</h3><div class="ins"><h4>Identity</h4><div class="kv"><span>Name</span><span>${d.cat}</span><span>IP</span><span class="mono">${d.ip}</span><span>Zone</span><span>${d.zone}</span><span>Role</span><span>${d.decoy?'Simulated decoy':d.crit>=5?'Critical asset':'Operational'}</span></div>
 <h4>Security profile</h4><div class="kv"><span>Trust</span><span>${d.trust}</span><span>Risk score</span><span>${a.score}</span><span>Criticality</span><span>${d.crit}/5</span><span>Sensitivity</span><span>${d.sens}/5</span><span>Monitoring</span><span>${M.monitored.includes(id)?'Enhanced':'Standard'}</span></div>
 <h4>Connections</h4><div class="kv"><span>Incoming</span><span>${inn.length}</span><span>Outgoing</span><span>${out.length}</span><span>Neighbours</span><span class="mono">${[...new Set(out.map(e=>e.b).concat(inn.map(e=>e.a)))].join(', ')}</span><span>Blocked</span><span>${bl.length?bl.map(e=>e.id).join(', '):'none'}</span></div>
 <h4>Threat assessment</h4><div><b>${a.score}</b> — ${a.cls}</div><div style="color:var(--mu)">${a.score>=50?`${id} scored ${a.score} because ${a.top.map(t=>`${t.label.toLowerCase()} was ${fx(t.x)} against a baseline of ${fx(t.mu)} (z=${fx(t.z)})`).join('; ')}.`:'All behaviour is within the normal baseline.'}</div>
 <div style="margin-top:4px">Investigate: ${a.score>=50?'review outbound destinations and recent authentication events.':'no action needed.'}</div></div>
 <div class="acts"><button data-act="investigate">Inspect device</button><button data-act="analyse">Run behaviour analysis</button><button data-act="monitor">Enable monitoring</button><button class="dng" data-act="isolate">Isolate device</button></div>`}
