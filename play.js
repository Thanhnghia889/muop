'use strict';

const bindings={KeyQ:'petSkill',Digit1:'skill',Digit2:'cast1',Digit3:'cast2',KeyE:'light',KeyJ:'attack',KeyK:'skill',Space:'dash'};
const audioEvents={thread:'attack',inkPath:'dash',parasol:'guard',slash:'attack',hit:'hit',block:'guard',dash:'dash',fire:'skill',storm:'skill',ice:'skill',gale:'dash',bloom:'relight',meteor:'skill',mirror:'guard'};
function down(action){
  if(action==='skill'||action==='dash'||action==='attack')command[action]=true;
  if(action==='petSkill'&&battle?.pet&&petSkills[battle.p.petId])command.petSkill=true;
  if(action==='skill'||action?.startsWith('cast')){command.skill=true;command.slot=action==='skill'?0:+action.at(-1);delete command.aim}
  if(action)$('#'+action)?.classList.add('held');
}
window.addEventListener('keydown',e=>{
  if(e.repeat||portrait.matches)return;
  if(e.code==='Escape'||e.key==='Escape'){if(back())e.preventDefault();return}
  if(mode==='choice'&&$('#draft')&&/^Digit[123]$/.test(e.code)){pick(+e.code.at(-1)-1);return}
  if(mode!=='fight')return;
  if(battle.collecting&&e.code==='Enter'){e.preventDefault();askFinish();return}
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
  keys.add(e.code);
  down(bindings[e.code]);
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);
  if(bindings[e.code])$('#'+bindings[e.code])?.classList.remove('held');
});
function joystick(e){
  const r=$('#joystick').getBoundingClientRect();
  const x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2;
  const m=Math.max(r.width*.35,Math.hypot(x,z));
  joy.x=x/m;joy.z=z/m;
  $('#nub').style.transform='translate('+joy.x*r.width*.32+'px,'+joy.z*r.height*.32+'px)';
}
// Keep the skill finger separate from steering, basic attacks and the lantern.
globalThis.skillTouch=(()=>{
  const tip=$('#skillTip'),dial=$('#castDial'),hint=$('#castHint'),hold=5000;
  let q=null;
  const help={line:'Kéo theo đường bắn',fan:'Kéo để xoay quạt',sweep:'Kéo theo hướng quét',
    rear:'Kéo về phía muốn chém sau lưng',dash:'Kéo để chọn hướng lướt',cross:'Kéo để xoay hai đường',
    ground:'Kéo xa để đặt vùng xa hơn',target:'Kéo về nhóm địch muốn đánh'};
  function reset(){
    if(!q)return;
    clearTimeout(q.timer);clearTimeout(q.hintTimer);fingers.delete(q.id);
    hint.classList.remove('hold');$('#hud').classList.remove('reading','sighting');
    q.button.classList.remove('held');q.button.removeAttribute('aria-describedby');
    q=null;tip.hidden=dial.hidden=hint.hidden=true;
  }
  function inspect(t){
    if(q!==t||t.moved||mode!=='fight'||battle!==t.b||battle.collecting)return;
    const remain=hold-(performance.now()-t.start);
    if(remain>0){t.timer=setTimeout(()=>inspect(t),Math.ceil(remain));return}
    t.reading=true;
    const a=t.art,p=battle.p,slot=p.deck[t.slot];
    if(a){
      const power=Math.round(a.power*(1+.2*(slot.rank-1))*100),cd=+battle.skillDelay(slot).toFixed(2);
      const note=synergy(a.key),method=a.key==='mine'?'Chạm đặt tại chân · Kéo để ngắm':help[a.aim]||'Tung tại vị trí Mướp';
      tip.innerHTML='<header>'+skillGlyph(a)+'<b>'+a.name+' · Cấp '+slot.rank+'</b></header>'+
        '<strong>'+power+'% công · '+a.r+' m · '+battle.skillCost(slot)+' Ki · '+cd+'s</strong>'+
        '<div>'+a.note+(note?' '+note+'.':'')+'</div><small>'+method+' · Thả để đóng</small>';
    }else{
      const id=p.petId,move=petSkills[id];
      tip.innerHTML='<header>'+gearIcon(id)+'<b>'+move[0]+' · '+move[1]+'s</b></header>'+
        '<div>'+items[id][3].replace(petLabel(id)+' · ','')+'</div><small>'+move[2]+' · Thả để đóng</small>';
    }
    hint.hidden=true;$('#hud').classList.remove('sighting');
    $('#hud').classList.add('reading');
    tip.style.top=($('#life').getBoundingClientRect().bottom+5)+'px';
    t.button.setAttribute('aria-describedby','skillTip');tip.hidden=false;
  }
  function start(e,b){
    if(q||battle.collecting)return;
    const slot=b.id==='petSkill'?-1:b.id==='skill'?0:+b.id.at(-1);
    const art=slot<0?null:arts[battle.p.deck[slot]?.id];
    if(slot<0?!petSkills[battle.p.petId]:!art)return;
    const t=q={id:e.pointerId,button:b,slot,art,b:battle,start:performance.now(),stamp:e.timeStamp,
      x:e.clientX,y:e.clientY,radius:Math.max(28,Math.min(62,b.offsetWidth*.9))};
    b.classList.add('held');fingers.set(t.id,b.id);
    t.hintTimer=setTimeout(()=>{
      if(q!==t||t.moved||t.reading)return;
      hint.textContent=t.art?.aim?'Kéo để ngắm · Giữ 5s để xem':'Giữ 5s để xem mô tả';
      hint.classList.add('hold');hint.hidden=false;$('#hud').classList.add('sighting');
    },650);
    t.timer=setTimeout(()=>inspect(t),hold);
  }
  function move(e){
    if(!q||q.id!==e.pointerId||q.reading)return;
    const dx=e.clientX-q.x,dy=e.clientY-q.y,d=Math.hypot(dx,dy);
    if(!q.moved&&d<9)return;
    if(!q.moved){
      q.moved=true;clearTimeout(q.timer);clearTimeout(q.hintTimer);
      hint.classList.remove('hold');$('#hud').classList.add('sighting');
      dial.style.left=q.x+'px';dial.style.top=q.y+'px';
      dial.style.width=dial.style.height=2*q.radius+'px';
      dial.hidden=hint.hidden=false;
    }
    const ready=q.art?.aim&&d>=7;
    q.aim=null;
    if(ready){
      // Invert the same camera projection used to paint the ground.
      const vertical=dy/Math.sin(GROUND_PITCH),c=Math.cos(ISO),s=Math.sin(ISO);
      const yaw=Math.atan2(dx*c+vertical*s,vertical*c-dx*s);
      // Even a button against the bottom edge can reach maximum range.
      const edgeX=(dx>0?innerWidth-q.x:q.x)*d/(Math.abs(dx)||.001);
      const edgeY=(dy>0?innerHeight-q.y:q.y)*d/(Math.abs(dy)||.001);
      const reach=Math.max(10,Math.min(q.radius,edgeX-4,edgeY-4));
      q.aim={yaw,power:Math.min(1,Math.max(.02,(d-7)/(reach-7)))};
    }
    dial.classList.toggle('cancel',!ready);
    const f=ready?Math.min(1,q.radius/d):0;
    dial.firstChild.style.transform='translate('+dx*f+'px,'+dy*f+'px)';
    const label=ready?'Thả để dùng · Kéo về tâm để hủy':'Thả để hủy';
    if(hint.textContent!==label)hint.textContent=label;
  }
  function end(e){
    if(!q||q.id!==e.pointerId)return;
    const t=q;
    if(e.type==='pointerup'&&mode==='fight'&&t.b===battle&&!battle.collecting&&!t.reading){
      const held=!t.moved&&Math.max(e.timeStamp-t.stamp,performance.now()-t.start)>=hold;
      if(!held){
        move(e);
        if(!t.moved||t.aim){
          down(t.button.id);
          if(t.aim)command.aim=t.aim;
        }
      }
    }
    reset();
  }
  return {start,move,end,reset,get active(){return q?.aim?q:null}};
})();
$('#hud').addEventListener('pointerdown',e=>{
  if(mode!=='fight'||e.button!==0)return;
  const b=e.target.closest('[data-hold],#joystick');
  if(!b)return;
  e.preventDefault();sound.unlock();b.setPointerCapture(e.pointerId);
  if(b.id==='joystick'){joy.id=e.pointerId;joystick(e)}
  else if(b.matches('.artKey,.petKey'))skillTouch.start(e,b);
  else{fingers.set(e.pointerId,b.id);down(b.id)}
});
$('#hud').addEventListener('pointermove',e=>{
  if(joy.id===e.pointerId)joystick(e);
  else skillTouch.move(e);
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('#hud').addEventListener(name,e=>{
  if(joy.id===e.pointerId){joy.id=null;joy.x=joy.z=0;$('#nub').style.transform=''}
  skillTouch.end(e);
  const k=fingers.get(e.pointerId);
  if(k){fingers.delete(e.pointerId);$('#'+k)?.classList.remove('held')}
});
window.addEventListener('pointerdown',e=>{
  if(mode==='home'){
    scene.tapTime=lobbyTime;
    scene.side=Math.max(-1,Math.min(1,(e.clientX/innerWidth-.56)*3.8));
    const target=e.target instanceof Element?e.target:null;
    if(!target?.closest('button,input,select,[role=dialog]')&&e.clientX>=innerWidth*.36&&e.clientX<=innerWidth*.86&&e.clientY>=innerHeight*.12&&e.clientY<=innerHeight*.91){
      lobbyDrag=e.pointerId;lobbyDragX=e.clientX;target?.setPointerCapture?.(e.pointerId);e.preventDefault();
    }
  }
});
window.addEventListener('pointermove',e=>{
  if(mode!=='home'||lobbyDrag!==e.pointerId)return;
  const dx=e.clientX-lobbyDragX;lobbyDragX=e.clientX;
  const turn=scene.previewYaw+dx*.012;
  scene.previewYaw=((turn+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  scene.side=Math.max(-1,Math.min(1,dx*.055));
});
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(lobbyDrag===e.pointerId)lobbyDrag=null});
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('pagehide',()=>{skillTouch.reset();if(mode==='fight')checkpoint()});
window.addEventListener('blur',()=>{last=due=null;if(mode==='fight')pause();else if(mode==='artSample')artShow.suspend();});
document.addEventListener('visibilitychange',()=>{last=due=null;resetFrameCounter();if(document.hidden&&mode==='fight')pause();else if(document.hidden&&mode==='artSample')artShow.suspend();});
function stepGame(){
  if(portrait.matches||mode!=='fight')return;
  const dir=(k,d)=>Number(keys.has(k)||keys.has(d));
  let u=joy.x+dir('ArrowRight','KeyD')-dir('ArrowLeft','KeyA');
  let v=joy.z+dir('ArrowDown','KeyS')-dir('ArrowUp','KeyW');
  const scale=Math.max(1,Math.hypot(u,v));u/=scale;v/=scale;
  const c=Math.cos(ISO),h=Math.sin(ISO),touch=[...fingers.values()];
  const waveBefore=battle.wave,killsBefore=battle.kills;
  const dark=battle.dark;
  const lastPlan=battle.variant&&battle.enemies.find(e=>e.type==='boss')?.plan;
  const moveX=u*c+v*h,moveZ=v*c-u*h;
  if(battle.collecting){
    battle.walkLoot(moveX,moveZ);command={};
    motionStep(battle,false,scene.reduced,moveX,moveZ,joy.id!=null);
    scene.follow(battle.p,battle);collectNearby();
    if(battle.collecting&&battle.lootTicks>=lootLimit)finishVictory();
    else if(battle.collecting&&battle.lootTicks%60===0)checkpoint();
    return;
  }
  battle.step({steering:joy.id!=null,light:keys.has('KeyE')||touch.includes('light'),x:moveX,z:moveZ,attack:keys.has('KeyJ')||touch.includes('attack'),
    ...command});
  if(command.petSkill&&battle.pet&&petSkills[battle.p.petId]){
    const move=petSkills[battle.p.petId],ok=battle.pet.signal?.tick===battle.ticks&&battle.pet.signal.mode==='cast';
    if(ok||!battle.petCooldown()){
      if(ok)sound.play('pet');
      cue(ok?move[0]:battle.dark&&battle.chargingLamp>=0?'Thả nút thắp để gọi pet':move[2]);
    }
  }
  if(battle.variant&&battle.wave===10){
    const plan=battle.enemies.find(e=>e.type==='boss')?.plan;
    if(plan&&plan!==lastPlan)sound.play(battle.variant==='kiln'?'anvil':'lantern');
  }
  if(battle.wave!==waveBefore)cleared(waveBefore);
  if(battle.kills>killsBefore&&battle.lastFallen?.wave===battle.wave)firstDrop();
  const excursion=!battle.training&&globalThis.SecretTrail?.tick(battle);
  if(excursion==='reward'){
    dropLoot({gold:60},SecretTrail.routes[battle.map].chest,'trail');checkpoint();
  }else if(excursion==='step'){checkpoint();sound.play('relight')}
  motionStep(battle,keys.has('KeyJ')||touch.includes('attack'),scene.reduced,moveX,moveZ,joy.id!=null);
  if(battle.dark!==dark)sound.play(battle.dark?'wind':'relight');
  command={};scene.follow(battle.p,battle);
  for(const fx of battle.effects){
    if(fx.life<fx.maxLife-.017||heard.has(fx))continue;
    heard.add(fx);
    if(fx.type==='noTarget'){cue('Không có mục tiêu trong tầm');continue}
    if(fx.skill==='mine'){sound.play(fx.phase==='place'?'armBomb':'blast');continue}
    if(fx.petSeal){
      if(!fx.breath&&!petSkills[fx.petSeal])sound.play('familiar');
    }else if(fx.pair)sound.play(fx.type==='storm'?'moon':'crystal');
    else if(audioEvents[fx.type])sound.play(fx.hostile?'hurt':audioEvents[fx.type]);
  }
  if(battle.state==='won'){cleared(10);return}
  collectNearby();
  if(battle.ticks%300===0)checkpoint();
  if(battle.state!=='fight'){
    checkpoint();
    if(battle.state==='choice')choice();else if(battle.state==='lost')lost();
  }
}
const heard=new WeakSet();
function meter(root,i,label,value,max,color){
  let row=root.children[i];
  if(!row){
    row=document.createElement('div');row.className='meter';row.setAttribute('role','meter');
    const fill=document.createElement('i'),text=document.createElement('b');
    fill.style.background=color;text.append(document.createElement('span'),document.createElement('span'));
    row.append(fill,text);root.append(row);
  }
  const n=Math.ceil(value);
  if(row.lastValue===n&&row.maxValue===max&&row.label===label)return;
  const text=row.lastChild,ratio=clip(n/max);
  if(row.label!==label){
    row.setAttribute('aria-label',label);
    // Retain the full XP label for speech at the narrowest size.
    text.firstChild.textContent=i===2?label.replace(' · XP',''):label;
    if(i===2)text.firstChild.className='levelName';
  }
  if(row.maxValue!==max)row.setAttribute('aria-valuemax',max);
  row.lastValue=n;row.maxValue=max;row.label=label;
  row.setAttribute('aria-valuenow',Math.max(0,Math.min(n,max)));
  row.firstChild.style.width=(ratio*100).toFixed(2)+'%';
  text.lastChild.textContent=n+'/'+max;
  if(!i&&root.id==='life')row.classList.toggle('low',ratio<=.25);
}
function hud(){
  const b=battle,p=b.p,life=$('#life');
  meter(life,0,'HP',p.hp,p.maxHp,'#eb4952');
  meter(life,1,'Ki',p.ki,p.maxKi,'#208ec6');
  meter(life,2,'Cấp '+b.level+' · XP',b.xp,b.xpNext,'#159875');
  const wave=b.collecting?'Nhặt đồ · '+lootSeconds(b)+'s · '+b.bossTaken+'/'+b.bossTotal:b.training?"Tập · "+b.report.total+" sát thương":b.wave===10?clock(b.time)+'/10:00':clock(b.time)+' / 10:00'+(b.kills?' · '+b.kills+' hạ':'');
  if((b.collecting||!(b.variant&&b.wave===10))&&wave!==hud.line){$('#wave').textContent=wave;hud.line=wave}
  const progress=Math.floor(clip(b.collecting?1-b.lootTicks/lootLimit:b.progress)*1000);
  $('#wave').classList.toggle('lastSeconds',!!b.collecting&&lootSeconds(b)<=5);
  if(progress!==hud.progress){$('#wave').style.setProperty('--done',progress/10+'%');hud.progress=progress;}
  const boss=b.enemies.find(e=>e.type==='boss'),bossEl=$('#boss');
  if(bossEl.hidden===!!boss)bossEl.hidden=!boss;
  $('#hud').classList.toggle('versus',!!boss);
  $('#wave').classList.toggle('bossTime',!!boss&&!b.variant);
  if(boss){
    meter(bossEl,0,variants[b.variant]?.name||islands[s.map].boss,boss.hp,boss.maxHp,'#c52655');
  }
  for(let i=-2;i<p.deck.length;i++){
    const el=$(i===-2?'#petSkill':i===-1?'#dash':i?'#cast'+i:'#skill');if(!el)continue;
    const slot=p.deck[i],cd=slot?slot.cd:i===-1?p.dashCd:b.petCooldown();
    const cost=slot?b.skillCost(slot):0;
    const label=cd>.02?cd.toFixed(1):p.ki<cost?cost+' Ki':'';
    const tag=el.querySelector('i');
    // A release or a drag can be cancelled. Animate only a cooldown observed
    // in play, never the initial state of a rebuilt deck or a resumed save.
    if(slot){
      const phase=cd>.02?'spent':label?'empty':'ready';
      if(el.phase!==phase){
        const was=el.phase;el.phase=phase;
        el.classList.toggle('fired',phase==='spent'&&!!was);
        el.classList.toggle('restored',phase==='ready'&&!!was);
      }
    }
    if(tag.textContent!==label){
      tag.textContent=label;
      const waiting=cd>.02;
      el.classList.toggle('waiting',waiting);el.classList.toggle('needKi',!waiting&&!!label);
      if(waiting){
        const total=slot?b.skillDelay(slot):i===-1?p.dashDelay:(petSkills[p.petId]?.[1]||cd)*.88**(p.petRank||0);
        const left=clip(cd/Math.max(.001,total));
        tag.style.setProperty('--arc',Math.round((1-left)*100)+'%');
      }else tag.style.removeProperty('--arc');
    }
  }

  let sideTip=globalThis.SecretTrail?.message(b)||'',hint=$('#combatCue');
  if(p.scout>0&&!b.secretTrail?.claimed){
    const pup=p.petId==='fairPup',gate=pup&&SecretTrail.depth(b)<11;
    const target=gate?SecretTrail.routes[b.map].gate:SecretTrail.next(b);
    sideTip=pup&&!SecretTrail.enabled(b)?'Đường rương mở ở đợt 4':(gate?'Lối tới rương':'Dấu chân')+' · '+Math.ceil(Math.hypot(p.x-target.x,p.z-target.z))+' m';
  }
  if(sideTip&&b.time>cueUntil){if(hint.textContent!==sideTip)hint.textContent=sideTip;hint.hidden=false}
  else hint.hidden=b.time>cueUntil;
  festivalHUD(b,boss);

  if(b.variant&&boss){
    $('#lanternHint').hidden=true;
    const msg=b.reserved?'Tiến đến trùm':b.counter>0?'Phản công +65%':boss.plan?bossCallouts[boss.plan.name]:b.dark?(b.nearLamp>=0?'Giữ Thắp':'Thắp hoặc dụ qua đèn sáng'):'Hạ trùm trước 10:00';
    const title=clock(b.time)+' · '+msg;
    if($('#wave').textContent!==title)$('#wave').textContent=title;
    hud.line=null;
  }  $('#resetRange').hidden=!b.training;
  const light=$('#light span'),verb=b.variant==='kiln'?'Giữ Phá':'Giữ thắp';if(!light.textContent.startsWith(verb))light.innerHTML=verb+' <kbd>E</kbd>';
  const quest=$('#quest');
  quest.hidden=!b.variant||b.wave===10;
  if(!quest.hidden){
    const n=b.objectives.filter(q=>q.done).length;
    const near=b.objectives.find(q=>!q.done&&Math.hypot(p.x-q.x,p.z-q.z)<=3.3);
    const title=n===2?'Đã mở lượt phản công':(near?(b.variant==='kiln'?'Giữ Phá':'Giữ Thắp')+' · '+Math.floor(near.hold*100/36)+'%':variants[b.variant].objective+' · '+n+'/2');
    if(quest.textContent!==title)quest.textContent=title;
    if(near)$('#light').hidden=false;
  }
  if(b.collecting){
    const msg=b.bossLoot?'Đi tới chấm vàng':'Ưu tiên rương viền vàng';
    if(hint.textContent!==msg)hint.textContent=msg;
    hint.hidden=false;
  }
  if(b.training){
    const q=b.closest(),text=(q?Math.hypot(q.x-p.x,q.z-p.z).toFixed(1)+' m · ':'')+'Pet '+b.report.petDamage+' · '+b.detonations+' nổ dấu';
    if(b.time>cueUntil&&hint.textContent!==text)hint.textContent=text;
    hint.hidden=false;
  }
}
let hudBattle=null,hudDue=0,renderScale=1,lobbyDrag=null,lobbyDragX=0;
function draw(a,now){
  if(mode==='artSample')return artShow.paint(1);
  if(battle&&(!Number.isFinite(now)||hudBattle!==battle||now>=hudDue)){
    hud();
    hudBattle=battle;
    if(Number.isFinite(now))hudDue=now+30;
  }
  WorldRoute.paint(battle);
  scene.setScale(renderScale);
  scene.render(battle,kit,battle?battle.time+(battle.lootTicks||0)/60:lobbyTime,a);
  if(falling.length)paintDrops(a);
}
const fpsLabel=$('#fpsMeter');
let healthyWindows=0,perfMode=null,perfStart=0,perfTicks=0,perfDraws=0,perfCost=0,underWindows=0,lastFrameStats=null;
function syncGameRate(){
  renderScale=s.lite?.69:s.fps===120?.82:1;
  scene.lite=!!s.lite;healthyWindows=0;
  perfMode=null;underWindows=0;lastFrameStats=null;
  try{window.MuopAndroid?.setTargetFps?.(s.fps===120?120:60)}catch{}
}
function resetTiming(){perfMode=null;healthyWindows=underWindows=0;}
function measureFrame(now,ms){
  if(perfMode!==mode||now-perfStart>3000){
    perfMode=mode;perfStart=now;perfTicks=perfDraws=perfCost=0;return;
  }
  perfTicks++;
  if(ms!==null){perfDraws++;perfCost+=ms;}
  const elapsed=now-perfStart;
  if(elapsed<1000)return;
  const callbacks=Math.round(perfTicks*1000/elapsed), actual=Math.round(perfDraws*1000/elapsed);
  const cost=perfDraws?perfCost/perfDraws:0;
  lastFrameStats={callbacks,actual,mode,cost};
  // A 60 Hz display requesting 120 is healthy at 60. Wait for persistent
  // misses, then adapt only pixel cost and detail; simulation stays at 60 ticks/s.
  const peak=s.lite?.69:s.fps===120?.82:1;
  const target=s.fps===120&&callbacks>75?Math.min(120,callbacks):60;
  const slow=actual<target*.865||cost>910/target;
  if(slow){
    healthyWindows=0;
    if(++underWindows>=2){renderScale=Math.max(s.lite?.55:.62,Math.round((renderScale-.09)*100)/100);underWindows=0}
  }else{
    underWindows=0;
    if(actual>=target*.96&&cost<620/target&&renderScale<peak){
      if(++healthyWindows>=7){renderScale=Math.min(peak,Math.round((renderScale+.04)*100)/100);healthyWindows=0}
    }else healthyWindows=0;
  }
  perfStart=now;perfTicks=perfDraws=perfCost=0;
}
function frameDiagnostics(){
  let device='';
  try{
    const [now,max]=String(window.MuopAndroid?.displayTiming?.()||'').split(';').map(Number);
    if(now>0&&max>=now-1&&max<=400)device=' Android báo '+Math.round(now)+' Hz, hỗ trợ tối đa '+Math.round(max)+' Hz.';
  }catch{}
  const x=lastFrameStats;
  if(!x)return 'Vào sảnh hoặc trận khoảng 2 giây để đo FPS.'+device;
  return 'Lần đo '+(x.mode==='fight'?'trong trận':'ở sảnh')+': game '+x.actual+' FPS · nhịp trình vẽ '+x.callbacks+'/giây.'+device+
    (s.fps===120&&x.callbacks<75?' Nhịp thấp có thể do giới hạn hệ thống hoặc tải dựng hình; 120 FPS là mục tiêu, không phải số đo.':'');
}
let fpsMode=null,fpsStart=0,fpsFrames=0;
function resetFrameCounter(){
  fpsMode=null;fpsStart=fpsFrames=0;
  if(fpsLabel.textContent!=='— FPS')fpsLabel.textContent='— FPS';
}
function syncFrameCounter(){
  const on=s.showFps===true;
  fpsLabel.hidden=!on;
  $('#gameUi').classList.toggle('withFps',on);
  resetFrameCounter();
}
function sampleFrame(now){
  if(s.showFps!==true||document.hidden)return;
  if(fpsMode!==mode){fpsMode=mode;fpsStart=now;fpsFrames=0;return;}
  const elapsed=now-fpsStart;
  fpsFrames++;
  if(elapsed>=750){
    fpsLabel.textContent=Math.round(fpsFrames*1000/elapsed)+' FPS';
    fpsStart=now;fpsFrames=0;
  }
}
function frame(now){
  requestAnimationFrame(frame);
  if(portrait.matches||document.hidden){if(fpsMode!==null)resetFrameCounter();resetTiming();return;}
  if(mode!=='fight'&&mode!=='home'){if(fpsMode!==null)resetFrameCounter();resetTiming();studio.animate(now);return}
  const started=performance.now();
  if(last==null)last=due=now;
  const dt=clip((now-last)/1000,0,8/60);
  last=now;
  if(mode==='home')lobbyTime+=dt;
  else{
    bank+=dt;
    while(bank>=1/60-1e-9){
      bank-=1/60;stepGame();
      if(mode!=='fight'){draw(1);return}
    }
  }
  const period=1000/(s.fps===120?120:60);
  if(now+.5<due){measureFrame(now,null);return;}
  due+=period*(1+Math.floor((now+.5-due)/period));
  draw(clip(bank*60),now);
  measureFrame(now,performance.now()-started);
  sampleFrame(now);
}
function syncOrientation(){
  $('#gameUi').inert=portrait.matches;
  if(portrait.matches && mode==='fight')pause();
  else if(portrait.matches && mode==='artSample')artShow.suspend();
  else if(!portrait.matches && !battle)updater.lobby();
}
if(portrait.addEventListener)portrait.addEventListener('change',syncOrientation);
else portrait.addListener(syncOrientation);
window.addEventListener('resize',()=>{skillTouch.reset();syncOrientation();scene.resize();draw(1);
  if(pickupRack.childElementCount)pickupRack.style.top=($('#life').getBoundingClientRect().bottom+5)+'px';
});
$('#light').innerHTML=lanternIcon+'<span>Giữ thắp <kbd>E</kbd></span>';
$('#settings').innerHTML=icon('settings');$('#pause').innerHTML=icon('pause');

sound.enable(s.music);
home();syncGameRate();syncFrameCounter();syncOrientation();draw(1);requestAnimationFrame(frame);
