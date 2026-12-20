'use strict';
// Động tác và họa tiết dùng chung cho vũ khí, giáp và thú cưng.
// Tất cả mẫu dưới đây là lưới dựng ngay trong game, không cần ảnh động hay yêu cầu mạng.
const RelicFX=(()=>{
  const {sin,cos,PI,min,max,abs}=Math,T=2*PI;
  const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const fade=u=>1-ease((u-.31)/.69),fast=u=>1-(1-clamp(u))**3;
  const light='#fff9d9',cold='#eaffff';
  // Motifs are geometry, not random particles. Detail is fixed by the equipped ID, never the battle RNG.
  const classic=['moon','sun','star','wave','ember','comet','bamboo','nut','breeze','plume','bell','glint'];
  const series=['dew','tiger','koi','beam','reed','moon','cloud','lotus','star'];
  const fair=['moon','hex','bolt','bell','reed','ember','sun','plume','lotus','cog','prism','eye','star','tiger','page','bloom','note','blast','axe','ink'];
  const sets=['plume','hex','glint','bell','tiger','cloud','scale','breeze'];
  const trims=['plume','hex','glint','bell','ember','wave','nut','shard','bloom','sun'];
  const traits={armor:'paw',chain:'coral',crown:'star',iceguard:'shard',reedplate:'reed',duskcarapace:'moon',
    storm:'bolt',fire:'ember',ice:'shard',thunderseal:'beam',wildfire:'sun',snowflower:'bloom'};
  const emblems=Object.create(null);
  for(const id of Object.keys(items)){
    const rec=items[id],w=armory[id];
    let motif=traits[id]||sets[setOf[id]]||trims[Number(id.at(-1))]||'paw';
    if(w){
      const i=legacyArms.indexOf(id),j=i<0?Number(id.slice(3)):i;
      motif=w.fair?fair[fairArt[id]]:classic[j]||series[Math.floor((j-3)/6)];
    }
    const color=gearTone[id]||({storm:['#d4eeff','#793df2'],ice:['#c6ffff','#2575e6'],fire:['#ffe377','#ef5c23']})[id]||['#fff5ab','#729bed'];
    emblems[id]={motif,color,slot:rec[1]};
  }
  // Fluid tapered strips. Submit points directly into the existing reusable WebGL buffers.
  function kite(g,w,l,c,d=c,notch=.03){
    const u=g.color(c),v=g.color(d);
    g.point(0,.006,l,u);g.point(-w,0,0,u);g.point(0,.013,-l*notch,u);
    g.point(0,.006,l,v);g.point(0,.013,-l*notch,v);g.point(w,0,0,v);
  }
  function seal(g,kind,r,spin,h,l){
    g.push(0,0,0,0,spin,0,r);
    switch(kind){
    case 'moon':case 'wave':case 'breeze':case 'cloud':
      g.ring(0,0,0,1,.27,h,-1.03,3.46,12);
      if(kind==='wave')g.ring(.29,.02,-.16,.64,.22,l,-.6,3.21,9);
      if(kind==='cloud'){
        g.ring(-.53,0,-.31,.57,.27,l,-2.89,2.16,8);
        g.ring(.29,0,.24,.49,.25,h,-1.65,4.61,9);
      }
      if(kind==='breeze')g.ring(0,.01,0,.59,.18,l,-2.9,1.38,8);
      if(kind==='moon'){g.push(-.39,0,.28,0,.28);kite(g,.33,.48,light,l,1);g.pop()}
      break;
    case 'hex':case 'scale':case 'nut':case 'bell':
      g.ring(0,0,0,1,.36,h,0,T,kind==='nut'?7:6);
      if(kind==='bell')g.ring(0,.02,-.95,.297,.297,l,0,T,6);
      else if(kind==='scale')g.ring(0,.02,.59,.86,.32,l,-1.66,1.66,5);
      else kite(g,.43,.68,l,light,.86);
      break;
    case 'koi':case 'plume':case 'reed':case 'comet':case 'ink':
      kite(g,kind==='ink'?.58:.43,1.3,h,l,.41);
      if(kind==='koi'||kind==='comet'){
        for(let j=-1;j<=1;j+=2){g.push(.22*j,.004,-.7,0,j*2.64);kite(g,.29,kind==='koi'?.56:.93,l,h,.78);g.pop()}
      }else if(kind==='plume'||kind==='reed'){
        for(let j=-1;j<=1;j+=2){g.push(j*.31,.01,-.18,0,.65*j);kite(g,.18,kind==='reed'?1.17:.69,l,h,1);g.pop()}
      }else g.ring(.71,0,-.38,.23,.22,h,0,T,5);
      break;
    case 'bamboo':case 'coral':
      g.box(0,0,-.08,.179,.063,1.84,h);
      for(let j=-1;j<=1;j+=2){
        g.push(j*.38,.017,j*.26,0,j*.72);
        kite(g,kind==='coral'?.174:.268,.72,l,h,.85);
        if(kind==='coral')g.ring(0,0,.71,.254,.245,light,0,T,6);
        g.pop();
      }
      g.box(0,.04,.84,.42,.056,.11,l);break;
    case 'page':
      for(let j=-1;j<=1;j+=2){
        g.push(j*.57,0,0,0,j*.143,j*.37);
        g.box(0,0,0,1.15,.052,1.37,h);
        for(let i=-1;i<=1;i++)g.box(0,.065,.307*i,.77,.03,.121,l);
        g.pop();
      }
      break;
    case 'prism':
      g.push(0,.058,0,.58,spin*.6);
      g.tube(0,.53,0,.67,0,1.06,h,5);g.tube(0,-.47,0,0,.67,.94,l,5);g.pop();
      g.ring(0,.093,0,.935,.1,light,0,T,6);break;
    case 'snow':
      for(let j=0;j<6;j++){
        g.push(0,0,0,0,j*T/6);kite(g,.139,1.32,l,h,.11);
        g.push(0,.058,.78,0,PI*.25);g.box(0,0,0,.47,.05,.47,h);g.pop();g.pop();
      }
      break;
    case 'beam':
      g.push(-.19,.016,.38,0,.52);kite(g,.381,.98,light,l,.58);g.pop();
      g.push(.19,.016,-.38,0,PI+.52);kite(g,.381,.98,h,l,.58);g.pop();
      g.ring(0,0,0,.932,.122,h,-1.82,1.33,7);break;
    case 'tiger':case 'bolt':case 'shard':
      for(let j=-1;j<=1;j++){
        g.push(.56*j,.01,-abs(j)*.23,0,kind==='bolt'?-.49*j:kind==='tiger'?.21:j*.39);
        kite(g,kind==='tiger'?.14:.244,1.3-.34*abs(j),j?h:light,l,.74);g.pop();
      }
      break;
    case 'paw':case 'note':case 'glint':case 'eye':case 'dew':
      g.ring(0,0,-.26,.61,.6,h,0,T,7);
      if(kind==='paw'){
        for(let j=-1;j<=1;j++)g.ring(.68*j,.01,.76-.26*abs(j),.274,.27,l,0,T,6);
      }else if(kind==='note'){g.box(.48,0,.51,.19,.07,1.65,l);g.box(.77,0,1.21,.74,.07,.235,l)}
      else if(kind==='eye')g.ring(0,.01,0,.93,.19,l,0,T,10);
      else kite(g,.48,kind==='dew'?1.26:.84,l,light,.29);
      break;
    default:{
      const n=kind==='ember'?3:kind==='star'?4:kind==='lotus'?5:kind==='bloom'?6:kind==='cog'?8:kind==='axe'?2:7;
      for(let i=0;i<n;i++){
        g.push(0,.01,0,0,kind==='ember'?(i-1)*.72:i*T/n);
        kite(g,kind==='axe'?.69:kind==='lotus'||kind==='bloom'?.46:kind==='star'?.31:.21,
          1.16-(kind==='ember'?abs(i-1)*.26:i%2*.16),i%2?l:h,h,.28);g.pop();
      }
      if(kind==='cog'||kind==='sun'||kind==='blast')g.ring(0,.014,0,.7,.32,l,0,T,8);
    }}
    g.pop();
  }
  // A swept edge has a thin bright lip, coloured body and a tip moving along the arc.
  function ribbon(g,r,start,arc,u,wide,height,roll,c,d,lean){
    let px=0,pz=0,py=0,pw=0;
    const edges=lean?13:23;
    for(let i=0;i<=edges;i++){
      const f=i/edges,a=start+arc*f,x=sin(a),z=cos(a);
      const y=height+roll*(f-.5)+.16*sin(PI*f+u*2.1),w=wide*sin(PI*f)**.63*(.42+.76*f);
      if(i){
        for(let j=0;j<2;j++){
          const outer=j?.22:0,inner=j?1:.22,col=g.color(j?d:c);
          const a0=r-pw*outer,a1=r-w*outer,b0=r-pw*inner,b1=r-w*inner;
          g.point(px*a0,py-outer*.09,pz*a0,col);g.point(x*a1,y-outer*.09,z*a1,col);g.point(x*b1,y-inner*.09,z*b1,col);
          g.point(px*a0,py-outer*.09,pz*a0,col);g.point(x*b1,y-inner*.09,z*b1,col);g.point(px*b0,py-inner*.09,pz*b0,col);
        }
      }
      px=x;pz=z;py=y;pw=w;
    }
  }
  function slash(g,e,k,id,quiet,lean){
    const w=armory[id],style=emblems[id]||emblems.blade,f=w?.family||'twin';
    const [h,l]=style.color,dir=e.combo===2?-1:1,heavy=f==='hammer'||f==='maul'||f==='buckler'||f==='axe';
    const spin=e.combo===3&&(f==='twin'||f==='hammer'||f==='axe'||f==='spear');
    const angle=spin?T:f==='scythe'?PI:f==='hammer'?2*Math.acos(-.23):!w?.fair||f==='buckler'?2*Math.acos(.18):2*Math.acos(.38);
    const dur=heavy?.57:.47,travel=quiet?1:.19+.81*ease((k+.066)/dur),tail=quiet?0:.78*ease((k-.27)/.83);
    const start=dir*angle*(tail-.5),arc=dir*angle*(travel-tail),tip=start+arc,r=e.r;
    g.push(e.x,0,e.z,0,e.yaw);
    g.opacity=(quiet?.58:.96)*fade(k);
    if(f==='hammer'||f==='maul'||f==='buckler'){
      const wave=quiet?1:.48+.52*fast(k*1.8),radius=r*wave;
      g.ring(0,.14,0,radius,.19,l,-angle*.5,angle*.5,25);
      g.ring(0,.156,0,radius-.14,.067,h,-angle*.5,angle*.5,20);
      for(let i=0;i<(lean?5:7);i++){
        const a=angle*((i+.5)/(lean?5:7)-.5),lift=quiet?.14:sin(PI*k);
        g.push(0,.12,0,0,a);g.push(0,0,radius*.57);
        kite(g,.115,radius*.4,h,l,.79);g.pop();
        if(!quiet){
          g.push(0,.06+lift*(.23+.21*(i%3)),radius*(.76+.09*(i%2)),k*2.55,i+.7);
          if(f==='buckler')g.ring(0,0,0,.298,.117,h,0,T,6);
          else g.box(0,0,0,.172,.235,.145,i%2?l:h);g.pop();
        }
        g.pop();
      }
      g.push(0,.29,radius*.68,.14);
      seal(g,style.motif,.5+.14*wave,quiet?0:k*.73,h,light);g.pop();
    }else if(f==='spear'||f==='claw'){
      const claw=f==='claw',head=quiet?1:.46+.54*fast(k*2.3);
      for(let i=-1;i<=1;i++){
        g.push(i*(claw?.23:.15),.87+i*.17,r*head*.67,claw?dir*.45:.012,claw?dir*.18:i*.056);
        kite(g,claw?.128:i?.057:.143,r*head*(i?.28:.36),i?h:light,l,1.53);g.pop();
      }
      g.push(0,1.04,r*head*.86,.27);seal(g,style.motif,.318,quiet?0:k*2,h,light);g.pop();
      if(!claw)g.ring(0,.098,0,r,.05,h,-angle*.5,angle*.5,24);
    }else{
      const twin=f==='duals'||(f==='twin'&&id!=='blade'&&id!=='tideblade');
      ribbon(g,r,start,arc,k,f==='scythe'?.77:twin?.36:.54,heavy?.7:.92,dir*(f==='saber'?1:.51),cold,l,lean);
      if(!quiet){
        if(twin)ribbon(g,r*.83,-start,-arc*.83,k,.34,.68,-dir*.31,light,h,lean);
        else if(f==='axe'||id==='tideblade')ribbon(g,r*.78,start+.07,arc*.92,k,.18,.59,.18,h,l,true);
        else g.ring(0,.63,0,r*.77,.049,h,start,start+arc*.88,14);
      }
      g.push(0,1.01,0,0,tip);
      g.push(0,.08,r*.87,.31,0,0);
      seal(g,style.motif,.348+(f==='axe'?.15:.05),dir*(quiet?0:.7*k),h,light);g.pop();g.pop();
    }
    g.pop();g.opacity=1;
  }
  function line(g,e,k,id,quiet){
    const style=emblems[id]||emblems.blade,[h,l]=style.color,whip=e.kind==='whip',reach=e.length;
    const reachPhase=quiet?1:.45+.55*fast(k*2.15),length=reach*reachPhase;
    g.push(e.x,.87,e.z,0,e.yaw);
    g.opacity=.95*fade(k);
    if(whip){
      const n=12;
      for(let i=0;i<n;i++){
        const d=i/n,o=quiet?0:sin(d*9-9*k)*sin(PI*d)*.37*(1-k);
        g.push(o,.13*sin(d*8+3*k),d*length,.51*(i%2),0,0);
        g.ring(0,0,0,.086+length*.019,.066,i%2?h:l,0,T,7);g.pop();
      }
      g.push(0,0,length);seal(g,'bolt',.37,0,light,h);g.pop();
    }else{
      g.push(0,0,length*.63,0,0,.19);kite(g,.172,length*.39,light,h,1.47);g.pop();
      for(let i=-1;i<=1;i+=2){
        g.push(i*.28,.05,length*.57,0,-i*.045);kite(g,.056,length*.31,h,l,1.21);g.pop();
      }
      g.push(0,0,length*.76,.38);seal(g,style.motif,.36,.09,h,l);g.pop();
    }
    g.pop();g.opacity=1;
  }
  function fan(g,e,k,id,quiet){
    const m=emblems[id]||emblems.arm8,[h,l]=m.color;
    const fold=e.fold,travel=quiet?1:fast(k*1.36),r=e.r*(fold?1-.65*travel:.43+.57*travel);
    const spread=(armory[id]?.fair?Math.acos(.38):Math.acos(.35))*(fold?1-.19*travel:.72+.28*travel);
    g.push(e.x,.27,e.z,0,e.yaw);
    g.opacity=.87*fade(k);
    for(let i=-3;i<=3;i++){
      const a=spread*i/3;
      g.push(0,0,0,0,a);g.push(0,quiet?.18:.22+.25*sin(k*PI+i*.45),r*.69,.02,fold?PI:0);
      kite(g,.152,r*.297,i%2?h:cold,l,.94);g.pop();
      if(!quiet&&i%2===0){
        g.push(0,.39,r*.88,.41);
        seal(g,m.motif,.27,fold?PI:0,h,l);g.pop();
      }
      g.pop();
    }
    g.ring(0,.33,0,r,.087,h,-spread,spread,20);g.pop();g.opacity=1;
  }
  // Every friendly shot draws from its interpolated position. Never guess its target or trajectory.
  function flight(g,s,x,z,t,id,quiet,lean,yaw){
    const m=emblems[id]||emblems.staff,[h,l]=m.color,kind=s.kind,pet=s.origin==='pet';
    const r=s.r||.27,spin=quiet?0:t*(kind==='disc'?12:6);
    g.push(x,.97,z,0,yaw);
    if(pet&&!kind&&!s.quill){
      const fox=id==='fox',special=s.ember!==undefined;
      g.push(0,0,0,0,0,spin*.6);
      g.ball(0,0,0,r*.87,r*.87,r,fox?'#ff8427':l,6,3);
      g.ball(0,.059,.074,r*.64,r*.64,r*.74,h,5,3);
      if(!quiet)for(let i=0;i<(fox?3:2);i++){
        g.push(0,0,0,0,0,i*T/(fox?3:2));g.push(.145,0,-.29,0,PI-.12);
        kite(g,.1,special?.94:.61,h,fox?'#ff6239':l,.42);g.pop();g.pop();
      }
      g.pop();
    }else if(!quiet){
      if(kind==='lute'||kind==='pinkbat'||kind==='book'||kind==='crystal'||kind==='lamp'||kind==='bamboo'||kind==='brush'||(!kind&&!s.quill)){
        const symbol=kind==='pinkbat'?'moon':m.motif;
        g.push(0,.12,-.62,.38,0,0);
        seal(g,symbol,kind==='lute'||kind==='book'?.32:.244,spin*.46,h,l);g.pop();
      }
      if(!lean&&!s.quill){
        const count=kind==='bamboo'?4:kind==='disc'||kind==='lute'?3:2;
        for(let i=0;i<count;i++){
          const a=i*T/count+spin*.67;
          g.push(.143*sin(a),.143*cos(a),-.49+.088*sin(a),.04*cos(a),PI+.08*sin(a),a);
          kite(g,.07,(kind==='bow'||kind==='crossbow'?1.14:.69)+.214*sin(a),i%2?h:l,h,.66);g.pop();
        }
      }
    }
    g.pop();
  }
  const history=new WeakMap();
  function tracks(b){
    let q=history.get(b);
    if(!q){
      const yaw=b.pet?.yaw||0;
      q={cut:-100,guard:-100,dash:-100,cast:-100,yaw,oldYaw:yaw,pace:0,oldPace:0,run:0,oldRun:0,face:0,turn:0,tail:0,oldTail:0,bend:0,oldBend:0,view:{}};
      history.set(b,q);
    }
    return q;
  }
  // Cosmetic tracks, in seconds. Dropped render frames cannot drop a command or skip recovery.
  function step(b){
    const q=tracks(b),p=b.p,t=b.ticks-1;
    if(p.swing===1){q.cut=t;q.face=p.yaw;q.combo=p.combo;q.period=min(.33,max(.1,p.attackCd||.33))}
    if(p.cast===1){q.cast=t;q.aim=p.yaw}
    if(p.dashing&&!q.wasDash){q.dash=t;q.dashAim=p.yaw;q.x=p.px;q.z=p.pz}
    if(p.hit===.18){q.guard=t;q.block=p.yaw}
    q.wasDash=p.dashing;
    const h=b.pet;
    if(!h)return;
    const dx=h.x-h.px,dz=h.z-h.pz,d=Math.hypot(dx,dz);
    const snap=d>.65||!Number.isFinite(d);
    q.oldYaw=q.yaw;q.oldRun=q.run;q.oldPace=q.pace;
    const aim=h.signal&&b.ticks-h.signal.tick<18?h.signal.yaw:d>.028?Math.atan2(dx,dz):h.yaw;
    const delta=Math.atan2(sin(aim-q.yaw),cos(aim-q.yaw));
    q.turn+=.53*(max(-.5,min(.5,delta*.45))-q.turn);
    q.yaw+=abs(q.turn)>abs(delta)?delta:q.turn;
    q.run+=(min(1,d*10)-q.run)*.28;
    if(p.petId==='fox'){
      // A diagonal pair supports the body for 46 cm. Stride comes from
      // travelled distance; the hindquarters respond after the shoulders.
      q.pace+=min(.87,d*6.83);q.oldBend=q.bend;q.oldTail=q.tail;
      q.bend+=.39*(q.turn-q.bend);q.tail+=.21*(q.bend-q.tail);
    }else q.pace+=min(.48,d*4.22);
    if(snap){
      q.oldYaw=q.yaw=aim;q.oldPace=q.pace;q.oldRun=q.run=0;q.turn=0;
      q.bend=q.oldBend=q.tail=q.oldTail=0;
    }
  }
  function petPose(b,id,a,quiet){
    const q=tracks(b),h=b.pet,v=q.view,signal=h.signal;
    const age=signal?(b.ticks-signal.tick+a)/60:100;
    const short=signal?.mode==='shot',rushing=id==='fairRam'||id==='fairPinkbat'||id==='ferret';
    const heavy=id==='turtle'||id==='fairPotcrab'||id==='crab'||id==='fairQuill';
    const length=short?.377:id==='fairFrog'?.89:rushing?.595:heavy?.66:.58;
    const u=clamp(age/length),open=ease(u/.185),strike=ease((u-.096)/.241),settle=ease((u-.37)/.63);
    const hit=strike-settle,wind=open-strike;
    v.u=u;v.short=short;v.age=age;
    v.yaw=q.oldYaw+a*(q.yaw-q.oldYaw);
    v.run=quiet?0:q.oldRun+a*(q.run-q.oldRun);
    v.phase=q.oldPace+a*(q.pace-q.oldPace);
    v.bend=quiet?0:q.oldBend+a*(q.bend-q.oldBend);
    v.tail=quiet?0:q.oldTail+a*(q.tail-q.oldTail);
    v.load=quiet?0:wind;
    v.hit=quiet?0:hit;
    v.fold=quiet?0:(ease((u-.16)/.28)-ease((u-.48)/.51));
    v.drum=quiet||id!=='fairFrog'?0:sin(3*PI*u)**2*sin(PI*u);
    v.push=quiet?0:(rushing?.79:heavy?.36:.165)*hit-.09*wind;
    v.lift=quiet?0:(h.type==='owl'?.32:heavy?.084:.211)*hit-.048*wind;
    v.roll=quiet?0:(.13*q.turn+.16*v.fold-.19*hit)*(rushing?1.75:1);
    return v;
  }
  // Each slot responds to the action where it is worn. No permanent rotating halo.
  const trigger={
    glove:'cut',ring:'cast',skill:'cast',neck:'cast',charm:'cast',
    armor:'guard',helm:'guard',belt:'guard',pants:'dash',boot:'dash',cape:'dash'
  };
  const slotsFX=Object.keys(trigger);
  function equipment(g,b,x,z,a,quiet,lean){
    const p=b.p,q=tracks(b),t=b.ticks-1+a,ids=p.kitIds||p.gearIds||p;
    const age=(t-q.cut)/60,phase=clamp(age/(q.period||.33));
    const weapon=equippedVisual(p,'weapon'),w=armory[weapon];
    // Casting focus at the release point, even for weapons with very short projectile flight.
    if(w&&phase<1&&age>=0){
      const m=emblems[weapon],[h,l]=m.color;
      const thrust=sin(PI*fast(phase*.96)),family=w.family;
      const bow=family==='bow'||family==='crossbow',long=family==='spear'||family==='whip';
      const staff=['staff','crystal','brush'].includes(family),heavy=['hammer','maul','axe','bamboo'].includes(family),height=staff?1.16:heavy?.82:1;
      const dx=(family==='duals'||family==='twin')&&q.combo===2?-.45:.44;
      g.push(x,height,z,0,q.face);
      g.opacity=(quiet?.42:.91)*fade(phase);
      g.push(dx,quiet?0:.15*thrust,(long?1.32:staff?1.02:.89)+(quiet?.19:.35*thrust),staff?.89:.41);
      seal(g,m.motif,(quiet?.18:.16+.19*thrust)*(q.combo===3?1.24:1),quiet?0:phase*(bow?.31:1.73),h,l);
      if(!quiet&&(staff||bow)){
        const count=family==='lute'?3:bow?1:2;
        for(let i=0;i<count;i++)g.ring(0,.086*i,0,.29+.4*thrust+.11*i,.065,i?h:l,phase*1.2,T-.4+phase*1.2,13);
      }
      g.pop();g.pop();
    }
    for(const slot of slotsFX){
      const id=ids[slot],m=emblems[id];
      if(!m)continue;
      const which=trigger[slot],u=(t-q[which])/(which==='cut'?17:which==='guard'?28:which==='dash'?23:30);
      if(u<0||u>=1)continue;
      const [h,l]=m.color,sign=q.combo===2?-1:1;
      const e=quiet?.66:fast(u*1.43),lift=quiet?0:sin(PI*u),spin=quiet?0:3.35*ease(u);
      g.opacity=(quiet?.48:.87)*fade(u);
      if(which==='dash'){
        // Air ribbons taper back toward the original footprint; stop at a wall instead of overshooting.
        const d=Math.min(4.3,Math.hypot(q.x-x,q.z-z));
        g.push(x,0,z,0,q.dashAim);
        for(let j=-1;j<=1;j+=2){
          const rear=slot==='cape',shoe=slot==='boot';
          const side=j*(rear?.41:shoe?.29:.53);
          const y=rear?.91:shoe?.155:.44;
          const trail=quiet?.3:(rear?.84:shoe?.52:.34)*d*fade(u);
          g.push(side,y+(rear?.14*lift:.032*lift),-.16-trail*.5,rear?-.15:0,.1*j*lift);
          if(!quiet)kite(g,rear?.133:.07,max(.05,trail*.56),h,l,1);
          if(j===1||!lean){
            g.push(0,0,-trail*.41,.16);
            seal(g,m.motif,(rear?.28:shoe?.217:.167)*(.79+.21*e),j*spin*.69,h,l);g.pop();
          }
          g.pop();
        }
        g.pop();
      }else if(which==='guard'){
        g.push(x,0,z,0,q.block);
        if(slot==='armor'){
          const count=lean?3:5,r=.67+.34*e;
          for(let j=0;j<count;j++){
            const d=(j/(count-1)-.5)*2.82;
            g.push(sin(d)*r,.64+.32*lift+.14*cos(d),cos(d)*r,.88,d);
            seal(g,m.motif,(lean?.34:.26)+.05*lift,d*.22,h,l);g.pop();
          }
          g.ring(0,.21,0,r+.16,.064,h,-1.54,1.54,19);
        }else if(slot==='helm'){
          g.push(0,2.16+.23*lift,.05,.45);seal(g,m.motif,.31,spin*.31,h,l);g.pop();
        }else{
          g.ring(0,.53,0,.73+.21*lift,.079,l,-2.32,2.32,18);
          g.push(0,.54,.8,.97);seal(g,m.motif,.234,spin,h,l);g.pop();
        }
        g.pop();
      }else if(which==='cast'){
        const height=slot==='neck'?1.16:slot==='charm'?.51:slot==='ring'?1.05:.149;
        const radius=slot==='skill'?1.04:slot==='ring'?.89:slot==='charm'?.81:.66;
        const axis=slot==='charm'?2.33:slot==='ring'?-1.09:slot==='neck'?.78:0;
        g.push(x,height+.148*lift,z,0,q.aim+axis+(slot==='charm'?spin*.72:0));
        if(slot==='skill')g.ring(0,0,0,radius+.34*e,.073,l,-2.42,2.42,20);
        if(slot==='ring')g.ring(0,.01,0,radius,.053,h,-.8,.81,9);
        g.push(0,.1,radius*(.73+.45*e),slot==='skill'?.14:.68);
        seal(g,m.motif,(slot==='skill'?.42:.26)*(.81+.36*lift),spin*.49,h,l);g.pop();g.pop();
      }else{
        g.push(x,.83+.21*lift,z,0,q.face);
        g.push(sign*.57,0,.3+.63*e,.66);seal(g,m.motif,.245,sign*spin,h,l);g.pop();g.pop();
      }
    }
    g.opacity=1;
  }
  const petsFX={
    fox:'ember',owl:'moon',frostfox:'shard',jadefox:'reed',sunowl:'sun',fish:'koi',bat:'breeze',turtle:'hex',
    ferret:'plume',firefly:'glint',crab:'tiger',lynx:'moon',mole:'nut',fairBun:'bloom',fairMoth:'dew',
    fairQuill:'star',fairGecko:'scale',fairPanda:'paw',fairSwift:'plume',fairSprig:'lotus',fairKoi:'koi',
    fairDragon:'ember',fairPup:'paw',fairPinkbat:'moon',fairBee:'hex',fairSquid:'ink',fairSeal:'snow',
    fairPotcrab:'cog',fairRam:'cloud',fairPhoenix:'sun',fairOtter:'wave',fairFrog:'note',fairGhost:'glint'
  };
  function pulsePet(g,b,v,id,x,z,px,pz,quiet,lean){
    const sig=b.pet.signal,u=v.u;
    if(!sig||u>=1)return;
    const [h,l]=emblems[id].color,mark=petsFX[id],flight=b.pet.type==='owl';
    const force=quiet?.58:sin(PI*u),step=quiet?.55:fast(u*1.13),spin=quiet?0:ease(u)*3.82;
    const high=flight?1.19:.62;
    g.opacity=(quiet?.51:.92)*fade(u);
    g.push(x,high+.19*force,z,0,v.yaw);
    g.push(0,.15,.33+v.push,.62);
    seal(g,mark,(v.short?.204:.32)+.103*force,spin*.35,h,l);g.pop();
    if(!v.short&&!quiet){
      if(id==='fairDragon'){
        // Conical breath. The outside two glints point along the actual cone edges.
        const n=lean?5:7;
        for(let j=0;j<n;j++){
          const dir=(j/(n-1)-.5)*2*Math.acos(.56);
          const length=(2.92-.64*abs(dir))*(.2+.8*step);
          g.push(0,.02,0,0,dir);g.push(0,.17*sin(PI*u+j*.62),.67+length*.64,.15);
          kite(g,.149+.067*force,length*.64,j%2?'#fff699':'#f6993d',l,1.21);g.pop();g.pop();
        }
      }else if(id==='fairQuill'||id==='fairMoth'||id==='fairPinkbat'||id==='fairPhoenix'||id==='fairSwift'||id==='fairBee'){
        const n=id==='fairQuill'?6:4;
        for(let i=0;i<n;i++){
          const dir=id==='fairQuill'?T*i/n:(i%2?1:-1)*(.77+(i>1?.66:0));
          g.push(0,0,0,0,dir);g.push(0,.18*force,.48+.31*step,-.38);
          kite(g,.15,.51*force+.21,i%2?light:h,l,.91);g.pop();g.pop();
        }
      }else if(id==='fairFrog'||id==='fairKoi'||id==='bat'){
        for(let j=0;j<3;j++){
          const f=(u-j*.16)/.66;
          if(f<0||f>1)continue;
          g.opacity=.8*fade(f);
          g.ring(0,.15*j,0,.52+f*1.52,.09,j%2?h:l,id==='bat'?-.9:0,id==='bat'?.9:T,16);
        }
      }else{
        const n=lean?2:3;
        for(let i=0;i<n;i++){
          const d=T*i/n+spin;
          g.ring(0,-.26+force*.28,0,.5+.36*step,.075,i%2?h:l,d,d+.94,6);
        }
      }
    }
    g.pop();
    if(!v.short){
      const heal=id==='fairBun'||id==='fish'||id==='fairBee'||id==='fairPhoenix'||id==='jadefox'||id==='sunowl'||id==='fairKoi'||id==='turtle';
      const x1=heal?px:sig.x,z1=heal?pz:sig.z;
      g.opacity=(quiet?.39:.85)*fade(u);
      if(!quiet&&heal){
        const f=ease(u*1.61);
        g.push(x+(x1-x)*f,high+sin(PI*f)*.64,z+(z1-z)*f,.64);
        seal(g,mark,.29,spin,h,light);g.pop();
      }else if(!quiet&&(id==='ferret'||id==='fairSprig'||id==='fairGhost'||id==='fairPanda'||id==='fairSquid')){
        const n=lean?3:5;
        for(let j=0;j<n;j++){
          const a=T*j/n+spin*.85,r=id==='ferret'?3-2*step:.52+.93*step;
          g.push(x1+sin(a)*r,.23+force*(.37+.11*(j%3)),z1+cos(a)*r,.49,a);
          seal(g,mark,.24,a,h,l);g.pop();
        }
      }else if(!quiet&&(id==='crab'||id==='fairPotcrab'||id==='fairRam'||id==='mole'||id==='fairSeal'||id==='frostfox')){
        for(let i=-1;i<=1;i+=2){
          g.push(x1,.41,z1,0,sig.yaw);g.push(i*(.89-.48*step),.22*force,0,.51,i*1.31);
          seal(g,mark,id==='fairSeal'?.36+.15*force:.426,id==='fairSeal'?-spin*.47:spin*.15,h,l);g.pop();g.pop();
        }
      }else if(!quiet&&(id==='lynx'||id==='firefly'||id==='fairMoth'||id==='fairGecko'||id==='fairOtter')){
        g.push(x1,.69+.64*force,z1,.75);
        seal(g,mark,.45,spin*.43,light,l);g.pop();
      }
    }
    g.opacity=1;
  }
  // A pet mark stays below the target's name and leaves the boss outline unobstructed.
  // All targets ignite on the same tick. The streak burns out from muzzle to tip.
  function contact(g,e,k,quiet,lean){
    const id=e.petSeal,m=emblems[id];if(!m)return;
    const [h,l]=m.color,r=e.r,force=quiet?.29:sin(PI*k),travel=quiet?.75:fast(k),spin=quiet?0:ease(k)*2.86;
    const alpha=.88*fade(k);g.opacity=alpha;
    if(e.breath){
      const dx=e.x-e.fromX,dz=e.z-e.fromZ,d=Math.hypot(dx,dz);
      if(!quiet&&d>.6){
        const head=.67+.33*fast(k*3.2),tail=ease((k-.19)*1.35),length=(head-tail)*d;
        if(length>.1){
          g.push(e.fromX,1.12,e.fromZ,0,Math.atan2(dx,dz));
          g.push(0,-.18,d*(tail+.44*(head-tail)),Math.atan2(.46,d),0,.12*sin(k*T));
          g.opacity=.63*alpha;kite(g,.132+.074*force,length*.56,'#ffda61','#fa8140',.786);
          g.pop();g.pop();
        }
      }
      g.push(e.x,.17,e.z,0,e.yaw);g.opacity=.83*alpha;
      const n=lean?3:5;
      for(let i=0;i<n;i++){
        const a=i*T/n+spin*.35;
        g.push(.51*sin(a),.14,.51*cos(a),-.88,.37+a,.12);
        kite(g,.12,.14+force*(.35+.14*(i%2)),i%2?'#ffdb79':'#ff9242','#ffef99',.52);g.pop();
      }
      g.ring(0,.02,0,r*(.63+.37*travel),.096,'#ffbc4d',0,T,12);g.pop();
    }else if(id==='fairKoi'){
      // Reel the clock hands backwards. A non-moving dial remains in reduced-motion mode.
      g.push(e.x,1.43+.26*force,e.z,.69,-.29);
      const s=.48+.21*force;
      g.ring(0,0,0,s,.091,'#7ef6f8',0,T,23);
      g.ring(0,.018,0,s*.85,.066,h,.22,5.18,17);
      for(let i=0;i<4;i++){g.push(0,0,0,0,i*PI/2);g.box(0,.024,s*.84,.063,.045,.178,light);g.pop()}
      for(let i=0;i<2;i++){
        g.push(0,0,0,0,1.7+i*2-spin*(i?.37:1.7));const a=s*(i?.53:.79);
        g.box(0,.04,.5*a,.084,.058,a,i?l:light);g.pop();
      }
      g.pop();
    }else if(id==='fairMoth'||id==='fairSeal'||id==='frostfox'||id==='owl'){
      const snow=id==='fairSeal',wing=id==='fairMoth',n=wing?8:snow?6:5;
      g.push(e.x,.19,e.z,0,spin*(snow?-.52:.19));
      g.ring(0,0,0,r,.082,id==='owl'?'#bb96ff':'#80d8ff',0,T,22);
      for(let i=0;i<n;i++){
        g.push(0,0,0,0,i*T/n);g.push(0,.12+.11*force,r*(.59+.24*travel),-.48-force*.57);
        kite(g,wing?.143:.11,.25+force*(snow?.53:.32),snow||wing?cold:h,id==='owl'?l:'#6fe2ff',.43);g.pop();g.pop();
      }
      g.pop();
    }else{
      const shield=id==='turtle'||id==='jadefox'||id==='fairPanda'||id==='fairPhoenix';
      const root=id==='fairSprig'||id==='fairSquid'||id==='fairGecko';
      g.push(e.x,.143,e.z,0,spin*.47);
      if(shield){
        g.ring(0,0,0,r,.072,h,0,T,19);
        for(let j=0;j<4;j++){
          g.push(0,.38+.21*force,0,0,j*PI*.5);g.push(0,0,min(1.05,r*.89),.96);
          seal(g,petsFX[id],.234+.1*force,0,h,l);g.pop();g.pop();
        }
      }else if(root){
        const n=id==='fairSprig'?5:3;
        for(let j=0;j<n;j++){
          g.push(0,.1,0,0,j*T/n);g.push(0,.07+.31*force,.51,-.78);
          kite(g,.14,.21+force*.51,h,l,.84);g.pop();g.pop();
        }
      }else{
        const runs=id==='fairFrog'||id==='bat'?3:2;
        for(let i=0;i<runs;i++){
          const theta=i*T/runs;
          g.ring(0,.11+.09*force,0,r*(.47+.48*travel),.086,i?h:l,theta,theta+T/runs*.79,10);
        }
        g.push(0,.28+.23*force,r*(.54+.24*travel),.52);
        seal(g,petsFX[id],.234+.046*force,spin,h,l);g.pop();
      }
      g.pop();
    }
    g.opacity=1;
  }
  return {step,petPose,pulsePet,contact,slash,line,fan,flight,equipment};
})();
globalThis.RelicFX=RelicFX;
