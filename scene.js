'use strict';
const lerp=(a,b,f)=>a+(b-a)*f, clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),tau=2*Math.PI;
const ISO=-Math.PI/6,GROUND_PITCH=.727;
// A thin jade sight lies below hostile marks. Use the same ground space and
// nominal widths as Battle.cast, even for a reverse cut or a rotated cross.
function paintSkillSight(g,b,t,x,z){
  const {art:a,aim}=t,r=a.r,k=a.aim,alpha=g.opacity;
  // At 120 Hz, reuse the simulated target set until either input or the tick changes.
  if(k==='target'&&(t.tick!==b.ticks||t.lastAim!==aim)){
    t.plan=b.skillPlan(a,aim);t.tick=b.ticks;t.lastAim=aim;
  }
  const plan=t.plan;
  const edge=plan&&!plan.first?'#ffd978':'#86fff8',light='#fff8bf',ink='#063f64';
  g.push(x,.083,z,0,aim.yaw);
  const ray=(angle,d,w=.105,offset=0)=>{
    g.push(0,0,0,0,angle);
    g.box(offset,0,d*.5,w+.115,.012,d,ink);
    g.box(offset,.014,d*.5,w,.014,d,edge);
    g.pop();
  };
  const ring=(cx,cz,r,from=0,to=tau)=>{
    g.ring(cx,.016,cz,r,.217,ink,from,to,32);
    g.ring(cx,.03,cz,r-.041,.114,edge,from,to,32);
  };
  g.opacity=1;
  let tip=r;
  if(k==='line'||k==='cross'){
    const end=Math.sqrt(r*r-1),arc=Math.asin(1/r);
    for(let j=0;j<(k==='cross'?4:1);j++){
      const yaw=j*Math.PI/2;
      ray(yaw,end,.096,-1);ray(yaw,end,.096,1);
      ring(0,0,r,yaw-arc,yaw+arc);
    }
  }else if(k==='ground'){
    tip=a.key==='mine'?b.bombReach({x,z},aim,r):r*aim.power;
    ring(0,tip,3);ring(0,tip,.36);
    if(tip>.01){g.opacity=.62;ray(0,tip,.05);g.opacity=1;}
  }else if(k==='dash'){
    tip=2;ring(0,0,r);ray(0,tip,.13);ring(0,tip,.56);
  }else{
    const half=plan?plan.half:k==='fan'?Math.PI/4:Math.PI/2;
    ring(0,0,r,-half,half);ray(-half,r);ray(half,r);
  }
  if(k!=='ground'){
    const d=Math.min(tip-.15,2.6);
    g.tri([-.46,.055,d-.61],[0,.055,d+.35],[.46,.055,d-.61],ink);
    g.tri([-.32,.07,d-.52],[0,.07,d+.2],[.32,.07,d-.52],light);
  }
  g.pop();
  if(plan?.first){
    const n=a.key==='twin'?2:a.key==='beacon'||a.key==='bladefall'?3:1;
    for(let j=0;j<Math.min(n,plan.pool.length);j++){
      const e=n===1?plan.first:plan.pool[j];
      const radius=e.type==='boss'?1.67:.82;
      g.ring(e.x,.14,e.z,radius+.05,.24,ink,0,tau,20);
      g.ring(e.x,.152,e.z,radius,.14,light,0,tau,20);
      if(a.key==='bladefall')g.ring(e.x,.094,e.z,2,.065,edge,0,tau,24);
    }
  }
  g.opacity=alpha;
}
// Hiệu ứng dùng tọa độ thế giới, cùng bán kính và tâm với phép tính sát thương.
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
function fairFlight(g,s,u,w,t,quiet,yaw,height=.94,kind=s.kind){
  const r=s.r,spin=quiet?0:t*11;
  g.push(u,height,w,0,yaw);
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
    const l=e.length;
    for(const sign of [-1,1])g.box(sign*r*.72,0,l*.5,.16,.041,l,'#823ab8');
    g.box(0,.011,l*.5,.42,.017,l,'#ab75e2');
    if(!quiet){
      for(let j=0;j<5;j++){
        const s=(k*1.6+j*.2)%1;
        g.opacity=.76*Math.sin(Math.PI*s)*(1-k*k);
        g.ring(.23*Math.sin(s*8+j),.068,l*s,.105+.11*s,.078,'#fcd5ff',0,tau,7);
      }
    }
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
  const skill=e.skill||e.type;
  const [color,light]=(e.type==='gale'&&fanTone?fanTone:null)||newSkillColors[skill]||newSkillColors[e.type]||['#7be4dc','#fff0b5'];
  const r=e.r;
  const u=quiet?.5:k,spin=quiet?0:k*tau,pulse=Math.sin(Math.PI*k),n=quiet?3:6;
  if(skill==='moon'||skill==='crescent'){
    for(let i=0;i<(quiet?1:2);i++){
      const a=(e.yaw||0)+(skill==='crescent'?Math.PI:0)+spin*.075+i*Math.PI*.62;
      g.push(e.x,.25+.1*pulse,e.z,0,a);
      const radius=r*(.39+.22*k);
      g.ring(0,0,0,radius,.075,light,-1.18,1.18,20);
      g.ring(0,.018,0,radius*.94,.13,color,-1.06,1.05,18);g.pop();
    }
    return;
  }
  if(skill==='veil'){
    g.push(e.x,.86,e.z,Math.PI/2,e.yaw+spin*.05);
    g.ring(0,0,0,.73+.26*pulse,.046,color,-1.44,1.44,20);
    g.ring(0,0,0,.53+.23*pulse,.037,light,1.72,4.52,20);g.pop();
    for(let i=0;i<(quiet?2:5);i++){
      const a=spin*.12+i*tau/(quiet?2:5),d=.42+.2*pulse;
      g.push(e.x+Math.sin(a)*d,.34+.42*((i%3)/2)+.13*Math.sin(a*2),e.z+Math.cos(a)*d,0,a);
      g.tri([-.12,0,0],[0,.27+.14*pulse,.07],[.12,0,0],i%2?light:color);g.pop();
    }
    return;
  }
  if(skill==='lotus'){
    const flowers=quiet?3:6;
    for(let i=0;i<flowers;i++){
      const a=spin*.1+i*tau/flowers,d=r*(.3+.31*k),h=.28+.38*pulse;
      g.push(e.x+Math.sin(a)*d,.14,e.z+Math.cos(a)*d,0,a);
      for(let petal=0;petal<4;petal++){
        g.push(0,.03,0,0,petal*Math.PI/2+spin*.12);g.tri([-.05,0,0],[0,h,.04],[.05,0,0],petal%2?light:color);g.pop();
      }
      g.ball(0,.09,0,.08,.07,.08,light,5,3);g.pop();
    }
    return;
  }
  if(e.type==='gale') {
    for(let i=0;i<(quiet?2:4);i++){
      const a=e.yaw+.25*i-.38+(i%2?-.52:.52)*u,d=r*(.18+.52*k);
      g.push(e.x+Math.sin(a)*d,.18+.11*pulse,e.z+Math.cos(a)*d,0,a);
      g.tri([-.11,.02,.27],[.12,.08,r*(.45+.45*k)],[.73,.14,r*(.24+.22*k)],i%2?color:light);
      g.pop();
    }
    g.ring(e.x,.14,e.z,r*(.24+.65*k),.055,light,spin*.25,spin*.25+4.8,18);
    return;
  }
  if(e.type==='venom'){
    g.ring(e.x,.13,e.z,r*(.23+.62*k),.082,color,spin*.35,spin*.35+5.2,20);
    for(let i=0;i<n;i++){
      const a=spin*.72+i*tau/n,d=r*(.2+.48*k),y=.29+.24*Math.sin(spin+i*1.7);
      g.push(e.x+Math.sin(a)*d,y,e.z+Math.cos(a)*d,0,a);
      g.ball(0,0,0,.12,.21,.105,i%2?light:color,6,4);
      g.tri([-.07,.04,.04],[0,.25+.18*pulse,.07],[.07,.04,.04],light);g.pop();
    }
    return;
  }
  if(e.type==='echo'||e.type==='ripple'){
    for(let i=0;i<(quiet?2:4);i++){
      const f=(k+i*.22)%1,rad=r*(.17+.79*f);
      g.ring(e.x,.13+i*.012,e.z,rad,.052*(1-f*.48),i%2?color:light,spin*.1,spin*.1+5.7,24);
    }
    if(e.type==='ripple')return;
  }
  g.ring(e.x,.14,e.z,r*(.24+.67*k),.061,color,spin*.11,spin*.11+5.3,22);
  g.ring(e.x,.21,e.z,r*(quiet?.67:.18+.74*k),.079,light,-spin*.16,-spin*.16+4.6,20);
  if(e.type==='veil'){
    g.push(e.x,.96,e.z,Math.PI/2,e.yaw+spin*.09);
    g.ring(0,0,0,.72+.32*pulse,.058,color,-1.31,1.31,18);
    g.ring(0,0,0,.51+.27*pulse,.035,light,1.72,4.52,18);g.pop();
    for(let i=0;i<(quiet?2:4);i++){
      const a=spin*.12+i*tau/(quiet?2:4),d=.53+.18*pulse;
      g.push(e.x+Math.sin(a)*d,.62+.22*Math.sin(a*2),e.z+Math.cos(a)*d,0,a);
      g.tri([-.09,0,0],[0,.32+.12*pulse,.06],[.09,0,0],light);g.pop();
    }
    return;
  }
  if(e.type==='mirror'){
    for(let i=0;i<n;i++){
      const a=spin*.23+i*tau/n,d=r*(.35+.19*Math.sin(k*Math.PI));
      g.push(e.x+Math.sin(a)*d,.48+.22*Math.sin(a*2),e.z+Math.cos(a)*d,0,a);
      g.tube(0,.13,0,.105,.035,.38,i%2?light:color,5);
      g.tri([0,.35,0],[-.12,.04,.03],[.11,.04,.03],light);g.pop();
    }
    return;
  }
  if(e.type==='moon'||e.type==='reprisal'){
    const count=e.type==='moon'?1:2;
    for(let i=0;i<count;i++){
      const a=e.yaw+(i?Math.PI*.5:-Math.PI*.28)+spin*(i?-1:1)*.13;
      g.push(e.x,.31+.1*pulse,e.z,0,a);
      g.ring(0,0,0,r*(.6+.22*pulse),.09,light,-1.28,1.28,18);
      g.ring(0,.012,0,r*(.58+.21*pulse),.14,color,-1.08,1.04,16);g.pop();
    }
    return;
  }
  const count=quiet?3:6,lift=quiet?.5:pulse;
  for(let i=0;i<count;i++){
    const angle=spin*.12+i*tau/count,rad=r*(.3+.22*k);
    g.push(e.x+Math.sin(angle)*rad,.16,e.z+Math.cos(angle)*rad,0,angle);
    if(e.type==='bloom'){
      const d=r*(.48+.11*(i%3));
      const spread=.2+.09*lift,open=.18+.48*lift;
      g.tri([0,.04,d-.25],[-spread,open,d],[0,.24,d+.13],color);
      g.tri([0,.24,d+.13],[spread,open,d],[0,.04,d-.25],light);
    }else if(e.type==='meteor'){
      const d=r*(.34+.15*(i%4));
      const fall=quiet?.42:1-k;
      g.push(0,.08+fall*(.65+(i%3)*.34),d,.4,.62,.24);
      g.box(0,0,0,.25,.58,.2,color);
      g.box(0,.31,0,.12,.22,.12,light);
      g.ring(0,-.34,0,.18+.13*k,.023,light,0,tau,8);
      g.pop();
    }else{
      const d=r*(.35+.25*k);
      g.tri([-.19,.19,d],[0,.85+.6*lift,d],[.19,.19,d],i%2?light:color);
    }
    g.pop();
  }
}
const bossCallouts={
  splitFire:'Né vệt lửa · lướt lúc nện',dim:'Tránh đèn sắp tắt',litDash:'Dụ lao qua đèn sáng',
  forked:'Né vào giữa hai nhánh',furnace:'Lùi xa hoặc lướt lúc nổ',cage:'Đứng giữa lồng băng',summon:'Sắp gọi lính · tránh vòng',
  dash:'N\u00e9 \u0111\u01b0\u1eddng lao',ring:'V\u00f2ng \u0111\u1ea1n',nova:'L\u00f9i kh\u1ecfi v\u00f2ng n\u1ed5',
  rain:'R\u1eddi v\u00f9ng \u0111\u00e1nh d\u1ea5u',blackout:'S\u1eafp t\u1eaft \u0111\u00e8n'
};
function bossCue(c,v,b,e,x,z){
  if(b.variant)return;
  const counter=b.counter>0,plan=e.plan;
  // A restored blackout can retain the previous wind pose for one frame.
  if(b.dark&&plan?.name==='blackout')return;
  const text=b.reserved?'Đến gần để phản công':counter?'C\u01a1 h\u1ed9i ph\u1ea3n c\u00f4ng':plan?bossCallouts[plan.name]:
    e.swing>.26?'V\u1eeba ra \u0111\u00f2n':null;
  if(!text)return;
  let [u,w]=v.project(x,b.map===3?4.35:4.1,z);
  if(u<0||u>innerWidth||w< -28||w>innerHeight-34)return;
  c.save();
  c.font='700 12px system-ui';c.textAlign='center';c.textBaseline='middle';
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
  const [px,py]=v.project(b.p.x,1.05,b.p.z);
  // Move a cue that would cover the player's torso off the line of attack.
  // Keep its height and countdown independent of the warning geometry.
  if(Math.abs(px-u)<width*.5+19&&Math.abs(w-py)<34){
    const right=Math.min(innerWidth-width*.5-5,px+width*.5+29);
    const left=Math.max(width*.5+5,px-width*.5-29);
    const avoidLamp=b.dark&&left-width*.5<112;
    u=avoidLamp||Math.abs(left-center)<Math.abs(right-center)?right:left;
    if(u+width*.5>innerWidth*.8&&w<innerHeight*.42&&!avoidLamp)u=left;
  }
  // The radar lives immediately below Pause. Do not slide the final word behind it.
  const radarLeft=innerWidth-Math.max(84,Math.min(innerWidth*.155,139))-Math.max(16,innerWidth*.026);
  if(w<Math.max(134,innerHeight*.45)&&u+width*.5>radarLeft){
    const other=center-side;
    if(!b.dark&&other>width*.5+4)u=other;
    else u=Math.max(width*.5+4,radarLeft-width*.5);
  }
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
  // On short landscapes the far side projects to less than one CSS pixel.
  // Widen the two-tone stroke inwards and keep the collision boundary fixed.
  const weight=boss?clip(1+(370-(globalThis.innerHeight||370))*.008,1,1.92):1;
  const color=k>.72?'#fff8c4':weight>1?'#ffde99':'#ffb66d',rim=boss?'#481724':'#642638';
  g.push(e.x,.083,e.z,0,e.yaw||0);
  g.opacity=(quiet?.53:.42+k*.26);
  if(lane)g.box(0,0,length/2,r*2,.012,length,e.variant==='litDash'?'#ff6341':'#ff2847');
  else g.ring(0,0,0,r,r,e.variant==='dim'?'#b249e9':'#ff2445',0,tau,boss?28:18);
  g.opacity=1;
  if(lane){
    for(const q of [-1,1]){
      g.box(q*(r-(weight===1 ? .065 : .08*weight)),.016,length/2,.16*weight,.02,length,rim);
      g.box(q*(r-.043*weight),.031,length/2,.075*weight,.017,length,color);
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
    g.ring(0,.015,0,r,Math.min(r,.15*weight),rim,0,tau,n);
    g.ring(0,.03,0,r,Math.min(r,.083*weight),color,0,tau,n);
    const inRadius=Math.max(.07,r*(1-k));
    g.ring(0,.045,0,inRadius,Math.min(inRadius,.051*weight),'#fff9b5',0,tau,n);
    if(boss)for(let i=0;i<4;i++){
      g.push(0,.052,0,0,Math.PI*.5*i);
      const w=.127*weight;
      g.tri([-w,0,r-.11],[0,0,r-.235-.195*weight],[w,0,r-.11],color);g.pop();
    }
  }
  g.pop();
}
// First try the natural anchor, then the nearest free slot. Reuse one buffer
// for a frame: the hero, compact health bars, status sigils and damage text.
const tagOffsets=[0,0,0,-1,1,0,-1,0,1,-1,-1,-1,0,-2,2,0,-2,0,1,-2,-1,-2,2,-1,-2,-1,0,-3,1,-3,-1,-3,2,-2,-2,-2,0,-4];
function placeTag(t,n,cx,cy,hw,hh,side){
  if(n+4>t.length)return false;
  for(let i=0;i<tagOffsets.length;i+=2){
    const x=cx+tagOffsets[i]*side*(hw+5),y=cy+tagOffsets[i+1]*(hh*2+1);
    if(y-hh<1||x-hw<0||x+hw>innerWidth)continue;
    let ok=true;
    for(let j=0;j<n;j+=4){
      if(Math.abs(x-t[j])<hw+t[j+2]&&Math.abs(y-t[j+1])<hh+t[j+3]){ok=false;break}
    }
    if(ok){t[n]=x;t[n+1]=y;t[n+2]=hw;t[n+3]=hh;return true}
  }
  return false;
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
    this.rest=motionPose({yaw:0},true);this.tapTime=-10;this.side=0;this.previewYaw=-.18;
    this.renderScale=1;this.resize();
  }
  resize(){
    const d=Math.min(devicePixelRatio,1.65,1650/Math.max(innerWidth,innerHeight));
    const fit=(cn,scale)=>{
      const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale));
      if(cn.width!==w)cn.width=w;
      if(cn.height!==h)cn.height=h;
    };
    // Preserve fur and eye highlights on low-DPI desktop displays at lobby scale.
    const close=this.lobby&&!this.lite?Math.min(1.6,1500/innerWidth):0;
    const small=this.explore&&!this.lite?Math.min(1.45,710/innerWidth):0;
    fit(this.canvas,Math.max(close,Math.max(small,d)*this.renderScale));
    fit(this.labels,d);
    this.ctx.setTransform(d,0,0,d,0,0);
  }
  setScale(scale){
    if(scale===this.renderScale)return;
    this.renderScale=scale;
    this.resize();
  }
  setup(i,lobby,p,explore=!lobby&&!!this.explore,sample=false){
    if(p){this.snap=true;this.cx=this.ox=p.x;this.cz=this.oz=p.z}
    if(i===this.index&&lobby===this.lobby&&explore===this.explore&&sample===this.sample)return;
    this.sample=sample;
    this.index=i;this.lobby=lobby;this.explore=explore;
    this.resize();
    this.view.geo.closeup=lobby;
    if(lobby||explore)this.view.prepareFloor(i);
    this.view.geo.painted=!!explore&&this.view.floorMap===i;
    this.view.geo.clad=!!explore&&!!this.view.bridgeReady;
    this.view.landscape=!lobby&&explore&&!sample;
    this.canvas.classList.toggle('litTerrain',!!this.view.landscape);
    this.view.geo.contacts=this.view.landscape?(this.contacts||=new Float32Array(6)):null;
    const root=document.documentElement.style;
    root.setProperty('--sky',islands[i].sky);root.setProperty('--haze',islands[i].mist);
    const harbour=document.getElementById('harbour');
    if(harbour)harbour.hidden=!lobby;
    if(lobby){paintHarbour(i);bakeHarbour(this.view.geo,i)}
    else if(sample)artShow.floor(this.view.geo);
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
    // A player may press Play before the selected sheet has decoded. Swap the
    // static mesh once when ready, without changing the camera or the battle.
    if(b&&this.explore&&!this.sample&&((!g.painted&&v.floorMap===map)||(!g.clad&&v.bridgeReady))){
      g.painted=v.floorMap===map;g.clad=!!v.bridgeReady;
      buildRouteIsland(g,map);v.bake();
    }
    const portrait=ratio<.96;
    c.clearRect(0,0,innerWidth,innerHeight);
    const shadow=(x,y,z,r)=>{
      const large=this.lobby;
      g.pool(x+.14*r,y,z-.11*r,r*1.43,r*1.22,large?'#492338':'#191127',large?.46:.59,this.renderScale<.9?10:16);
      g.pool(x,y+.0005,z,r*.79,r*.74,'#1d122c',large?.49:.42,10);
    };
    if(!b){
      const angle=.119;
      const dist=portrait?Math.max(6.45,3.84/ratio):ratio<1.89?5.34:4.82;
      v.camera(0,1.36,11,dist,angle,2.47,portrait?-.084:innerWidth<435?-.006:.048,portrait?.077:innerHeight<=340?.094:.035,theme.mist);
      g.push(0,.35,11,0,this.previewYaw+(this.reduced?0:t*.12));
      Actors.hero(g,kit,t,0,restPose(this.rest,t,this.reduced,t-this.tapTime,this.side));
      drawCharm(g,s.charm,t,this.reduced);
      g.pop();
      if(kit.pet){
        g.push(-.79,.37,11.27,0,.33);Actors.pet(g,kit.pet,this.reduced?0:t,0,equippedVisual(kit,'pet'));g.pop();
      }
      // Keep the space between the silhouette and the painted lanterns quiet.
      const count=g.count;
      // A broad cast shadow anchors the silhouette, two contacts pin the feet.
      g.pool(.32,.347,10.84,1.0,.64,'#200e26',.52,22);
      shadow(0,.349,11,.69);
      shadow(-.18,.351,10.98,.216);shadow(.18,.351,11.04,.216);
      if(kit.pet)shadow(-.79,.35,11.27,.34);
      if(!this.reduced){
        for(let j=0;j<(this.renderScale<.9?9:17);j++){
          const h=(j*1.31+t*(map===1?.42:.32))%4.55;
          const x=(j%2?-1:1)*(1.26+(j*2.271)%4.3)+.23*Math.sin(t*1.18+j);
          const y=map===1||map===3?h:4.55-h,z=8+(j*27.81)%3.33;
          g.push(x,y,z,t*1.49+j,t*.68,j+Math.cos(t*.82+j));
          if(map===0){
            g.tri([-.058,.004,0],[.044,.045,.014],[.013,0,.02],'#ffc6cd');
            g.tri([-.058,.004,0],[.013,0,.02],[.038,-.032,-.006],'#f38d9a');
          }else{
            const a=map===3?.022:.031;
            g.tri([-a,0,0],[0,a,0],[a,0,0],map===2?'#f5ffff':'#ffdd87');
            g.tri([-a,0,0],[0,-a,0],[a,0,0],map===2?'#c8f4ff':'#ffb844');
          }
          g.pop();
        }
      }
      v.end(count);return;
    }
    // Sample actor detail, cloth, shake and effect ages on the same timeline as the root.
    // Procedural detail (breath, ears) also runs during the first half-step
    // before movement starts. New effects start in the current tick and advance on every render.
    const detail=t+a/60;
    if(this.snap)a=1;
    const back=Math.min(t,(1-a)/60);
    t=detail;
    const p=b.p,dist=portrait?Math.min(29,13.1/ratio):this.sample?artShow.distance:15.7;
    const player=animated(p,a,s.skin,this.reduced);
    const tintId=equippedVisual(p,'weapon');
    const tint=p.style?.fair?null:gearTone[tintId],petId=equippedVisual(p,'pet'),lean=this.lite||this.renderScale<.9;
    const impact=player.motion?player.motion.hurt*.18:p.hit;
    const shake=this.reduced?0:Math.sin(115*t)*impact*.48;
    v.blackout=!!b.dark;
    v.camera(lerp(this.ox,this.cx,a)+shake,.6,lerp(this.oz,this.cz,a),dist,this.sample?.617:GROUND_PITCH,2.08,0,portrait?.06:-.025,theme.mist,true);
    const pos=e=>[lerp(e.px,e.x,a),lerp(e.pz,e.z,a)];
    const angle=e=>e.pyaw+Math.atan2(Math.sin(e.yaw-e.pyaw),Math.cos(e.yaw-e.pyaw))*a;
    const [heroX,heroZ]=pos(p);
    const [hx,hy]=v.project(heroX,1.06,heroZ),unit=innerHeight*1.04/dist;
    let near=0,covered=false;
    const visible=[];
    for(const e of b.enemies){
      const [x,z]=pos(e),[u,w]=v.project(x,1,z);
      const margin=e.type==='boss'?Math.max(175,innerHeight*.55):Math.max(70,innerHeight*.19);
      if(u< -margin||u>innerWidth+margin||w< -margin||w>innerHeight+margin)continue;
      visible.push(e);
      const dx=Math.abs(u-hx),dy=w-hy,big=e.type==='boss';
      if(dx<unit*2.8&&Math.abs(dy)<unit*2.3)near++;
      if(dx<unit*(big?3.5:1.9)&&dy>unit*(-1.1)&&dy<unit*(big?4.5:2.4))covered=true;
      g.push(x,.044,z,0,this.sample?ISO:motionFacing(e,a,this.reduced),0,e.elite&&e.type!=='boss'?1.19:1);
      g.flash=this.reduced?0:e.hit*1.95;
      g.simple=!this.sample&&e.type!=='boss'&&!e.elite&&(this.lite||this.renderScale<.76||b.enemies.length>=9||innerHeight<335);
      if(this.sample)artShow.target(g,this.reduced||!e.hit?0:Math.min(.18,e.hit+back));
      else Actors.foe(g,animated(e,a,undefined,this.reduced),t,e.speed,map,b.counter,this.reduced);
      g.pop();
      g.simple=false;
      g.flash=0;
    }
    const x=heroX,z=heroZ,heroStart=covered?g.count:0;
    g.push(x,.055,z,0,motionFacing(p,a,this.reduced));
    g.flash=this.reduced?0:impact*1.5;
    Actors.hero(g,player,t,p.speed);
    const heroEnd=covered?g.count:0;
    drawCharm(g,s.charm,t,this.reduced);
    g.flash=0;g.pop();
    const petPose=b.pet&&RelicFX.petPose(b,petId,a,this.reduced);
    if(b.pet){
      const h=b.pet,[u,w]=pos(h);
      g.push(u,.08,w,0,petPose.yaw);Actors.pet(g,h.type,this.reduced?0:t,petPose.run,petId||h.type,petPose);g.pop();
    }
    for(const s of b.shots){
      const [u,w]=pos(s),r=Math.max(.2,s.r);
      if(s.friendly){
        const yaw=angle(s);
        if(g.arrowRest&&(s.kind==='bow'||s.kind==='crossbow'||s.ordinary&&p.style?.family==='bow')){
          const age=60*((s.kind?p.style.reach/s.speed:.57)-s.life)-(1-a);
          if(age<4.06)continue;
          if(age<6.9){
            const k=(age-4.06)/2.84,tip=g.arrowRest;
            fairFlight(g,s,lerp(tip.x,u,k),lerp(tip.z,w,k),t,true,yaw,lerp(tip.y,.94,k),p.style.family);
            continue;
          }
        }
        if(s.kind==='bamboo'&&g.muzzle){
          // Until the round clears the muzzle, draw the discharge on the prop
          // instead of a second ball through the torso. Never move the collider.
          const travel=p.style.reach-(s.life+(1-a)/60)*s.speed;
          if(travel<1)continue;
          if(travel<2.2){
            const k=(travel-1)/1.2,tip=g.muzzle;
            fairFlight(g,s,lerp(tip.x,u,k),lerp(tip.z,w,k),t,true,yaw,lerp(tip.y,.94,k));
            continue;
          }
        }
        RelicFX.flight(g,s,u,w,t,s.origin==='pet'?petId:tintId,this.reduced,lean,yaw);
        if(s.kind||s.quill){fairFlight(g,s,u,w,t,this.reduced,yaw);continue}
        if(s.origin==='pet')continue;
      }
      if(s.friendly&&s.pierce){
        g.push(u,.97,w,0,angle(s));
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
      }else if(s.foeType==='ultron'){
        g.push(u,.97,w,0,angle(s));
        g.tube(0,0,0,r*.72,r*.72,.24,'#69cfe4',7);
        g.ball(0,0,.18,r*.52,r*.52,r*.58,'#c9fbff',7,4);
        g.pop();
      }else{
        g.ball(u,.97,w,r,r,r,s.friendly?'#53fff9':'#ff3439',6,4);
        g.tube(u,.97,w,r+.07,r+.07,.09,'#fff883');
      }
    }
    if(b.routeVersion===1&&(WorldRoute.nearZone(map,p.x,p.z)!==b.routeZone||SecretTrail.enabled(b))){
      // A small grounded direction arrow complements the compass without particles.
      globalThis.SecretTrail?.render(b,g,v,c,this.reduced);
      const side=globalThis.SecretTrail?.seen(b)&&SecretTrail.depth(b)>=17;
      if(!b.collecting&&!b.dark&&(!WorldRoute.following(b)||side&&b.wave<10)){
      const q=side?(b.secretTrail?.claimed?SecretTrail.routes[map].gate:SecretTrail.next(b)):WorldRoute.guide(map,p,b.routeZone,Scene.routeGuide,false);
      const yaw=Math.atan2(q.x-p.x,q.z-p.z);
      g.push(p.x,.079,p.z,0,yaw);
      g.tri([-.34,0,1.61],[0,0,2.32],[.34,0,1.61],theme.gold);
      g.tri([-.16,0,1.24],[-.16,0,1.65],[.16,0,1.65],theme.gold);
      g.tri([-.16,0,1.24],[.16,0,1.65],[.16,0,1.24],theme.gold);
      g.pop();
      if(Math.hypot(p.x-q.x,p.z-q.z)<18)g.ring(q.x,.064,q.z,1.07,.069,theme.gold,0,tau,20);
      }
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
      if(globalThis.SkillVFX?.field(g,f,b,t,this.reduced,a))continue;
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
    if(!this.sample&&map===3&&(!b.variant||b.wave===10))festivalLights(g,b,t,this.reduced);
    const count=g.count;
    if(v.landscape){
      if(!this.reduced&&!lean&&b.enemies.length<9&&!b.dark){
        // Reflections stay next to their own bridge. Skip distant sites and
        // drop all ripples on the first lower-resolution quality tier.
        for(const site of g.shores){
          if(Math.abs(site.x-x)>19||Math.abs(site.z-z)>18)continue;
          const phase=t*2.18+site.x*.55+site.z;
          g.opacity=.68;
          for(let j=0;j<4;j++){
            const u=.08*Math.sin(phase+j*1.29),drift=(j-1.5)*.42+u;
            const dx=site.dx*drift,dz=site.dz*drift;
            g.push(site.x+dx,site.y,site.z+dz,0,ISO);
            const len=.41+.12*j+u;
            const hue=map===1?(j===1?'#fff3b5':'#ffad49'):map===2?'#bdffff':j===1?'#ffcf79':'#9dede4';
            g.tri([-len,0,0],[.13,.002,.095],[len,0,0],hue);g.pop();
          }
        }
        g.opacity=1;
      }
      if(!b.dark&&map===3&&(!b.variant||b.wave===10)){
        for(const l of b.lamps)if(l.lit)g.pool(l.x,.033,l.z,2.95,2.87,'#ffa744',.47,18);
      }
      if(b.pet){
        const [px,pz]=pos(b.pet);
        g.pool(px,.04,pz,.57,.54,'#130e27',.57,10);
      }
    }
    // Five simultaneous contacts are just as hard to read as a crowd. Reserve
    // space for the clock and the hero before placing any label. No DOM reads.
    let salvo=0;
    for(const q of b.effects)if(q.amount&&++salvo===3)break;
    const crowded=near>=3||visible.length>=7||salvo>=3,top=hy-unit*1.33-7;
    const tags=this.tags||(this.tags=new Float32Array(256));
    tags[0]=hx;tags[1]=hy;tags[2]=unit*.91;tags[3]=unit*1.35;
    let nt=4;
    if(crowded){
      tags[4]=innerWidth/2;tags[5]=0;tags[6]=b.wave===10?innerWidth*.24:Math.min(106,innerWidth*.2);
      tags[7]=Math.max(39,innerHeight*.11);nt=8;
    }
    for(const e of visible){
      const [u,w]=pos(e),boss=e.type==='boss';
      const r=boss?1.53:e.type==='brute'?.91:.63;
      if(v.landscape&&boss){
        g.pool(u,.043,w,r*1.23,r*1.13,'#19102c',.75,18);
        g.pool(u,.044,w,r*.65,r*.81,'#140e24',.57,12);
      }else shadow(u,.045,w,r);
      if(e.elite)g.ring(u,.09,w,r+.04,.08,'#ffc34a');
      if(e.slow>0)g.ring(u,.11,w,r,.07,'#bafcff');
      if(e.markTime>0&&boss)markGlyph(c,v,e,u,w,true);
      if(!boss){
        const [xx,yy]=v.project(u,(e.type==='slime'?1.39:e.type==='brute'?2.72:2.36)*(e.elite?1.19:1),w);
        const compact=crowded||Math.abs(xx-hx)<unit+16&&Math.abs(yy-hy)<unit*1.45;
        if(compact&&e.hp>=e.maxHp&&!e.elite&&!e.wind&&!e.markTime)continue;
        const len=compact?(e.elite?26:19):e.elite?45:31,h=compact?3:4;
        let y=yy,x0=xx-len*.5;
        if(compact){
          const span=e.markTime>0?13:0;
          const side=xx<hx?-1:1,half=(len+span)*.5;
          if(placeTag(tags,nt,xx,yy,half+1.5,span?6:3,side)){
            x0=tags[nt]-half+span;y=tags[nt+1]-1;
            nt+=4;
          }else if(e.markTime>0||e.wind>0)y=Math.min(y,top);
          else continue;
        }
        if(e.markTime>0){
          if(compact)markGlyph(c,v,e,x0-7,y+1,false,true);
          else markGlyph(c,v,e,u,w,false);
        }
        c.fillStyle='#231426ed';c.fillRect(x0-1,y-1,len+2,h+2);
        c.fillStyle=e.wind>0?'#ffdf57':e.elite?'#ff9b43':'#ff585c';c.fillRect(x0,y,len*clip(e.hp/e.maxHp),h);
      }
    }
    if(g.contacts){
      g.pool(x,.052,z,.94,.87,'#100e2c',.57,14);
      for(let i=0;i<=3;i+=3){
        const height=g.contacts[i+1];
        g.pool(g.contacts[i],.054,g.contacts[i+2],.286+height*.34,.319+height*.39,
          '#0f0a21',.78*(1-clip(height*4.6)),9);
      }
    }else shadow(x,.055,z,.76);
    const sight=globalThis.skillTouch?.active;
    if(sight&&sight.b===b)paintSkillSight(g,b,sight,x,z);
    g.ring(x,.061,z,.93,.15,'#0e6e71',0,tau,20);
    g.ring(x,.063,z,.89,.075,'#91ffed',0,tau,20);
    if(!this.reduced)dashTrail(g,p,b.time-back);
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
    RelicFX.equipment(g,b,x,z,a,this.reduced,lean);
    if(petPose){
      const [u,w]=pos(b.pet);
      shadow(u,.057,w,.36);
      RelicFX.pulsePet(g,b,petPose,petId,u,w,x,z,this.reduced,lean);
    }
    const boss=visible.find(e=>e.type==='boss');
    let sparks=this.reduced?10:lean?52:84;
    let hitMarks=this.reduced?3:lean?6:9;
    for(const e of b.effects){
      const k=clip((e.maxLife-e.life+a/60)/e.maxLife),r=e.r||1;
      g.opacity=1;
      if(e.type==='noTarget')continue;
      if(e.type==='warn'||e.type==='lane'){warnings.push(e);continue}
      g.opacity=clip(1-k*k);
      if(e.pair){if(!this.reduced)duetBurst(g,e,k);continue}
      if(e.petSeal){RelicFX.contact(g,e,k,this.reduced,lean);continue}
      if(e.type==='thread'){
        RelicFX.line(g,e,k,tintId,this.reduced);
      }else if(e.fan){
        RelicFX.fan(g,e,k,tintId,this.reduced);
      }else if(e.type==='inkPath'||e.type==='parasol'){
        if(e.type==='inkPath')g.opacity=.67;
        fairPath(g,e,k,this.reduced);
      }else if(e.type==='slash'){
        RelicFX.slash(g,e,k,tintId,this.reduced,lean);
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
          let [u,w]=v.project(e.x,2.1+(this.reduced?.55:k*1.82),e.z);
          const amount=e.type==='heal'?'+'+e.amount:e.hostile?'-'+e.amount:e.crit?e.amount+'!':e.amount;
          const fontSize=e.hostile||e.crit?(crowded?16:20):crowded?13:16;
          if(crowded){
            const side=e.hostile?-1:u<hx?-1:1;
            if(Math.abs(u-hx)<unit+18&&w>top-14){
              u=hx+side*(unit+23);
              w=Math.min(w,top-7);
            }
            if(placeTag(tags,nt,u,w,String(amount).length*fontSize*.34+2,fontSize*.59,side)){
              u=tags[nt];w=tags[nt+1];nt+=4;
            }else if(!e.hostile&&!e.crit&&e.type!=='heal')continue;
          }
          c.font='700 '+fontSize+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;
          c.strokeStyle='#2a1628';c.fillStyle=e.type==='heal'?'#7ffbc0':e.hostile?'#ff9b90':e.crit?'#ffcb47':'#fff5b0';
          c.strokeText(amount,u,w);c.fillText(amount,u,w);
        }
      }else if(e.type==='dash'){
        g.push(e.x,.63,e.z,0,e.yaw);
        for(const d of [-1,1])g.box(.41*d,0,0,.06,.08,2.9,'#92fff5');g.pop();
      }else{
        if(e.skill&&globalThis.SkillVFX?.render(g,e,k,this.reduced,undefined,p.style?.family==='bow'?g.arrowRest:null)){}
        else if(e.type==='storm'&&e.skill==='echo')talentEffect(g,e,k,this.reduced);
        else if(e.type==='storm')stormSeal(g,e,k,this.reduced,b.effects);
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
      // Danger countdown is tied to the exact fixed-step release, not an extra frame ahead.
      const k=clip(1-(e.life+back)/e.maxLife);
      dangerZone(g,e,k,e.sweep||e.owner===boss?.id&&!!boss,this.reduced);
      if(e.sweep)outlineSweep(c,v,e,k);
    }
    if(b.dark)lightTrail(c,v,b);
    if(boss){const [u,w]=pos(boss);bossCue(c,v,b,boss,u,w)}
    g.opacity=1;v.end(count,heroStart,heroEnd);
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
