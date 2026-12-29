/* ECHO shared state: seeded network + persisted mutable state (sessionStorage) so both pages stay in sync. */
const FEATS=['outbound','failed','newdest','offhours','sensitive'],W=[.25,.2,.2,.15,.2];
const FL={outbound:'Outbound traffic (MB)',failed:'Failed logins',newdest:'New destinations',offhours:'Off-hours activity',sensitive:'Sensitive access'};
const PORT={SSH:.6,RDP:.8,HTTP:.5,DB:.7,SMB:.9,API:.4};
const mulberry=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rng=mulberry(1337);
const RAW=`LAB-PC-07|Research lab PC|10.10.1.7|.35|2|2|LABORATORY|.08|.30
LAB-PC-03|Research lab PC|10.10.1.3|.45|2|2|LABORATORY|.08|.55
LAB-PC-11|Research lab PC|10.10.1.11|.45|2|2|LABORATORY|.08|.80
CMD-WS-01|Command workstation|10.20.1.1|.8|4|4|ADMINISTRATION|.28|.08
CMD-WS-02|Command workstation|10.20.1.2|.8|4|4|ADMINISTRATION|.42|.08
ADMIN-GW-01|Administration gateway|10.30.0.1|.55|4|3|ADMINISTRATION|.28|.35
ADMIN-SRV-01|Administration server|10.30.1.10|.6|3|3|ADMINISTRATION|.28|.60
BACKUP-SRV-02|Backup server|10.30.1.20|.4|3|4|BACKUP|.28|.85
AUTH-SRV-01|Authentication server|10.40.0.5|.85|5|5|AUTHENTICATION|.5|.28
AUTH-SRV-02|Authentication server|10.40.0.6|.85|4|5|AUTHENTICATION|.5|.5
EXAM-DB-01|Critical examination database|10.50.0.10|.9|5|5|CRITICAL DATABASE|.7|.28
INTEL-DB-01|Intelligence database|10.50.0.20|.9|5|5|CRITICAL DATABASE|.7|.55
COMM-GW-01|Communication gateway|10.60.0.1|.6|4|3|ADMINISTRATION|.56|.08
COMM-GW-02|Communication gateway|10.60.0.2|.6|3|3|ADMINISTRATION|.68|.08
CLOUD-APP-01|Cloud application|10.70.0.11|.55|3|3|CLOUD|.5|.72
CLOUD-APP-02|Cloud application|10.70.0.12|.55|3|3|CLOUD|.62|.9
CLOUD-STORE-01|Cloud storage|10.70.0.20|.5|3|4|CLOUD|.72|.78
MON-SIEM-01|Monitoring (SIEM)|10.80.0.1|.95|4|3|MONITORING|.88|.1
MON-IDS-02|Monitoring (IDS)|10.80.0.2|.95|3|2|MONITORING|.88|.3
DECOY-EXAM-DB|Decoy examination DB|10.99.0.10|.1|1|1|DECEPTION|.92|.52
DECOY-INTEL-SRV|Decoy intelligence server|10.99.0.20|.1|1|1|DECEPTION|.92|.68
DECOY-ADMIN-REPO|Decoy admin repository|10.99.0.30|.1|1|1|DECEPTION|.92|.84`;
const ER=`LAB-PC-07 ADMIN-GW-01 RDP
LAB-PC-07 BACKUP-SRV-02 SSH
LAB-PC-07 LAB-PC-03 SMB
LAB-PC-07 LAB-PC-11 SMB
LAB-PC-03 LAB-PC-11 SMB
LAB-PC-03 CLOUD-APP-01 API
ADMIN-GW-01 EXAM-DB-01 DB
ADMIN-GW-01 ADMIN-SRV-01 HTTP
ADMIN-GW-01 AUTH-SRV-01 API
ADMIN-GW-01 DECOY-EXAM-DB DB
BACKUP-SRV-02 EXAM-DB-01 API
BACKUP-SRV-02 ADMIN-SRV-01 SMB
BACKUP-SRV-02 DECOY-ADMIN-REPO SMB
CLOUD-APP-01 CLOUD-STORE-01 API
CLOUD-APP-01 CLOUD-APP-02 HTTP
CLOUD-APP-01 DECOY-INTEL-SRV API
CLOUD-STORE-01 INTEL-DB-01 DB
CMD-WS-01 ADMIN-GW-01 RDP
CMD-WS-02 ADMIN-GW-01 RDP
CMD-WS-01 AUTH-SRV-01 API
CMD-WS-02 AUTH-SRV-02 API
AUTH-SRV-01 EXAM-DB-01 DB
AUTH-SRV-02 INTEL-DB-01 DB
COMM-GW-01 ADMIN-GW-01 HTTP
COMM-GW-01 COMM-GW-02 HTTP
COMM-GW-02 CLOUD-APP-02 API
ADMIN-SRV-01 INTEL-DB-01 DB
MON-SIEM-01 ADMIN-SRV-01 API
MON-SIEM-01 EXAM-DB-01 API
MON-IDS-02 ADMIN-GW-01 API
MON-IDS-02 CLOUD-APP-01 API`;
const DEV={};
RAW.split('\n').forEach(l=>{const[id,cat,ip,t,c,s,zone,x,y]=l.split('|'),base={},cur={};
 FEATS.forEach(k=>{const mu=k=='outbound'?40+rng()*160:.6+rng()*2.2;base[k]={mu,sd:k=='outbound'?mu*.15:.45+rng()*.3}});
 FEATS.forEach(k=>cur[k]=Math.max(0,base[k].mu+(rng()-.5)*base[k].sd*1.4));
 DEV[id]={id,cat,ip,trust:+t,crit:+c,sens:+s,zone,x:+x,y:+y,base,cur,decoy:id.startsWith('DECOY')}});
const EDGES=ER.split('\n').map(l=>{const[a,b,port]=l.split(' ');return{id:a+'>'+b,a,b,port,trust:(DEV[a].trust+DEV[b].trust)/2,sens:DEV[b].sens,base:Math.round(20+rng()*80)}});
const fresh=()=>({comp:[],blocked:[],isolated:[],monitored:[],inject:{},events:[],sel:null,tick:0,rogue:'DORMANT',paused:false,scans:0});
let M=fresh();
const save=()=>sessionStorage.setItem('echo',JSON.stringify(M));
const load=()=>{try{const s=JSON.parse(sessionStorage.getItem('echo'));if(s)M=Object.assign(fresh(),s)}catch(e){}applyInject()};
function applyInject(){Object.values(DEV).forEach(d=>FEATS.forEach(k=>{const z=M.inject[d.id];if(z)d.cur[k]=Math.max(0,d.base[k].mu+d.base[k].sd*z[FEATS.indexOf(k)])}))}
const resetAll=()=>{sessionStorage.removeItem('echo');location.reload()};
