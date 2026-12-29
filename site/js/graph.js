/* Canvas network graph: zoom, pan, select, hover, views, path highlight. */
const COL={HEALTHY:'#6FBFC4',SUSPICIOUS:'#E7A94B',COMPROMISED:'#E36B70',OFFLINE:'#A3B3AA'};
class Graph{constructor(cv,onSel){this.cv=cv;this.on=onSel;this.k=1;this.tx=0;this.ty=0;this.view='full';this.hl=[];this.hov=null;this.tip=document.createElement('div');this.tip.style.cssText='position:fixed;display:none;background:#162720;border:1px solid #233C30;padding:6px 8px;font:12px Inter,system-ui,sans-serif;pointer-events:none;z-index:5';document.body.append(this.tip);
 cv.onwheel=e=>{e.preventDefault();const d=Math.max(-60,Math.min(60,e.deltaMode===1?e.deltaY*16:e.deltaY));this.k=Math.min(3,Math.max(.5,this.k*Math.exp(-d*.001)));this.draw()};
 cv.onmousedown=e=>this.d={x:e.clientX,y:e.clientY,tx:this.tx,ty:this.ty,m:false};
 addEventListener('mouseup',e=>{if(this.d&&!this.d.m&&e.target==cv){const n=this.hit(e);this.on(n?n.id:null)}this.d=null});
 cv.onmousemove=e=>{if(this.d){const dx=e.clientX-this.d.x,dy=e.clientY-this.d.y;if(Math.abs(dx)+Math.abs(dy)>3)this.d.m=true;this.tx=this.d.tx+dx;this.ty=this.d.ty+dy;this.draw();return}
  const n=this.hit(e);this.hov=n;cv.style.cursor=n?'pointer':'grab';if(n){const a=analyse(n.id);this.tip.style.display='block';this.tip.style.left=e.clientX+12+'px';this.tip.style.top=e.clientY+12+'px';this.tip.textContent=`${n.id} · ${n.ip} · ${status(n.id)} · score ${a.score}`}else this.tip.style.display='none'};
 cv.onmouseleave=()=>this.tip.style.display='none';addEventListener('resize',()=>this.draw())}
 pos(n){const w=this.cv.clientWidth,h=this.cv.clientHeight;return[n.x*(w-80)*this.k+40+this.tx,n.y*(h-60)*this.k+30+this.ty]}
 hit(e){const r=this.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return Object.values(DEV).find(n=>{const[px,py]=this.pos(n);return Math.hypot(px-x,py-y)<12})}
 reset(){this.k=1;this.tx=this.ty=0;this.draw()}
 dim(n){if(this.sf&&status(n.id)!=this.sf)return true;return this.view=='critical'?n.crit<4:this.view=='threat'?status(n.id)=='HEALTHY'&&!this.hl.includes(n.id):false}
 draw(){const c=this.cv,dpr=devicePixelRatio||1;c.width=c.clientWidth*dpr;c.height=c.clientHeight*dpr;const g=c.getContext('2d');g.scale(dpr,dpr);g.font='11px Inter,system-ui,sans-serif';
  const zs={};Object.values(DEV).forEach(n=>{(zs[n.zone]=zs[n.zone]||[]).push(this.pos(n))});g.fillStyle='#A3B3AA';
  for(const z in zs){const xs=zs[z].map(p=>p[0]),ys=zs[z].map(p=>p[1]),x0=Math.min(...xs)-26,y0=Math.min(...ys)-24;g.strokeStyle='#1d3429';g.strokeRect(x0,y0,Math.max(...xs)+26-x0,Math.max(...ys)+22-y0);g.fillText(z,x0+4,y0+11)}
  EDGES.forEach(e=>{const A=DEV[e.a],B=DEV[e.b],[x1,y1]=this.pos(A),[x2,y2]=this.pos(B),bl=M.blocked.includes(e.id),on=this.hl.some((h,i)=>h==e.a&&this.hl[i+1]==e.b),s=sus(e),selE=M.sel&&(e.a==M.sel||e.b==M.sel);
   g.globalAlpha=this.view=='threat'&&!bl&&!on&&!s?.1:this.view=='critical'&&(this.dim(A)||this.dim(B))?.1:1;g.setLineDash(bl?[5,4]:[]);
   g.strokeStyle=bl?'#E36B70':on?'#E36B70':s?'#E7A94B':selE?'#35C98B':'rgba(111,191,196,.35)';g.lineWidth=on?3:selE?1.8:1;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()});
  g.setLineDash([]);g.globalAlpha=1;
  Object.values(DEV).forEach(n=>{const[x,y]=this.pos(n),s=status(n.id),col=COL[s];g.globalAlpha=this.dim(n)?.15:1;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=2;g.beginPath();
   if(s=='SUSPICIOUS'){g.moveTo(x,y-9);g.lineTo(x+9,y+7);g.lineTo(x-9,y+7);g.closePath();g.fill()}
   else if(s=='COMPROMISED'){g.moveTo(x,y-11);g.lineTo(x+11,y);g.lineTo(x,y+11);g.lineTo(x-11,y);g.closePath();g.fill();g.fillStyle='#08120F';g.fillText('!',x-2,y+4)}
   else if(s=='OFFLINE'){g.strokeRect(x-8,y-8,16,16)}else{g.arc(x,y,8,0,7);n.decoy?g.stroke():g.fill()}
   if(M.monitored.includes(n.id)){g.strokeStyle='#35C98B';g.lineWidth=1.5;g.beginPath();g.arc(x,y,15,0,7);g.stroke()}
   if(M.sel==n.id){g.strokeStyle='#35C98B';g.lineWidth=2;g.strokeRect(x-17,y-17,34,34)}
   g.fillStyle='#EAF2ED';g.fillText(n.id,x-n.id.length*3.3,y+24);g.globalAlpha=1})}}
const LEGEND=`<div class="lg"><span><i style="background:#6FBFC4;border-radius:5px"></i>Healthy (circle)</span><span><i style="background:#E7A94B;clip-path:polygon(50% 0,100% 100%,0 100%)"></i>Suspicious (triangle)</span><span><i style="background:#E36B70;transform:rotate(45deg)"></i>Compromised (diamond !)</span><span><i style="border:2px solid #A3B3AA"></i>Offline (hollow square)</span><span><i style="border:2px solid #6FBFC4;border-radius:5px"></i>Decoy (outline)</span><span><i style="border:2px solid #35C98B;border-radius:6px"></i>Monitored / selected</span><span>Lines: <b style="color:#6FBFC4">normal</b> · <b style="color:#E7A94B">suspicious</b> · <b style="color:#E36B70">attack route / blocked (dashed)</b></span></div>`;
