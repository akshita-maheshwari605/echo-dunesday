/* Homepage visuals, drawn from the same seeded network the app uses. */
function mini(svg,o){const W=600,H=400,P=d=>[d.x*(W-80)+40,d.y*(H-60)+30];let h='';
 EDGES.forEach(e=>{const[a,b]=[P(DEV[e.a]),P(DEV[e.b])],bl=(o.blocked||[]).includes(e.id),on=(o.hl||[]).some((n,i)=>n==e.a&&o.hl[i+1]==e.b);
  h+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${on||bl?'#E36B70':'#6FBFC4'}" stroke-opacity="${on||bl?1:.28}" stroke-width="${on?3:1}" ${bl?'stroke-dasharray="4 4"':''} ${on&&!o.still?'class="flow"':''}/>`});
 Object.values(DEV).forEach(d=>{const[x,y]=P(d),c=(o.comp||[]).includes(d.id),off=(o.off||[]).includes(d.id),r=(o.risk||[]).includes(d.id),col=c?'#E36B70':r?'#E7A94B':'#6FBFC4';
  h+=off?`<rect x="${x-6}" y="${y-6}" width="12" height="12" fill="none" stroke="#A3B3AA" stroke-width="2"/>`:c?`<polygon points="${x},${y-10} ${x+10},${y} ${x},${y+10} ${x-10},${y}" fill="${col}"/>`:r?`<polygon points="${x},${y-8} ${x+8},${y+6} ${x-8},${y+6}" fill="${col}"/>`:`<circle cx="${x}" cy="${y}" r="${d.crit>=5?7:5}" fill="${d.decoy?'none':col}" stroke="${col}" stroke-width="2"/>`;
  if(c||d.crit>=5&&!d.decoy||(o.hl||[]).includes(d.id))h+=`<text x="${x+11}" y="${y+4}" fill="#EAF2ED" font-size="11" font-family="Inter,system-ui,sans-serif">${d.id}</text>`});
 svg.innerHTML=h}
function reach(){const seen=new Set(),q=M.comp.filter(c=>!iso(c)).map(c=>({p:[c],pr:1}));
 while(q.length){const{p,pr}=q.shift();if(p.length>1)seen.add(p[p.length-1]);if(p.length>=5)continue;EDGES.filter(e=>e.a==p[p.length-1]&&usable(e)&&!p.includes(e.b)).forEach(e=>{const n=pr*pe(e);if(n>=.03)q.push({p:[...p,e.b],pr:n})})}return[...seen]}
M.comp=['LAB-PC-07'];M.inject['LAB-PC-07']=[5,4.5,4,3.8,4];applyInject();
const tp=paths()[0];mini(document.getElementById("hero"),{comp:["LAB-PC-07"],hl:tp.p});
document.getElementById('f1').textContent=Object.keys(DEV).length;document.getElementById('f2').textContent=EDGES.length;document.getElementById('f3').textContent=Math.round(tp.pr*100)+'%';
const F=[{n:'No intervention',d:'The rogue AI keeps spreading and re-routing. Nobody acts.',s:()=>{}},
 {n:'Total isolation',d:'The compromised device is cut off from the network completely.',s:()=>{M.isolated=['LAB-PC-07']}},
 {n:'Smart containment',d:'Only the three riskiest routes out of the device are blocked. Everything else keeps running.',s:()=>{M.blocked=['LAB-PC-07>ADMIN-GW-01','LAB-PC-07>BACKUP-SRV-02','LAB-PC-07>LAB-PC-03']}}];
function show(i){M.blocked=[];M.isolated=[];F[i].s();const r=reach(),crit=r.filter(n=>isTarget(DEV[n])).length,p=paths()[0];
 document.querySelectorAll('.tabs button').forEach((b,j)=>b.setAttribute('aria-selected',i==j));
 mini(document.getElementById('fv'),{comp:M.comp,off:M.isolated,blocked:M.blocked,risk:r,hl:p?p.p:[],still:!p});
 document.getElementById('fd').textContent=F[i].d;document.getElementById('fa').textContent=r.length;document.getElementById('fb').textContent=crit;document.getElementById('fc').textContent=Math.round(100*EDGES.filter(usable).length/EDGES.length)+'%'}
document.getElementById('tabs').innerHTML=F.map((f,i)=>`<button role="tab" aria-selected="false" data-i="${i}">${f.n}</button>`).join('');
document.getElementById('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)};show(0);
document.body.insertAdjacentHTML('beforeend',footerHTML(true));
/* polish: sticky-header shadow, scroll reveal, stat count-up */
(function(){
 var hn=document.querySelector('.hn');addEventListener('scroll',function(){hn.classList.toggle('stuck',scrollY>8)},{passive:true});
 var sel='section.s .wrap>*,.strip div.i,.band .wrap>*,.hfoot .fgrid>div';
 var els=[].slice.call(document.querySelectorAll(sel));
 els.forEach(function(e,i){e.classList.add('rv');e.style.setProperty('--d',((i%4)*0.07)+'s')});
 if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 els.forEach(function(e){io.observe(e)});
 ['f1','f2','f3'].forEach(function(id){var n=document.getElementById(id),t=n.textContent,m=t.match(/^(\d+(?:\.\d+)?)(.*)$/);if(!m)return;
  var end=parseFloat(m[1]),dec=(m[1].split('.')[1]||'').length,suf=m[2],t0=null;
  var run=function(ts){t0=t0||ts;var p=Math.min(1,(ts-t0)/1100),v=end*(1-Math.pow(1-p,3));n.textContent=v.toFixed(dec)+suf;if(p<1)requestAnimationFrame(run);else n.textContent=t};
  var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();requestAnimationFrame(run)}},{threshold:.5});o.observe(n)});
})();
