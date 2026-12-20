
'use strict';
// Render-only fixed-step pose cache. Never write animation state into a battle or save.
const poses=new WeakMap();
const motionFields=['run','phase','yaw','bank','lag','dash','hurt','prep','swing','cast','brake',
  'lx','ly','lz','rx','ry','rz'];
const lionFields=motionFields.concat('breath','bowed');
const heroFields=motionFields.concat('ltoe','rtoe','weight','stepLift','stride','arms','hipDrop','extension','lead','cloth','follow','spring','ear','load','release','aim','steer','heading','drawArm','reachArm','fan','raise','pitch','twist','drag','lookAt','strikeTurn','drive','counter','hipRoll','leftRock','rightRock','cushion','pelvis','chest','elbow','wrist','nod','tip','snapCast','returnCast','releaseLag','gunSeat','gunKick','gunFlash','bore','shotFrame');
const motionTau=Math.PI*2;
const cin=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=cin(n);return n*n*(3-2*n)};
const blend=(a,b,k)=>a+(b-a)*k;
const turnDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function motionPose(e,hero){
  const previous={}, viewMotion={reduced:false}, view=Object.create(e);
  const m={previous,viewMotion,view,reduced:false,fields:hero?heroFields:e.type==='boss'?lionFields:motionFields,
    freeFoot:-1,nextFoot:1,idle:0,lastLead:0,steerHold:0,steerYaw:e.yaw,strokeDuration:.33,started:false,turnSpeed:0,leadSpeed:0,aimSpeed:0,gazeSpeed:0,wasDashing:false,
    feet:hero?[{plant:false},{plant:false}]:null,
    trail:hero?[]:null,free:hero?Array.from({length:7},()=>({x:0,z:0,yaw:0,t:0})):null};
  view.motion=viewMotion;
  for(const k of m.fields)m[k]=previous[k]=k==='yaw'?e.yaw:k==='lx'?-.189:k==='rx'?.189:0;
  poses.set(e,m);return m;
}
// Advance one half-cycle per step, not one animation per frame. The free
// foot changes only on touchdown. A stance is fixed in world coordinates.
function plantFeet(m,e,dx,dz,relocate){
  const cy=Math.cos(m.yaw),sy=Math.sin(m.yaw),step=Math.hypot(dx,dz);
  const speed=cin(step*10),moving=step>.003;
  const rotation=Math.abs(m.yaw-m.previous.yaw),turning=rotation>.012;
  // Fold the stance into future landings. Never drag a support paw to its
  // new rest position while it is carrying the body.
  const form=e.style&&globalThis.TamGioi?.weaponForm?.(e.kitIds?.weapon||e.gearIds?.weapon,e.style);
  const stance=form&&globalThis.Actors?.stances?.[form];
  const idle=stance?(1-ease(m.run*2.4))*(1-m.dash):0;
  const spread=.189+(idle?(stance[0]-.189)*idle:0);
  const leadFoot=idle?stance[1]*idle:0;
  const reset=relocate||!m.ready||m.dash>.31;
  const length=.247+.525*speed;
  const tangent=dx*cy-dz*sy,forward=dx*sy+dz*cy;
  for(let i=0;i<2;i++){
    const f=m.feet[i],side=i?1:-1;
    f.restX=e.x+side*(cy*spread+sy*leadFoot);f.restZ=e.z+side*(-sy*spread+cy*leadFoot);
    if(reset){
      f.x=f.restX;f.z=f.restZ;f.y=0;f.yaw=m.yaw;
    }
    f.lastError=f.error||0;
    f.error=Math.hypot(f.restX-f.x,f.restZ-f.z);
  }
  if(reset){
    m.ready=true;m.freeFoot=-1;m.weight=0;m.idle=0;
  }else if(m.freeFoot<0){
    if(moving||turning||m.feet[m.nextFoot].error>.05){
      if(m.idle>12&&moving)m.nextFoot=1-m.lastLead;
      if(m.idle>12||!m.started){m.started=true;m.lastLead=m.nextFoot}
      m.freeFoot=m.nextFoot;
      const f=m.feet[m.freeFoot];
      f.fromX=f.x;f.fromZ=f.z;f.fromYaw=f.yaw;
      f.short=turning||Math.abs(m.drive)>.16||m.run<.25;
      f.toX=f.x;f.toZ=f.z;
      f.u=0;f.lift=(moving?.132+.086*speed:.084)*(m.reduced?.64:1);
      m.idle=0;
    }else m.idle++;
  }
  for(let i=0;i<2;i++){
    const f=m.feet[i],side=i?1:-1;
    if(i===m.freeFoot){
      const support=m.feet[1-i];
      // Accelerate through the first and pivot steps before the planted
      // foot would overextend. Never skip the entire swing on a turn.
      const remaining=step+.19*rotation;
      const urgency=support.error>support.lastError&&f.u>0?cin((support.error+remaining-.35)/.042):0;
      let rate=moving?Math.max(step/length,1/31):1/7;
      if(f.short)rate*=1.12;
      if(turning)rate=Math.max(rate,Math.min(.21,rotation*.94));
      const pace=Math.max(rate,Math.min(.55,urgency*(1-f.u)));
      f.u=cin(f.u+pace);
      if(f.u>=1-rate*.47)f.u=1;
      const u=f.u,k=ease(u),arc=Math.sin(Math.PI*u);
      // Forecast the midpoint of the next stance. The shoe sweeps past
      // the other knee before extending. Lateral lead is limited on strafes.
      const ticks=Math.min(31,Math.ceil(length/Math.max(.001,step)-1e-6));
      const ahead=moving?Math.min((ticks-1)/2,.352/step)*(1-.69*cin(rotation*5)):0;
      const sideLead=Math.max(-.063,Math.min(.063,tangent*ahead));
      // A braking foot lands closer to the body. Ease out the forecast
      // before the leg is extended to avoid a sudden change of landing point.
      const tx=f.restX+cy*sideLead+sy*forward*ahead;
      const tz=f.restZ-sy*sideLead+cy*forward*ahead;
      // Pull the heel back at toe-off and show the toe before touchdown.
      // The offset vanishes at both boundaries, leaving the contact fixed.
      const sweep=arc*.041*side;
      const settle=f.short?.83:1;
      const path=settle*(1-.64*cin(rotation*6+.84*m.brake));
      const steer=.55+.45*k;
      const lead=Math.max(0,(1-u)/rate)*path;
      f.toX=blend(f.toX,tx+lead*dx,steer);f.toZ=blend(f.toZ,tz+lead*dz,steer);
      const follow=-Math.sin(motionTau*k)*path*(m.reduced?.025:.055);
      f.x=blend(f.fromX,f.toX,k)+cy*sweep+sy*follow;
      f.z=blend(f.fromZ,f.toZ,k)-sy*sweep+cy*follow;
      f.y=f.lift*settle*Math.pow(arc,m.reduced?.62:.76)*(1.04+.081*Math.cos(Math.PI*u));f.yaw=f.fromYaw+turnDelta(m.yaw,f.fromYaw)*k;
      if(u===1){
        f.y=0;f.error=Math.hypot(f.x-f.restX,f.z-f.restZ);
        m.freeFoot=-1;m.nextFoot=1-i;
      }
    }
    f.plant=!m.reduced&&!reset&&i!==m.freeFoot;
    const px=f.x-e.x,pz=f.z-e.z;
    let x=cy*px-sy*pz,z=sy*px+cy*pz;
    // Allow a planted foot to pass just under its hip while pivoting.
    // A swing has more outward clearance than its supporting leg.
    x=side*Math.max(i===m.freeFoot?.061:.016,side*x);
    const reach=Math.hypot(x-side*spread,z);
    const radius=.401;
    if(reach>radius){x=side*spread+(x-side*spread)*radius/reach;z*=radius/reach}
    const yaw=Math.max(-1.02,Math.min(1.02,turnDelta(f.yaw,m.yaw)));
    const d=m.dash;
    // Heel first, then flat support, push off on the ball and straighten
    // as the knee comes forward. Only the swing leg clears the ground.
    const rolling=i===m.freeFoot;
    const rocker=rolling?.38*Math.cos(Math.PI*f.u)-.055:
      .18*ease((-z-.075)/.24)-.13*ease((z-.095)/.22);
    const pitch=rocker*(m.reduced?.34:1)*cin(m.run*4)*(1-d);
    if(i===0){
      m.leftRock=pitch;
      m.lx=blend(x,-.17,d);m.ly=blend(f.y,.108,d);m.lz=blend(z,.16,d);m.ltoe=yaw*(1-d);
    }else{
      m.rightRock=pitch;
      m.rx=blend(x,.17,d);m.ry=blend(f.y,.052,d);m.rz=blend(z,-.212,d);m.rtoe=yaw*(1-d);
    }
  }
  // Transfer weight onto the supporting hip. Mid-stance is taller than contact.
  const swing=m.freeFoot<0?null:m.feet[m.freeFoot];
  const phase=swing?swing.u:1;
  const support=m.freeFoot===0?1:-1;
  const transfer=swing?support*Math.sin(Math.PI*(phase+.105)):0;
  const load=transfer*(.52+.48*cin(speed*1.5))*(1-m.dash);
  m.weight=blend(m.weight,load,.46);
  const press=(1-ease((phase-.01)/.36))+.45*ease((phase-.78)/.22);
  m.cushion=blend(m.cushion,cin(m.run*3)*press*(m.reduced?.011:.047),.58);
  m.stepLift=blend(m.stepLift,Math.max(m.ly,m.ry),.57);
  m.stride=blend(m.stride,(m.rz-m.lz)*1.53,.55);
  m.arms=blend(m.arms,m.stride,.45);
  m.extension=blend(m.extension,.145*cin(m.run*3.4)*(1-m.dash),.23);
  m.hipDrop=blend(m.hipDrop,.043*speed*speed,.32);
  // Proximal joints lead distal joints. Preserve the walking rhythm under a cast.
  const amount=m.reduced?.19:1;
  m.pelvis=blend(m.pelvis,amount*m.stride,.62);
  m.chest=blend(m.chest,m.pelvis,.53);
  m.elbow=blend(m.elbow,m.chest,.47);
  m.wrist=blend(m.wrist,m.elbow,.43);
  m.nod=blend(m.nod,m.cushion-.16*m.stepLift,.31);
  m.tip=blend(m.tip,m.hipRoll+.54*m.cloth,.21);
}

// Layer a short gesture on the upper body only. Capture the direction at release:
// targeted talents can change gameplay yaw for just one tick.
function gesture(m,e,layered,manual){
  const u=cin(1-(e.cast||0)),k=globalThis.TamGioi?.arts[e.skill]?.pose||e.skill;
  if(e.cast>0 && (!m.casting||e.cast>m.lastCast))m.target=e.yaw;
  m.casting=e.cast>0;m.lastCast=e.cast;
  const thrust=k==='gale',high=k==='meteor'||k==='storm',wide=k==='ice'||k==='bloom',shield=k==='mirror';
  const gather=ease(u/.16)*(1-ease((u-.16)/.14));
  const release=ease((u-.145)/.158)*(1-ease((u-.32)/.565));
  const finish=ease((u-.26)/.24)*(1-ease((u-.53)/.47));
  const amount=(m.reduced?.54:1)*(1-.83*m.dash);
  // Different attack and recovery envelopes let the weapon finish after the shoulder.
  m.snapCast=amount*ease((u-.16)/.144)*(1-ease((u-.31)/.24));
  m.returnCast=amount*ease((u-.38)/.20)*(1-ease((u-.63)/.37));
  m.releaseLag=blend(m.releaseLag,m.snapCast,.36);
  const action=amount*release*(k==='bloom'?.79:1);
  // Drop the casting hand to call down a meteor; storm keeps it raised.
  const plant=e.skill==='mine',drop=k==='meteor'?finish*amount:plant?release*amount*.62:0;
  m.drawArm=amount*gather*1.13;
  m.reachArm=.085*m.snapCast-.048*m.returnCast+.15*drop+action*(thrust?.33:high?.095:wide?.13:shield?.19:.26);
  m.fan=action*(wide?.226:shield?-.115:thrust?-.058:.064);
  m.raise=(plant?-.39:-.18)*drop+amount*((high?.36:wide?.105:thrust?-.052:.046)*release+(high?.125:.055)*gather-.052*finish);
  m.pitch=blend(m.pitch,.63*drop+amount*((high?-.53:thrust?.58:wide?.24:shield?.09:.42)*release-.19*gather+.17*finish),.61);
  m.twist=blend(m.twist,amount*((wide?.18:.27)*gather-(thrust?.37:high?.21:wide?.09:.26)*release-.11*finish),.62);
  m.drag=blend(m.drag,m.twist,.235);
  const directional=m.casting&&(thrust||k==='meteor'||!!globalThis.TamGioi?.arts[e.skill]?.aim);
  // Latch the direction used by the swing, never the continuous auto-aim
  // between hits. Keep the support leg on its own heading. Unwrap the rear
  // seam on the same shoulder and let go early on a deliberate stick reversal.
  if(e.swing===1){
    m.cutFrom=m.steerYaw;
    const relative=manual?turnDelta(e.yaw,m.cutFrom):0;
    if(Math.abs(relative)<2.84||!m.cutSide)m.cutSide=relative<0?-1:1;
    m.cutArc=m.cutSide*Math.abs(relative);
  }
  // Orient the stock and barrel to the actual round at discharge. This is a
  // visual latch only: the projectile, cooldown and steering clock stay in Battle.
  const family=e.style?.family;
  if(family==='bamboo'||family==='bow'||family==='crossbow'){
    const cannon=family==='bamboo',bow=family==='bow';
    const bias=bow?-.96:cannon?.59:.53;
    if(e.swing===1){
      m.bore=m.previous.bore=m.yaw+turnDelta(e.yaw+bias,m.yaw)-bias;
      m.previous.shotFrame=0;
    }
    // A complete wind-up, release and recovery stays inside the shortest
    // possible shot interval. A newly spawned projectile keeps its own yaw.
    const age=e.swing>0?(1-e.swing)*.33+1/60:1;
    m.shotFrame=age*60;
    m.gunSeat=ease(age/(4/60))*(1-ease((age-.107)/.123));
    m.gunKick=ease((age-(cannon?.067:.043))/.044)*(1-ease((age-.096)/.119))*(m.reduced?.25:1);
    m.gunFlash=!cannon||m.reduced?0:ease((age-.051)/.016)*(1-ease((age-.084)/.031));
    // The touch reticle tells the arms where to aim. Only Battle can loose
    // the arrow. A cancelled drag merely lowers the bow, without a dry fire.
    if(bow){
      const sight=globalThis.skillTouch?.active;
      const focus=sight?.b?.p===e&&sight.art?.key==='rail'&&!e.dashing;
      const release=e.skill==='rail'&&e.cast===1;
      if(release)m.looseTick=1;
      else if(m.looseTick)m.looseTick=m.looseTick<11?m.looseTick+1:0;
      if(e.swing===1||e.dashing)m.looseTick=0;
      if(m.looseTick||focus&&e.swing<=.42){
        const yaw=m.looseTick?m.target:sight.aim.yaw;
        // Interpolate the shortest arc even when dragging across the rear seam.
        const target=m.yaw+turnDelta(yaw+bias,m.yaw)-bias;
        if(!m.aiming&&!m.looseTick||release&&!m.aiming)m.previous.bore=target;
        const arc=turnDelta(target,m.previous.bore);
        m.previous.bore=target-arc;
        m.bore=m.looseTick?target:m.previous.bore+arc*.6;
        if(m.looseTick){
          const j=m.looseTick;
          m.gunSeat=1-ease((j-3)/8);m.shotFrame=4+j;
          if(j===1)m.previous.shotFrame=4;
          m.gunKick=(m.reduced?.14:.76)*ease(j/2)*(1-ease((j-2)/6));
        }else{
          m.gunSeat=Math.min(1,m.previous.gunSeat+.099);
          m.previous.shotFrame=m.shotFrame=4;
          m.gunKick=0;
        }
      }else if(m.aiming&&!e.swing){
        m.gunSeat=Math.max(0,m.previous.gunSeat-.14);
        m.previous.shotFrame=m.shotFrame=60;
      }
      m.aiming=!!(focus||!m.looseTick&&m.aiming&&m.gunSeat>0&&!e.swing);
    }
  }
  let reach=0;
  if(manual&&m.cutArc&&e.swing>0&&!directional){
    const pivot=turnDelta(m.steerYaw,m.cutFrom),arc=m.cutArc-pivot;
    const age=(1-e.swing)*.33+1/60;
    const end=Math.min(.238,m.strokeDuration*.86);
    const peak=Math.min(.074,end*.38);
    const contact=ease(age/peak)*(1-ease((age-peak*1.31)/(end-peak*1.31)));
    const yaw=Math.min(2.69,Math.abs(arc)*.93);
    reach=Math.sign(arc)*yaw*contact*(1-ease((Math.abs(pivot)-.48)/1.08))*
      (m.reduced?.94:1)*(1-m.dash);
  }
  m.strikeTurn+=Math.max(-.72,Math.min(.72,reach-m.strikeTurn));
  // A short glance is enough for minor corrections within the front arc.
  const angle=turnDelta(directional?m.target:e.yaw,manual?m.steerYaw:m.yaw);
  const strength=directional?ease(u/.18)*(1-ease((u-.44)/.49)):
    layered&&e.swing>0?ease(e.swing*3):0;
  // Hold the chosen side through the +/-pi seam while looking behind.
  const side=Math.abs(angle)>2.85&&Math.abs(m.aim)>.1?Math.sign(m.aim):Math.sign(angle);
  const glance=manual&&!directional;
  const weight=glance?.18*Math.max(0,Math.cos(angle))*(1-ease(m.swing/.42)):1;
  const goal=side*Math.min(1.13,Math.abs(angle))*strength*amount*weight;
  // Carry angular velocity across cast, aim change and recovery. Residual
  // orientation decays on the fixed visual clock without filtering raw input.
  m.aimSpeed=Math.max(-.165,Math.min(.165,.36*m.aimSpeed+.22*(goal-m.aim)));
  m.aim+=m.aimSpeed;
  m.gazeSpeed=.31*m.gazeSpeed+.31*(goal-m.lookAt);
  m.lookAt+=m.gazeSpeed;
}
function motionStep(b,attacking,reduced,moveX=0,moveZ=0,stickDown=false){
  function update(e,hero){
    const rawX=e.x-e.px,rawZ=e.z-e.pz,length=Math.hypot(rawX,rawZ);
    const relocate=length>.44||!Number.isFinite(length);
    const m=(!relocate&&poses.get(e))||motionPose(e,hero);
    const oldRun=m.run;
    const dx=relocate?0:rawX,dz=relocate?0:rawZ,dist=relocate?0:length;
    const speed=e.speed||0;
    // Hold the last bearing briefly while a thumb crosses the dead zone.
    // Let go, dash or teleport and the cached input expires immediately.
    if(hero){
      if(relocate||e.dashing||!(attacking||e.swing>0))m.steerHold=0;
      else if(moveX*moveX+moveZ*moveZ>.01){m.steerYaw=Math.atan2(moveX,moveZ);m.steerHold=5}
      else m.steerHold=stickDown?Math.max(0,m.steerHold-1):0;
    }
    const steering=hero&&m.steerHold>0;
    const layered=steering||(hero&&!e.dashing&&dist>.003&&(e.cast>0||e.swing>0||attacking));
    const baseYaw=steering?m.steerYaw:layered?Math.atan2(dx,dz):e.yaw;
    const facing=turnDelta(baseYaw,m.yaw);
    for(const k of m.fields)m.previous[k]=m[k];
    m.reduced=!!reduced;
    if(hero){
      const quick=e.dashing||(!layered&&(e.swing>.84));
      const limit=quick?Math.max(.42,.54*Math.abs(facing)):
        steering?Math.min(.51,.22+.16*Math.abs(facing)):.195+.064*m.run;
      const rate=Math.max(-limit,Math.min(limit,facing*(quick?.62:.38)));
      m.turnSpeed=blend(m.turnSpeed,rate,quick?.82:.61);
      if(m.turnSpeed*facing<0)m.turnSpeed=0;
      if(Math.abs(m.turnSpeed)>Math.abs(facing))m.turnSpeed=facing;
      m.yaw+=relocate?facing:m.turnSpeed;
    }else{
      const limit=e.wind>.44?Math.max(.47,Math.abs(facing)-.14):.26;
      m.yaw+=relocate||reduced?facing:Math.sign(facing)*Math.min(Math.abs(facing),limit);
    }
    const target=dist<.002?0:e.dashing?Math.min(speed,.52):speed;
    m.run=blend(m.run,target,target>m.run?.23:.21);
    const boss=e.type==='boss',rate=boss?11.1:e.type==='slime'?17.4:17.2;
    // Keep distance phase for cloth and tail. Foot contacts use ground anchors.
    if(dist>.002)m.phase+=hero?Math.min(1.12,dist*8.2)*(e.dashing?.34:1):Math.min(rate/60,dist*(boss?2.8:3.4));
    m.bank=reduced?0:Math.max(-1,Math.min(1,hero?m.bank*.69+m.turnSpeed*(.47+.57*m.run):m.bank*.76+facing*m.run*.85));
    m.lag=reduced?0:blend(m.lag,m.bank,.16);
    m.brake=reduced?0:Math.max(m.brake*.81,cin((oldRun-target)*1.35));
    const dash=e.dashing?1:0;
    m.dash=blend(m.dash,dash,dash?.48:.30);
    m.hurt=cin((e.hit||0)/.18);
    // Match the visual recovery to the next possible combo contact. Fast
    // weapons otherwise cut the previous swing off mid-arc on every attack.
    if(hero&&e.swing===1)m.strokeDuration=Math.max(.1,Math.min(.33,e.attackCd||.33));
    m.swing=e.swing>0?(hero?cin((1-e.swing)*.33/m.strokeDuration):1-e.swing):0;
    m.cast=blend(m.cast,e.cast>0?Math.sin(Math.PI*e.cast):0,.56);
    const anticipation=e.weapon==='hammer'?.195:e.weapon==='staff'?.145:.16;
    m.prep=hero&&attacking&&e.attackCd>0&&e.attackCd<anticipation?ease(1-e.attackCd/anticipation):0;
    if(!hero){
      if(boss){
        const lantern=e.plan?.name==='blackout'||e.plan?.name==='dim';
        const pressure=lantern?ease((e.wind-.08)/.77):0;
        // Keep the final puff through the loose, then deflate. The opening
        // belongs to the battle timer, even after loading mid-counter.
        m.breath=lantern?pressure:reduced?0:m.breath*.63;
        const counter=b.map===3&&b.counter>0;
        m.bowed=counter?(reduced?1:Math.min(1,m.bowed+.116)):Math.max(0,m.bowed-.089);
      }
      return;
    }
    // Body leads the pivot. Cloth, ears and the free arm settle on different beats.
    m.steer=blend(m.steer,steering?1:0,steering?.62:.32);
    const residual=turnDelta(baseYaw,m.yaw);
    m.heading=steering?Math.max(-.84,Math.min(.84,residual)):m.heading*.54;
    const scale=reduced?0:1;
    const leanTarget=scale*Math.max(-.47,Math.min(.47,turnDelta(baseYaw,m.yaw)));
    m.leadSpeed=scale*(.34*m.leadSpeed+.29*(leanTarget-m.lead));
    m.lead=scale*(m.lead+m.leadSpeed);
    m.cloth=blend(m.cloth,m.lag,.21)*scale;
    m.follow=blend(m.follow,m.run+.38*m.dash,.24);
    // Spring the chest over the support leg. Shoulder swing follows the pelvis
    // with a slower return on braking so a direction change doesn't snap the wrists.
    m.drive=blend(m.drive,scale*(target-oldRun)*(1-m.dash),.24);
    m.counter=blend(m.counter,scale*m.stride,.29);
    m.hipRoll=blend(m.hipRoll,scale*m.weight,.36);
    m.ear=scale*blend(m.ear,m.hurt*.45+m.dash*.24+m.brake*.18,.4);
    m.spring=m.wasDashing&&!e.dashing?1:m.spring*.72;m.wasDashing=e.dashing;
    m.load=blend(m.load,m.prep,m.prep>m.load?.8:.52);
    m.release=blend(m.release,cin((m.hurt-m.previous.hurt)*3),.62);
    gesture(m,e,layered,steering);
    plantFeet(m,e,dx,dz,relocate);
    if(relocate){
      m.aimSpeed=m.gazeSpeed=m.leadSpeed=m.turnSpeed=m.bank=m.lag=m.cloth=m.strikeTurn=m.cutArc=m.aim=m.lookAt=m.steer=m.heading=0;
      for(const k of m.fields)m.previous[k]=m[k];
    }
    const trail=m.trail,free=m.free;
    if(reduced||relocate||b.time<(trail.at(-1)?.t??0)){while(trail.length)free.push(trail.pop())}
    else{
      while(trail.length&&b.time-trail[0].t>.145)free.push(trail.shift());
      if(e.dashing&&dist>.025){
        const sample=free.pop()||trail.shift();
        sample.x=e.x;sample.z=e.z;sample.yaw=m.yaw;sample.t=b.time;
        trail.push(sample);
      }
    }
  }
  globalThis.RelicFX?.step(b);
  update(b.p,true);
  for(const e of b.enemies)update(e,false);
}
// Invalidate interpolation history on pause/resume, without touching serialised actors.
function syncPoseHistory(b){
  if(!b)return;
  const sync=e=>{
    let m=poses.get(e);
    if(!m&&e===b.p){
      m=motionPose(e,true);
      plantFeet(m,e,0,0,true);
    }
    if(m)for(const k of m.fields)m.previous[k]=m[k];
  };
  sync(b.p);for(const e of b.enemies)sync(e);
}
function motionFacing(e,a,reduced=false){
  const m=poses.get(e);
  if(reduced&&!m?.feet)return e.pyaw+turnDelta(e.yaw,e.pyaw)*a;
  if(!m)return e.pyaw+turnDelta(e.yaw,e.pyaw)*a;
  return blend(m.previous.yaw,m.yaw,a);
}
// Interpolate planted shoes in world space, then express them in the current
// pelvis frame. Linear interpolation in a rotating frame draws a chord on turns.
function pivotFoot(m,q,a,x,z){
  const old=m.previous,da=q.yaw-old.yaw,db=q.yaw-m.yaw;
  const c0=Math.cos(da),s0=Math.sin(da),c1=Math.cos(db),s1=Math.sin(db);
  q[x]=blend(c0*old[x]-s0*old[z],c1*m[x]-s1*m[z],a);
  q[z]=blend(s0*old[x]+c0*old[z],s1*m[x]+c1*m[z],a);
}
function animated(e,a,skin,reduced){
  const m=poses.get(e);
  if(!m)return skin===undefined?e:{...e,skin};
  const motion=m.viewMotion;
  motion.reduced=reduced??m.reduced;
  for(const k of m.fields){
    if(k==='swing'&&m.swing<m.previous.swing)motion[k]=m.swing;
    else motion[k]=blend(m.previous[k],m[k],a);
  }
  if(m.feet&&a>0&&a<1&&Math.abs(m.previous.yaw-m.yaw)>.0001){
    pivotFoot(m,motion,a,'lx','lz');pivotFoot(m,motion,a,'rx','rz');
  }
  if(skin!==undefined)m.view.skin=skin;
  return m.view;
}
function dashTrail(g,p,t){
  const points=poses.get(p)?.trail;
  if(!points)return;
  for(let i=1;i<points.length;i++){
    const o=points[i],k=cin(1-(t-o.t)/.145);
    if(k<=.04)continue;
    g.opacity=.62*k;
    g.push(o.x,.29+k*.37,o.z,0,o.yaw,0);
    g.box(-.47,.01,-.08,.08*k,.11*k,.42,'#67fff4');
    g.box(.47,.14,-.08,.07*k,.10*k,.37,'#ffd872');
    g.pop();
  }
  g.opacity=1;
}

// One reusable pose for the lobby. Feet stay planted while weight and gaze change.
function restBeat(t,a,b,c,d){
  return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
}
function restPose(m,t,quiet,tap,side){
  const v=quiet?0:1;
  // A long, asymmetric sequence: settle, notice something, listen, glance
  // down, stretch, then return to neutral. Smooth endpoints span the seam.
  const beat=t%19.6;
  const listen=restBeat(beat,.12,1.08,2.19,3.58);
  const peek=restBeat(beat,3.76,4.42,5.72,6.96);
  const settle=restBeat(beat,7.44,8.68,10.66,11.69);
  const stretch=restBeat(beat,12.7,13.96,14.76,16.35);
  const reset=restBeat(beat,16.59,17.15,17.52,18.96);
  const sway=.89*listen-.79*peek-.53*settle+.71*stretch-.19*reset;
  const breath=Math.sin(2.03*t+.27*Math.sin(.71*t));
  const interest=ease(tap/.27)*(1-ease((tap-.67)/.97))*side*v;
  const glance=v*(restBeat(beat,.05,.46,1.73,2.99)-.84*restBeat(beat,3.55,4.14,5.36,6.59));
  m.glanceDown=v*(.13*peek-.082*listen-.18*stretch+.062*reset);
  m.restReach=v*(.41*stretch+.09*listen+.16*peek);
  m.restEar=v*(.29*restBeat(beat,.5,.73,.88,1.32)+.17*restBeat(beat,4.14,4.36,4.83,5.4));
  m.hipDrop=v*(.031*peek+.024*settle+.029*reset);
  m.reduced=quiet;m.lx=-.206;m.rx=.206;m.lz=.042;m.rz=-.035;
  m.shift=.067*sway*v;
  m.breath=(quiet?.004:.021)*(breath+.18*Math.sin(t*4.06-.9));
  m.pivot=v*(.13*sway+.11*glance)+.115*interest;
  m.lean=(.016*breath+.104*peek-.096*stretch)*v+.044*Math.abs(interest);
  m.arms=v*(.14*Math.sin(2.03*t-.42)-.21*sway+.32*interest);
  m.look=.34*interest+v*(.36*glance+.096*settle-.08*reset);
  m.tail=v*(.23*Math.sin(t*1.23-.62)-.33*sway-.16*glance-.24*interest);
  m.ear=v*(.11*Math.sin(t*2.03-.73)+.09*glance+.16*Math.abs(interest));
  const cycle=(t+.24*Math.sin(t*.84))%13.9;
  const dt=Math.min(Math.abs(cycle-2.8),Math.abs(cycle-6.46),Math.abs(cycle-6.83),Math.abs(cycle-11.74));
  m.blink=1-ease((dt-.019)/.084);
  return m;
}
