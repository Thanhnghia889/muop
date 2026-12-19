'use strict';
const lerp=(a,b,f)=>a+(b-a)*f, clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),tau=2*Math.PI;
const ISO=-Math.PI/6;
// Hiệu ứng dùng tọa độ thế giới, cùng bán kính và tâm với phép tính sát thương.
function moonSwipe(g,e,k,quiet,tint){
  const sign=e.combo===2?-1:1,spin=e.combo===3;
  const arc=spin?tau:2*Math.acos(.18), n=spin?36:22;
  const travel=quiet?1:clip(.51+k*1.46),sweep=arc*travel;
  const start=e.yaw-sign*arc*.5+(spin&&!quiet?k*1.65:0);
  let last;
  for(let j=0;j<=n;j++){
    const a=start+sign*sweep*j/n, f=j/n, w=Math.sin(Math.PI*f),r=e.r;
    const u=Math.sin(a),v=Math.cos(a),y=.87+sign*(f-.5)*.45;
    const outer=[e.x+u*r,y,e.z+v*r];
    const core=[e.x+u*(r-.105*w),y+.03,e.z+v*(r-.105*w)];
    const edge=[e.x+u*(r-.57*w),y-.121,e.z+v*(r-.57*w)];
    if(last){
      g.opacity=.74*(1-k*k);
      g.tri(last.core,last.edge,edge,tint?.[1]||'#00dcc0');g.tri(last.core,core,edge,tint?.[0]||'#43ffd9');
      g.opacity=1-k*k;
      g.tri(last.outer,last.core,core,'#edffff');g.tri(last.outer,outer,core,'#c0ffff');
    }
    last={outer,core,edge};
  }
  g.ring(e.x,.68,e.z,e.r*.71,.046,tint?.[0]||'#71fff3',start,start+sign*sweep*.82,n);
}
function hammerFall(g,e,k,quiet,tint){
  const spin=e.combo===3,spread=spin?tau:2*Math.acos(-.23),angle=e.yaw-spread*.5;
  const radius=e.r*(quiet?1:.5+.5*Math.sin(Math.PI*.5*k));
  g.ring(e.x,.118,e.z,radius,.21,tint?.[1]||'#ff9512',angle,angle+spread,28);
  g.ring(e.x,.129,e.z,radius-.19,.064,'#fffac9',angle,angle+spread,28);
  for(let j=0;j<8;j++){
    const d=radius*(.78+.16*Math.sin(37*j));
    g.push(e.x,.102,e.z,0,angle+(j+.5)*spread/8);
    g.tri([0,0,.56],[-.35,.03,d*.68],[.079,.04,d*.59],tint?.[0]||'#ffc13f');
    g.tri([-.35,.03,d*.68],[.079,.04,d*.59],[.04,.02,d],'#fff1a1');
    if(!quiet){
      g.push(0,.097+Math.sin(Math.PI*k)*(.34+.09*(j%3)),d,k*4,j,j);
      g.box(0,0,0,.143,.197,.155,'#ffe788');g.pop();
    }
    g.pop();
  }
}
function amberGuard(g,x,z,t,quiet){
  g.ring(x,.178,z,1.21,.105,'#ffc136',0,tau,30);
  g.ring(x,.18,z,1.04,.036,'#fff5bc',0,tau,30);
  for(let j=0;j<8;j++){
    g.push(x,0,z,0,j*tau/8+(quiet?0:t*1.09));
    const h=.81+(quiet?0:.071*Math.sin(j*3+t*4));
    const top=[0,h+.58,1.04],bottom=[0,h-.51,1.05];
    g.opacity=.18;
    for(const s of [-1,1]){
      const l=[s*.39,h-.16,1.08],r=[s*.39,h+.22,1.08];
      g.tri(l,r,top,'#ffaf21');g.tri(l,bottom,top,'#ffce51');
      g.opacity=.71;g.tri(r,top,[0,h+.49,1.04],'#fff496');
      g.tri(l,bottom,[0,h-.39,1.05],'#ffcf4b');g.opacity=.18;
    }
    g.opacity=.91;
    g.box(0,h,1.082,.077,.177,.056,'#fffaaf');g.pop();
  }
}
function stormSeal(g,e,k,quiet,effects){
  const r=e.r,alpha=1-k*k,rot=quiet?0:k*.44;
  g.push(e.x,.115,e.z,0,rot);
  g.opacity=.24*alpha;g.ring(0,0,0,r,r,'#843ede');
  g.opacity=alpha;
  g.ring(0,0,0,r,.164,'#8a3ffe');
  g.ring(0,.01,0,r-.031,.065,'#fbe5ff');
  g.ring(0,.014,0,r-.71,.054,'#e4afff');
  for(let i=0;i<12;i++){
    g.push(0,0,0,0,i*tau/12);
    const radius=r-.43;
    for(const s of [-1,1]){
      g.tri([0,.005,radius+.26],[.41*s,.01,radius],[0,.01,radius-.23],s>0?'#c06aff':'#f6ecff');
    }
    g.tri([0,.013,r*.43],[.42,.017,r*.59],[.042,.014,r*.8],'#912cfe');
    g.tri([0,.017,r*.54],[-.26,.015,r*.63],[.036,.016,r*.8],'#d992ff');
    g.pop();
  }
  g.pop();
  // Chỉ vẽ tia sét ở điểm trúng đòn của đúng bước mô phỏng này.
  if(k>.57)return;
  for(const f of effects){
    if(f.type!=='hit'||f.hostile||Math.abs(f.maxLife-f.life-(e.maxLife-e.life))>.007||
       Math.hypot(f.x-e.x,f.z-e.z)>r+.01)continue;
    g.push(f.x,.09,f.z,0,ISO);
    g.opacity=(1-k/.57)*(quiet?.48:1);
    g.ring(0,0,0,.68,.13,'#fde9ff',0,tau,16);
    const h=quiet?1.8:4.7,side=Math.sin(f.x*31+f.z)<0?-1:1;
    const path=[[0,.02],[.44*side,h*.45],[-.27*side,h*.39],[.34*side,h*.72],[0,h]];
    for(let j=1;j<path.length;j++){
      const [x,y]=path[j-1],[u,v]=path[j];
      for(const d of [.14,.047]){
        const col=d>.1?'#983eff':'#fff4ff';
        g.tri([x-d,y,0],[x+d,y,0],[u-d,v,0],col);
        g.tri([u-d,v,0],[x+d,y,0],[u+d,v,0],col);
      }
    }
    g.pop();
  }
}
function elemental(g,e,k,quiet){
  const frost=e.type==='ice',r=e.r,bloom=quiet?.86:Math.sin(k*Math.PI);
  const n=frost?12:10;
  g.ring(e.x,.136,e.z,r,.101,frost?'#abffff':'#ff910e');
  g.ring(e.x,.152,e.z,r*(quiet?.65:.26+.74*k),.132,frost?'#62dfff':'#ffdc65');
  for(let i=0;i<n;i++){
    const h=.2+(.81+(i%3)*.5)*bloom;
    g.push(e.x,.107,e.z,0,i*tau/n+(frost||quiet?0:k*.85));
    if(frost){
      g.tri([0,.02,r*.28],[-.103,.01,r*.82],[.103,.01,r*.82],'#93faff');
      g.push(0,0,r*(i%2?.64:.81),.21,0,.06);
      g.tube(0,h*.54,0,.285,0,h*1.14,'#55d5ff',5);
      g.tri([-.17,.12,.225],[.08,.06,.265],[0,h*1.14,0],'#edffff');
      g.pop();
    }else{
      const bottom=[0,0,.93],tip=[.79,h,r*.93];
      for(const side of [-1,1]){
        const outer=[side*.78,h*.33,r*.67],center=[0,h*.14,r*.59];
        g.tri(outer,center,tip,side<0?'#ff7425':'#ffad28');
        g.tri(outer,center,bottom,'#ff7420');
        g.tri(center,[.31*side,h*.145,r*.61],[.5,h*.7,r*.86],'#fff48a');
      }
    }
    g.pop();
  }
}
const fairShotColor={lamp:'#ffa61e',crystal:'#aa70ff',book:'#556cff',brush:'#8432b3',bamboo:'#39b17a',lute:'#f48d29',pinkbat:'#ef67aa',reflected:'#ff857c'};
function fairFlight(g,s,u,w,t,quiet){
  const kind=s.kind,r=s.r,spin=quiet?0:t*11;
  g.push(u,.94,w,0,s.yaw);
  if(kind==='disc'){
    g.push(0,0,0,.21,spin,0);
    g.ring(0,0,0,.394,.154,s.returning?'#ffdc83':'#2dfabe',0,4.88,13);
    g.ring(0,.021,0,.472,.043,'#fff6c1',0,4.96,13);g.pop();
  }else if(s.quill||kind==='bow'||kind==='crossbow'){
    const bolt=kind==='crossbow',col=bolt?'#ffe277':s.quill?'#fff5a1':'#f592b2';
    g.box(0,0,-.122,.065,.069,s.quill?.46:.84,bolt?'#46496a':'#935a30');
    g.tri([0,.016,.5],[-.142,.016,.039],[.142,.016,.039],col);
    g.tri([0,0,.5],[0,-.11,.039],[0,.117,.039],'#fff0b7');
    if(!s.quill)g.tri([0,.012,-.25],[-.142,.012,-.57],[.142,.012,-.57],col);
  }else{
    const col=fairShotColor[kind]||'#66ffed';
    if(kind==='lute')g.ring(0,0,0,.392,.074,col,0,tau,12);
    if(kind==='crystal'||kind==='book'){
      g.push(0,0,0,.63,spin,0);
      g.tube(0,.159,0,r,0,.326,col,4);g.tube(0,-.159,0,0,r,.326,'#dcefff',4);g.pop();
    }else{
      g.ball(0,0,0,r,r,r,col,6,4);
      g.ring(0,.016,0,r+.047,.038,'#fff4b2',0,tau,9);
    }
    if(!quiet)g.tri([-.17,.023,0],[.17,.023,0],[0,.06,-.93],col);
  }
  g.pop();
}
function fairPath(g,e,k,quiet){
  const r=e.r;
  g.push(e.x,.11,e.z,0,e.yaw);
  if(e.type==='parasol'){
    g.ring(0,.18,0,r,.095,'#ffad74',0,tau,26);
    for(let i=0;i<5;i++){
      const a=tau*i/5+(quiet?0:k*1.2);
      g.ring(0,.242,0,r*.93,.175,'#ffe5a4',a,a+.63,6);
    }
  }else{
    const ink=e.type==='inkPath',l=e.length;
    const col=ink?'#823ab8':e.kind==='whip'?'#bf63fd':'#51e4b6';
    const y=ink?0:.73,thick=ink?.16:.079;
    for(const sign of [-1,1])g.box(sign*r*.72,y,l*.5,thick,.041,l,col);
    if(ink)g.box(0,.011,l*.5,.42,.017,l,'#ab75e2');
    else g.tri([-.161,y,.09],[.161,y,.09],[0,y,l],'#fff9cc');
  }
  g.pop();
}
function scoutPaws(g,b,p){
  const path=SecretTrail.routes[b.map],goal=SecretTrail.depth(b)<11?path.gate:SecretTrail.next(b);
  g.push(p.x,.132,p.z,0,Math.atan2(goal.x-p.x,goal.z-p.z));
  for(let j=0;j<3;j++){
    const x=j%2?.187:-.187,z=1.26+j*.75;
    g.tube(x,0,z,.168,.158,.016,'#925625',8);
    for(let d=-1;d<=1;d++)g.tube(x+d*.127,.005,z+.18+(d?0:.056),.059,.059,.019,'#fff0a9',6);
  }
  g.pop();
}
const newSkillColors={
  venom:['#a456e3','#efd6ff'],echo:['#ffb438','#fff5ab'],veil:['#965ac4','#ffddff'],moon:['#ff8cbe','#fff0d7'],
  gale:['#73f5db','#c8fff5'],bloom:['#57ff9b','#ffeb9e'],meteor:['#ff7d65','#fff397'],
  mirror:['#8b9cff','#e2f5ff'],ripple:['#65d9fc','#ffedb4'],reprisal:['#ffb05d','#ffecc6']
};
function talentEffect(g,e,k,quiet,fanTone){
  const [color,light]=e.type==='gale'&&fanTone?fanTone:newSkillColors[e.type],r=e.r;
  if(e.type==='gale') {
    for(let i=0;i<(quiet?2:4);i++){
      const a=e.yaw+.25*i-.38;
      g.push(e.x,.18,e.z,0,a);
      g.tri([-.11,.02,.27],[.12,.08,r],[.73,.14,r*.46],i%2?color:light);
      g.pop();
    }
    return;
  }
  g.ring(e.x,.14,e.z,r,.075,color);
  g.ring(e.x,.21,e.z,r*(quiet?.66:.27+.71*k),.102,light);
  if(e.type==='ripple'||e.type==='reprisal')return;
  const n=quiet?4:9,lift=quiet?.5:Math.sin(Math.PI*k);
  for(let i=0;i<n;i++){
    g.push(e.x,.16,e.z,0,i*tau/n);
    if(e.type==='bloom'){
      const d=r*(.48+.11*(i%3));
      g.tri([0,.04,d-.25],[-.23,.42*lift,d],[.23,.42*lift,d],color);
      g.tri([0,.75*lift,d+.15],[-.23,.42*lift,d],[.23,.42*lift,d],light);
    }else if(e.type==='meteor'){
      const d=r*(.34+.15*(i%4));
      g.push(0,.1+lift*(.65+(i%3)*.43),d,.4,.62,.24);
      g.box(0,0,0,.28,.65,.23,color);
      g.box(0,.35,0,.14,.25,.13,light);
      g.pop();
    }else{
      const d=r*(.35+.25*k);
      g.tri([-.19,.19,d],[0,.85+.6*lift,d],[.19,.19,d],i%2?light:color);
    }
    g.pop();
  }
}
const bossCallouts={
  splitFire:'Né vệt lửa · đỡ lúc nện',dim:'Tránh đèn sắp tắt',litDash:'Dụ lao qua đèn sáng',
  forked:'Né vào giữa hai nhánh',furnace:'Lùi xa hoặc đỡ lúc nổ',cage:'Đứng giữa lồng băng',summon:'Sắp gọi lính · tránh vòng',
  dash:'N\u00e9 \u0111\u01b0\u1eddng lao',ring:'V\u00f2ng \u0111\u1ea1n',nova:'L\u00f9i kh\u1ecfi v\u00f2ng n\u1ed5',
  rain:'R\u1eddi v\u00f9ng \u0111\u00e1nh d\u1ea5u',blackout:'S\u1eafp t\u1eaft \u0111\u00e8n'
};
function bossCue(c,v,b,e,x,z){
  if(b.variant)return;
  const counter=b.counter>0,plan=e.plan;
  const text=b.reserved?'Đến gần để phản công':counter?'C\u01a1 h\u1ed9i ph\u1ea3n c\u00f4ng':plan?bossCallouts[plan.name]:
    e.swing>.26?'V\u1eeba ra \u0111\u00f2n':null;
  if(!text)return;
  let [u,w]=v.project(x,b.map===3?4.35:4.1,z);
  if(u<0||u>innerWidth||w< -28||w>innerHeight-34)return;
  c.save();
  c.font='800 12px system-ui';c.textAlign='center';c.textBaseline='middle';
  const width=Math.max(90,Math.ceil(c.measureText(text).width)+16);
  // If the title strip leaves no room above a boss, put the cue beside the
  // silhouette. Reserve the upper corners for HP and the navigation map.
  const center=u,side=width*.5+Math.max(37,innerHeight*.115);
  const overHead=w<116;
  w=Math.max(w,116);
  if(overHead){
    const left=center-side,right=center+side;
    const clearLeft=left-width*.5>innerWidth*.18,clearRight=right+width*.5<innerWidth*.80;
    u=clearRight&&(!clearLeft||center<innerWidth*.5)?right:clearLeft?left:
      center<innerWidth*.5?right:left;
  }
  u=clip(u,width/2+4,innerWidth-width/2-4);
  const left=Math.round(u-width/2),top=Math.round(w-13);
  c.fillStyle='#21172af5';c.fillRect(left,top,width,24);
  const tone=counter?'#84f6cf':plan?'#fff0ae':'#e5d5ff';
  c.strokeStyle=tone;c.lineWidth=1;c.strokeRect(left+.5,top+.5,width-1,23);
  c.fillStyle=tone;c.fillText(text,u,top+11);
  if(counter||plan)c.fillRect(left+2,top+20,(width-4)*clip(counter?b.counter/4.5:plan.remaining/plan.tell),2);
  c.restore();
}
// Ground graphics use the same center, radius, width and length as Battle.telegraph.
function dangerZone(g,e,k,boss,quiet){
  const r=e.r,lane=e.type==='lane',length=e.length;
  const color=k>.72?'#fff8c4':'#ffb66d',rim=boss?'#481724':'#642638';
  g.push(e.x,.083,e.z,0,e.yaw||0);
  g.opacity=(quiet?.53:.42+k*.26);
  if(lane)g.box(0,0,length/2,r*2,.012,length,e.variant==='litDash'?'#ff6341':'#ff2847');
  else g.ring(0,0,0,r,r,e.variant==='dim'?'#b249e9':'#ff2445',0,tau,boss?28:18);
  g.opacity=1;
  if(lane){
    for(const q of [-1,1]){
      g.box(q*(r-.065),.016,length/2,.16,.02,length,rim);
      g.box(q*(r-.043),.031,length/2,.075,.017,length,color);
    }
    for(const at of [.06,length-.06])g.box(0,.037,at,2*r,.018,.12,color);
    g.box(0,.062,length*k,2*r,.015,.095,'#fff891');
    if(boss&&!e.sweep)for(let j=1;j<=3;j++){
      const n=length*j/4,d=r*.55;
      for(const sign of [-1,1]){
        g.tri([sign*d,.043,n-.25],[0,.043,n+.28],[0,.043,n+.10],color);
        g.tri([sign*d,.043,n-.25],[0,.043,n+.10],[sign*d,.043,n-.42],color);
      }
    }
  }else{
    const n=boss?32:18;
    g.ring(0,.015,0,r,.15,rim,0,tau,n);
    g.ring(0,.03,0,r,.083,color,0,tau,n);
    const inRadius=Math.max(.07,r*(1-k));
    g.ring(0,.045,0,inRadius,.051,'#fff9b5',0,tau,n);
    if(boss)for(let i=0;i<4;i++){
      g.push(0,.052,0,0,Math.PI*.5*i);
      g.tri([-.127,0,r-.11],[0,0,r-.43],[.127,0,r-.11],color);g.pop();
    }
  }
  g.pop();
}
class Scene {
  static routeGuide={x:0,z:0};
  constructor(){
    this.canvas=document.querySelector('#stage');
    this.view=new Stage3D(this.canvas);
    this.labels=document.querySelector('#labels');
    this.ctx=this.labels.getContext('2d');
    this.reduced=s.reduced??matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.toggle('quiet',this.reduced);
    this.rest=motionPose({yaw:0},true);this.tapTime=-10;this.side=0;
    this.renderScale=1;this.resize();
  }
  resize(){
    const d=Math.min(devicePixelRatio,1.65,1650/Math.max(innerWidth,innerHeight));
    const fit=(cn,scale)=>{
      const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale));
      if(cn.width!==w)cn.width=w;
      if(cn.height!==h)cn.height=h;
    };
    fit(this.canvas,d*this.renderScale);
    fit(this.labels,d);
    this.ctx.setTransform(d,0,0,d,0,0);
  }
  setScale(scale){
    if(scale===this.renderScale)return;
    this.renderScale=scale;
    this.resize();
  }
  setup(i,lobby,p,explore=!lobby&&!!this.explore){
    if(p){this.snap=true;this.cx=this.ox=p.x;this.cz=this.oz=p.z}
    if(i===this.index&&lobby===this.lobby&&explore===this.explore)return;
    this.index=i;this.lobby=lobby;this.explore=explore;
    this.view.geo.closeup=lobby;
    const root=document.documentElement.style;
    root.setProperty('--sky',islands[i].sky);root.setProperty('--haze',islands[i].mist);
    const harbour=document.getElementById('harbour');
    if(harbour)harbour.hidden=!lobby;
    if(lobby){paintHarbour(i);bakeHarbour(this.view.geo,i)}
    else if(explore)buildRouteIsland(this.view.geo,i);
    else buildIsland(this.view.geo,i,lobby);
    this.view.bake();
  }
  follow(p,b=null){
    this.snap=Math.hypot(p.x-p.px,p.z-p.pz)>.44;
    this.ox=this.cx;this.oz=this.cz;
    const bounds=this.explore?WorldRoute.maps[this.index].bounds:null;
    const x=bounds?Math.max(bounds.atX+5,Math.min(bounds.toX-5,p.x)):p.x;
    const onSide=globalThis.SecretTrail?.enabled(b)&&SecretTrail.depth(b)>12&&Math.abs(p.x)<=7.05;
    const z=bounds&&!onSide?Math.max(bounds.atZ+5,Math.min(bounds.toZ-5,p.z)):p.z;
    if(this.snap){this.cx=this.ox=x;this.cz=this.oz=z;return}
    this.cx=lerp(this.cx,x,.125);this.cz=lerp(this.cz,z,.125);
  }
  render(b,kit,t,a){
    if(b&&(b.routeVersion===1)!==this.explore)this.setup(b.map,false,b.p,b.routeVersion===1);
    const v=this.view,g=v.geo,c=this.ctx,map=this.index,theme=islands[map],ratio=innerWidth/innerHeight;
    const portrait=ratio<.96;
    c.clearRect(0,0,innerWidth,innerHeight);
    const shadow=(x,y,z,r)=>{
      g.opacity=this.lobby?.24:.4;g.ring(x,y,z,r,r,'#142040',0,tau,this.renderScale<.9?12:20);g.opacity=1;
    };
    if(!b){
      const angle=.119;
      const dist=portrait?Math.max(6.45,3.84/ratio):ratio<1.89?4.98:4.66;
      v.camera(0,1.36,11,dist,angle,2.47,portrait?-.084:innerWidth<435?-.006:.048,portrait?.077:-.042,theme.mist);
      g.push(0,.35,11,0,-.18);
      Actors.hero(g,kit,t,0,restPose(this.rest,t,this.reduced,t-this.tapTime,this.side));
      drawCharm(g,s.charm,t,this.reduced);
      g.pop();
      if(kit.pet){
        g.push(-.79,.37,11.27,0,.33);Actors.pet(g,kit.pet,this.reduced?0:t,0,equippedVisual(kit,'pet'));g.pop();
      }
      if(map===3)skyLanterns(g,t,this.reduced);
      const count=g.count;shadow(0,.349,11,.73);
      shadow(-.18,.351,10.98,.216);shadow(.18,.351,11.04,.216);
      if(kit.pet)shadow(-.79,.35,11.27,.34);
      if(!this.reduced){
        for(let j=0;j<(this.renderScale<.9?9:17);j++){
          const x=((j*67.318+t*.32)%11)-5.5,y=5-(j*1.31+t*.55)%5,z=7+(j*27.81)%6;
          g.push(x,y,z,t*2+j,t*.73,j+Math.cos(t));
          g.tri([-.036,0,0],[.056,.036,.019],[.018,-.024,.017],j%3?theme.leaf:theme.gold);g.pop();
        }
      }
      v.end(count);return;
    }
    // Sample actor detail, cloth, shake and effect ages on the same timeline as the root.
    // Procedural detail (breath, ears) also runs during the first half-step
    // before movement starts. Only the age of an existing effect needs a backstep.
    const detail=t+a/60;
    if(this.snap)a=1;
    const back=Math.min(t,(1-a)/60);
    t=detail;
    const p=b.p,dist=portrait?Math.min(29,13.1/ratio):15.7;
    const player=animated(p,a,s.skin,this.reduced);
    const tintId=equippedVisual(p,'weapon');
    const tint=p.style?.fair?null:gearTone[tintId],petId=equippedVisual(p,'pet'),petTint=gearTone[petId];
    const impact=player.motion?player.motion.hurt*.18:p.hit;
    const shake=this.reduced?0:Math.sin(115*t)*impact*.48;
    v.camera(lerp(this.ox,this.cx,a)+shake,.6,lerp(this.oz,this.cz,a),dist,.727,2.08,0,portrait?.06:-.025,theme.mist,true);
    const pos=e=>[lerp(e.px,e.x,a),lerp(e.pz,e.z,a)];
    const angle=e=>e.pyaw+Math.atan2(Math.sin(e.yaw-e.pyaw),Math.cos(e.yaw-e.pyaw))*a;
    const visible=[];
    for(const e of b.enemies){
      const [x,z]=pos(e),[u,w]=v.project(x,1,z);
      const margin=e.type==='boss'?Math.max(175,innerHeight*.55):Math.max(70,innerHeight*.19);
      if(u< -margin||u>innerWidth+margin||w< -margin||w>innerHeight+margin)continue;
      visible.push(e);
      g.push(x,.044,z,0,motionFacing(e,a,this.reduced),0,e.elite&&e.type!=='boss'?1.19:1);
      g.flash=this.reduced?0:e.hit*1.95;
      g.simple=e.type!=='boss'&&!e.elite&&(this.lite||this.renderScale<.76||b.enemies.length>=9||innerHeight<335);
      Actors.foe(g,animated(e,a,undefined,this.reduced),t,e.speed,map);g.pop();
      g.simple=false;
      g.flash=0;
    }
    const [x,z]=pos(p);
    g.push(x,.055,z,0,motionFacing(p,a,this.reduced));
    g.flash=this.reduced?0:impact*1.5;
    Actors.hero(g,player,t,p.speed);
    drawCharm(g,s.charm,t,this.reduced);
    g.flash=0;g.pop();
    if(b.pet){
      const h=b.pet,[u,w]=pos(h);
      g.push(u,.08,w,0,angle(h));Actors.pet(g,h.type,this.reduced?0:t,.5,petId||h.type);g.pop();
      if(h.cd<.5)g.ring(u,.088,w,.56+.14*h.cd,.055,'#ffdd65',0,tau,14);
    }
    for(const s of b.shots){
      const [u,w]=pos(s),r=Math.max(.2,s.r);
      if(s.friendly&&(s.kind||s.quill)){fairFlight(g,s,u,w,t,this.reduced);continue}
      if(s.friendly&&s.pierce){
        g.push(u,.97,w,0,s.yaw);
        if(p.style?.family==='bow'&&!p.style.fair){
          g.tri([0,0,.36],[-.207,0,-.15],[.207,0,-.15],tint?.[0]||'#faffc5');
          g.tri([0,0,.36],[0,.156,-.15],[0,-.156,-.15],'#fffdee');
          g.box(0,0,-.48,.056,.056,1.04,tint?.[1]||'#78d8ff');
          g.tri([0,0,-.62],[.142,0,-1.04],[-.141,0,-1.04],tint?.[0]||'#99fff1');
          g.pop();continue;
        }
        g.ball(0,0,0,r,r,r,tint?.[1]||'#cc7cff',7,4);
        g.tube(0,0,0,r+.043,r+.043,.058,'#fffaae',7);
        g.tri([-.135,.03,0],[.135,.03,0],[0,.03,-1.31],tint?.[0]||'#d892ff');
        g.tri([0,.136,0],[0,-.136,0],[0,0,-1.04],'#ffeaff');g.pop();
      }else{
        g.ball(u,.97,w,r,r,r,s.friendly?(petTint?.[0]||'#53fff9'):'#ff3439',6,4);
        g.tube(u,.97,w,r+.07,r+.07,.09,'#fff883');
      }
    }
    if(b.routeVersion===1&&(WorldRoute.nearZone(map,p.x,p.z)!==b.routeZone||SecretTrail.enabled(b))){
      // A small grounded direction arrow complements the compass without particles.
      globalThis.SecretTrail?.render(b,g,v,c,this.reduced);
      const side=globalThis.SecretTrail?.seen(b)&&SecretTrail.depth(b)>=17;
      const q=side?(b.secretTrail?.claimed?SecretTrail.routes[map].gate:SecretTrail.next(b)):WorldRoute.guide(map,p,b.routeZone,Scene.routeGuide,false);
      const yaw=Math.atan2(q.x-p.x,q.z-p.z);
      g.push(p.x,.079,p.z,0,yaw);
      g.tri([-.34,0,1.61],[0,0,2.32],[.34,0,1.61],theme.gold);
      g.tri([-.16,0,1.24],[-.16,0,1.65],[.16,0,1.65],theme.gold);
      g.tri([-.16,0,1.24],[.16,0,1.65],[.16,0,1.24],theme.gold);
      g.pop();
      if(Math.hypot(p.x-q.x,p.z-q.z)<18)g.ring(q.x,.064,q.z,1.07,.069,theme.gold,0,tau,20);
    }
    if(p.petId==='fairPup'&&p.scout>0&&!b.secretTrail?.claimed&&b.routeVersion===1)scoutPaws(g,b,p);
    if(b.decoy?.until>b.ticks){
      const d=b.decoy;
      g.opacity=.57;g.push(d.x,.236,d.z,0,p.yaw,0,1.13);
      g.ball(0,.54,0,.47,.408,.42,'#c897ff',8,5);
      for(const sign of [-1,1]){
        g.tube(.24*sign,.878,0,.169,0,.42,'#c897ff',5);
        g.ball(.184*sign,.578,.368,.059,.079,.043,'#ffef94',6,4);
      }
      g.tube(0,.173,0,.164,.32,.54,'#865cca',7);g.pop();g.opacity=1;
    }
    for(const f of b.fields||[]){
      if(f.star){
        g.push(f.x,1.28,f.z,.36,this.reduced?0:t*3.1,.27);
        g.tube(0,.118,0,.19,0,.316,'#fff277',5);g.tube(0,-.118,0,0,.19,.316,'#ffae4e',5);
        g.ring(0,0,0,.297,.04,'#fffadc',0,tau,12);g.pop();
      }else if(!f.single&&!f.follow&&!f.target&&!f.ink&&f.r>0)
        g.ring(f.x,.052,f.z,f.r,f.chillZone?.081:.033,f.chillZone?'#94eaff':'#62cdbc',0,tau,24);
    }
    if(b.variant&&b.wave!==10)for(const q of b.objectives){
      const tint=q.done?'#5cf8c8':'#ffdd69';
      g.ring(q.x,.07,q.z,3.3,.062,tint,0,tau,28);
      if(q.hold)g.ring(q.x,.083,q.z,1.34,.14,tint,0,tau*q.hold/36,24);
      if(b.variant==='kiln'){
        g.tube(q.x,.26,q.z,.91,.74,.52,'#683c35',8);
        if(!q.done){
          g.tube(q.x,.83,q.z,.61,.49,.8,'#ee7727',8);
          for(let i=0;i<3;i++)g.tube(q.x,.62+i*.33,q.z,.69,.69,.105,'#382f3d',8);
          g.tube(q.x,1.6,q.z,.49,.33,.54,'#544251',8);
          g.tube(q.x,1.89,q.z,.38,.38,.09,'#ffea83',8);
        }
      }else paperLamp(g,q.x,1.5,q.z,1.15,q.done);
    }
    for(const f of b.hotLines||[]){
      g.push(f.x,.065,f.z,0,f.yaw);
      g.box(0,0,f.length/2,f.r*2,.035,f.length,'#962823');
      for(const side of [-1,1])g.box(side*(f.r-.045),.04,f.length/2,.09,.06,f.length,'#ffbb41');
      for(let j=0;j<9;j++){
        const h=this.reduced?.22:.29+.16*Math.cos(j*5+t*11);
        g.tube(j%2?.36:-.36,h*.5,(j+.5)*f.length/9,.2,0,h,'#ff8526',5);
      }g.pop();
    }
    if(map===3&&(!b.variant||b.wave===10))festivalLights(g,b,t,this.reduced);
    const count=g.count;
    for(const e of visible){
      const [u,w]=pos(e),boss=e.type==='boss';
      const r=boss?1.53:e.type==='brute'?.91:.63;
      shadow(u,.045,w,r);
      if(e.elite)g.ring(u,.09,w,r+.04,.08,'#ffc34a');
      if(e.slow>0)g.ring(u,.11,w,r,.07,'#bafcff');
      if(e.markTime>0)markGlyph(c,v,e,u,w,boss);
      if(!boss){
        const [xx,yy]=v.project(u,(e.type==='slime'?1.39:e.type==='brute'?2.72:2.36)*(e.elite?1.19:1),w);
        const len=e.elite?45:31;
        c.fillStyle='#231426dc';c.fillRect(xx-len/2-1,yy-1,len+2,6);
        c.fillStyle=e.wind>0?'#ffdf57':e.elite?'#ff952d':'#fd464e';c.fillRect(xx-len/2,yy,len*clip(e.hp/e.maxHp),4);
      }
    }
    shadow(x,.055,z,.76);
    g.ring(x,.061,z,.93,.15,'#0e6e71',0,tau,20);
    g.ring(x,.063,z,.89,.075,'#91ffed',0,tau,20);
    if(!this.reduced)dashTrail(g,p,b.time-back);
    if(p.guarding)amberGuard(g,x,z,t,this.reduced);
    else if(p.invuln>0){
      g.opacity=.18;g.ball(x,1,z,1.19,1.3,1.19,'#4bffff',10,7);
      g.opacity=.95;g.ring(x,.22,z,1.11,.1,'#68ffff');
    }
    if(p.ward>0&&p.wardTime>0){
      g.ring(x,.095,z,1.06,.055,'#8ea5ff');
      g.ring(x,.92,z,.94,.031,'#d2eaff');
    }
    // Tô vùng báo đòn sau các kỹ năng để vành nguy hiểm luôn đọc được.
    const warnings=[];
    const lean=this.renderScale<.9;
    const boss=visible.find(e=>e.type==='boss');
    let sparks=this.reduced?10:lean?52:84;
    let hitMarks=this.reduced?3:lean?6:9;
    for(const e of b.effects){
      const k=clip(1-(e.life+back)/e.maxLife),r=e.r||1;
      g.opacity=1;
      if(e.type==='warn'||e.type==='lane'){warnings.push(e);continue}
      g.opacity=clip(1-k*k);
      if(e.pair){if(!this.reduced)duetBurst(g,e,k);continue}
      if(e.type==='thread'||e.type==='inkPath'||e.type==='parasol'){
        if(e.type==='inkPath')g.opacity=.67;
        fairPath(g,e,k,this.reduced);
      }else if(e.type==='slash'){
        if(p.weapon==='hammer')hammerFall(g,e,k,this.reduced,tint);
        else moonSwipe(g,e,k,this.reduced,tint);
      }else if(e.type==='hit'||e.type==='death'||e.type==='heal'){
        const col=e.type==='heal'?'#55ff9a':e.hostile?'#ff665f':'#ffda5f';
        if(e.type==='hit'&&k<.61&&hitMarks>0&&(e.hostile||!this.reduced)){
          hitMarks--;
          g.opacity=(e.hostile?.95:.74)*(1-k/.78);
          const d=e.r*(this.reduced?1:.56+.66*k);
          g.ring(e.x,.161,e.z,d,e.hostile?.113:.067,col,0,tau,14);
          if(e.hostile)g.ring(e.x,.18,e.z,d*.78,.056,'#fff1ca',0,tau,14);
          g.opacity=clip(1-k*k);
        }
        for(let j=0;j<(this.reduced?2:lean?4:6)&&sparks>0;j++,sparks--){
          const a=j*2.4,spread=this.reduced?.36:k,lift=this.reduced?0:k*(j%4);
          g.push(e.x+Math.sin(a)*spread,1+lift,e.z+Math.cos(a)*spread,this.reduced?.15:t+j,0,j);
          g.box(0,0,0,.074,.24,.084,col);g.pop();
        }
        if(e.amount){
          const [u,w]=v.project(e.x,2.1+(this.reduced?.55:k*1.82),e.z);
          const amount=e.type==='heal'?'+'+e.amount:e.hostile?'-'+e.amount:e.crit?e.amount+'!':e.amount;
          c.font='900 '+(e.hostile||e.crit?20:16)+'px Arial';c.textAlign='center';c.lineWidth=3;
          c.strokeStyle='#2a1628';c.fillStyle=e.type==='heal'?'#7ffbc0':e.hostile?'#ff9b90':e.crit?'#ffcb47':'#fff5b0';
          c.strokeText(amount,u,w);c.fillText(amount,u,w);
        }
      }else if(e.type==='dash'){
        g.push(e.x,.63,e.z,0,e.yaw);
        for(const d of [-1,1])g.box(.41*d,0,0,.06,.08,2.9,'#92fff5');g.pop();
      }else{
        if(e.type==='storm')stormSeal(g,e,k,this.reduced,b.effects);
        else if(e.type==='fire'||e.type==='ice')elemental(g,e,k,this.reduced);
        else if(newSkillColors[e.type])talentEffect(g,e,k,this.reduced,p.style?.family==='fan'?tint:null);
        else if(e.type==='block'){
          g.ring(e.x,.22,e.z,r*(.67+.33*k),.19,'#ffb321');
          g.ring(e.x,.43,e.z,r*(.71+.29*k),.048,'#fff5ac');
        }else g.ring(e.x,.21,e.z,r*(.32+.68*k),.22,'#ff4835');
      }
    }
    if(!this.reduced){
      g.opacity=.7;
      for(let j=0;j<(this.lite?9:lean?18:28);j++){
        const u=x+((j*8.92+t*.63)%36)-18,w=z+((j*41.9+t*.35)%32)-16;
        const h=(t*.92+j*38.707)%5.5;
        g.push(u,map===1?h:5.5-h,w,t+j,j*.97,t*.7);
        g.tri([-.054,0,0],[.068,.02,.04],[.012,-.033,-.029],j%3?theme.leaf:theme.gold);g.pop();
      }
    }
    for(const e of warnings){
      const k=clip(1-e.life/e.maxLife);
      dangerZone(g,e,k,e.sweep||e.owner===boss?.id&&!!boss,this.reduced);
      if(e.sweep)outlineSweep(c,v,e,k);
    }
    if(b.dark)lightTrail(c,v,b);
    if(boss){const [u,w]=pos(boss);bossCue(c,v,b,boss,u,w)}
    g.opacity=1;v.end(count);
  }
}
function drawCharm(g,id,t,quiet){
  if(!id)return;
  const tint=id==='kiln'?'#ff9c42':'#5cf3ee';
  for(const side of [-1,1]){
    const y=1.1+(quiet?0:Math.sin(t*2+side)*.095);
    g.push(side*.78,y,-.48,0,quiet?0:t);
    if(id==='kiln'){
      g.tube(0,.078,0,.125,0,.19,tint,5);g.tube(0,-.07,0,0,.125,.16,'#ffe093',5);
    }else{
      g.ball(0,0,0,.1,.14,.1,tint,6,4);g.tube(0,-.16,0,.025,.025,.12,'#f9c450',5);
    }g.pop();
  }
}
