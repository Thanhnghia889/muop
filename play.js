'use strict';

const bindings={KeyQ:'aid',Digit1:'skill',Digit2:'cast1',Digit3:'cast2',Digit4:'cast3',Digit5:'cast4',Digit6:'cast5',KeyE:'light',KeyJ:'attack',KeyK:'skill',KeyL:'guard',Space:'dash'};
const audioEvents={slash:'attack',hit:'hit',block:'guard',dash:'dash',fire:'skill',storm:'skill',ice:'skill',gale:'dash',bloom:'relight',meteor:'skill',mirror:'guard'};
function down(action){
  if(action==='skill'||action==='dash'||action==='attack')command[action]=true;
  if(action==='aid')command.aid=true;
  if(action==='skill'||action?.startsWith('cast')){command.skill=true;command.slot=action==='skill'?0:+action.at(-1)}
  if(action)$('#'+action)?.classList.add('held');
}
window.addEventListener('keydown',e=>{
  if(e.repeat||portrait.matches)return;
  if(e.code==='Escape'||e.key==='Escape'){if(back())e.preventDefault();return}
  if(mode==='choice'&&$('#draft')&&/^Digit[123]$/.test(e.code)){pick(+e.code.at(-1)-1);return}
  if(mode!=='fight')return;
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
$('#hud').addEventListener('pointerdown',e=>{
  if(mode!=='fight')return;
  const b=e.target.closest('[data-hold],#joystick');
  if(!b)return;
  e.preventDefault();sound.unlock();b.setPointerCapture(e.pointerId);
  if(b.id==='joystick'){joy.id=e.pointerId;joystick(e)}
  else{fingers.set(e.pointerId,b.id);down(b.id)}
});
$('#hud').addEventListener('pointermove',e=>{if(joy.id===e.pointerId)joystick(e)});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('#hud').addEventListener(name,e=>{
  if(joy.id===e.pointerId){joy.id=null;joy.x=joy.z=0;$('#nub').style.transform=''}
  const k=fingers.get(e.pointerId);
  if(k){fingers.delete(e.pointerId);$('#'+k)?.classList.remove('held')}
});
window.addEventListener('pointerdown',e=>{
  if(mode==='home'&&!scene.reduced){
    scene.tapTime=lobbyTime;
    scene.side=Math.max(-1,Math.min(1,(e.clientX/innerWidth-.56)*3.8));
  }
});
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('pagehide',()=>{if(mode==='fight')checkpoint()});
window.addEventListener('blur',()=>{last=due=null;if(mode==='fight')pause()});
document.addEventListener('visibilitychange',()=>{last=due=null;resetFrameCounter();if(document.hidden&&mode==='fight')pause()});
function stepGame(){
  if(portrait.matches||mode!=='fight')return;
  const dir=(k,d)=>Number(keys.has(k)||keys.has(d));
  let u=joy.x+dir('ArrowRight','KeyD')-dir('ArrowLeft','KeyA');
  let v=joy.z+dir('ArrowDown','KeyS')-dir('ArrowUp','KeyW');
  const scale=Math.max(1,Math.hypot(u,v));u/=scale;v/=scale;
  const c=Math.cos(ISO),h=Math.sin(ISO),touch=[...fingers.values()];
  const waveBefore=battle.wave;
  const dark=battle.dark;
  const lastPlan=battle.variant&&battle.enemies.find(e=>e.type==='boss')?.plan;
  battle.step({light:keys.has('KeyE')||touch.includes('light'),x:u*c+v*h,z:v*c-u*h,attack:keys.has('KeyJ')||touch.includes('attack'),
    guard:keys.has('KeyL')||touch.includes('guard'),...command});
  if(battle.variant&&battle.wave===10){
    const plan=battle.enemies.find(e=>e.type==='boss')?.plan;
    if(plan&&plan!==lastPlan)sound.play(battle.variant==='kiln'?'anvil':'lantern');
  }
  const excursion=!battle.training&&globalThis.SecretTrail?.tick(battle);
  if(excursion==='reward'){
    // mark and balance are committed together in one serialized save.
    s.gold+=60;checkpoint();sound.play('loot');
  }else if(excursion==='step'){checkpoint();sound.play('relight')}
  motionStep(battle,keys.has('KeyJ')||touch.includes('attack'),scene.reduced);
  if(battle.dark!==dark)sound.play(battle.dark?'wind':'relight');
  command={};scene.follow(battle.p,battle);
  for(const fx of battle.effects){
    if(fx.life<fx.maxLife-.017||heard.has(fx))continue;
    heard.add(fx);
    if(fx.pair)sound.play(fx.type==='storm'?'moon':'crystal');
    else if(audioEvents[fx.type])sound.play(fx.hostile?'hurt':audioEvents[fx.type]);
  }
  if(battle.state==='won'){cleared(10);return}
  if(battle.wave!==waveBefore)cleared(waveBefore);
  else if(Math.round(battle.time*60)%300===0)checkpoint();
  if(battle.state!=='fight'){
    checkpoint();
    if(battle.state==='choice')choice();else if(battle.state==='lost')lost();
  }
}
const heard=new WeakSet();
function meter(label,value,max,color){
  return '<div class="meter"><i style="width:'+clip(value/max)*100+'%;background:'+color+'"></i><b>'+label+' '+Math.ceil(value)+'/'+max+'</b></div>';
}
function hud(){
  const b=battle,p=b.p;
  const info=meter('HP',p.hp,p.maxHp,'#ee4e58')+meter('Ki',p.ki,p.maxKi,'#1499e3')+meter('Cấp '+b.level+' · XP',b.xp,b.xpNext,'#1aab81');
  if(info!==hud.last){$('#life').innerHTML=info;hud.last=info}
  const wave=b.training?"Tập · "+b.report.total+" sát thương":clock(b.time)+' / 10:00 · '+(b.wave===10?'Trùm':b.kills+' hạ');
  if(!(b.variant&&b.wave===10)&&wave!==hud.line){$('#wave').textContent=wave;hud.line=wave}
  const progress=Math.floor(clip(b.progress)*1000);
  if(progress!==hud.progress){$('#wave').style.setProperty('--done',progress/10+'%');hud.progress=progress;}
  const boss=b.enemies.find(e=>e.type==='boss'),bossEl=$('#boss');
  if(bossEl.hidden===!!boss)bossEl.hidden=!boss;
  $('#hud').classList.toggle('versus',!!boss);
  if(boss){
    const info=meter(variants[b.variant]?.name||islands[s.map].boss,boss.hp,boss.maxHp,'#c52655');
    if(hud.boss!==info){bossEl.innerHTML=info;hud.boss=info;}
  }
  for(let i=-2;i<p.deck.length;i++){
    const el=$(i===-2?'#aid':i===-1?'#dash':i?'#cast'+i:'#skill');if(!el)continue;
    const slot=p.deck[i],cd=slot?slot.cd:i===-1?p.dashCd:p.aidCd;
    const label=cd>.02?cd.toFixed(1):slot&&p.ki<arts[slot.id].ki?arts[slot.id].ki+' Ki':'';
    const tag=el.querySelector('i');if(tag.textContent!==label)tag.textContent=label;
  }

  let sideTip=globalThis.SecretTrail?.message(b)||'',hint=$('#combatCue');
  if(p.scout>0&&!b.secretTrail?.claimed){
    const target=SecretTrail.next(b);
    sideTip='Dấu chân · '+Math.ceil(Math.hypot(p.x-target.x,p.z-target.z))+' m';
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
  if(b.training){
    const q=b.closest(),text=(q?Math.hypot(q.x-p.x,q.z-p.z).toFixed(1)+' m · ':'')+'Pet '+b.report.petDamage+' · '+b.detonations+' nổ dấu';
    if(hint.textContent!==text)hint.textContent=text;
    hint.hidden=false;
  }
}
let hudBattle=null,hudDue=0,renderScale=1;
function draw(a,now){
  if(battle&&(!Number.isFinite(now)||hudBattle!==battle||now>=hudDue)){
    hud();
    hudBattle=battle;
    if(Number.isFinite(now))hudDue=now+30;
  }
  WorldRoute.paint(battle);
  scene.setScale(renderScale);
  scene.render(battle,kit,battle?battle.time:lobbyTime,a);
}
const fpsLabel=$('#fpsMeter');
let perfMode=null,perfStart=0,perfTicks=0,perfDraws=0,perfCost=0,underWindows=0,lastFrameStats=null;
function syncGameRate(){
  renderScale=s.fps===120?.82:1;
  perfMode=null;underWindows=0;lastFrameStats=null;
  try{window.MuopAndroid?.setTargetFps?.(s.fps===120?120:60)}catch{}
}
function resetTiming(){perfMode=null;underWindows=0;}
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
  // Don't keep lowering visual quality when the OS/browser only supplies ~60 callbacks.
  if(s.fps===120&&callbacks>=73&&actual<105&&(cost>6.6||callbacks>=100)){
    if(++underWindows>=2){renderScale=Math.max(.66,Math.round((renderScale-.08)*100)/100);underWindows=0;}
  }else underWindows=0;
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
  else if(!portrait.matches && !battle)updater.lobby();
}
if(portrait.addEventListener)portrait.addEventListener('change',syncOrientation);
else portrait.addListener(syncOrientation);
window.addEventListener('resize',()=>{syncOrientation();scene.resize();draw(1)});
$('#light').innerHTML=lanternIcon+'<span>Giữ thắp <kbd>E</kbd></span>';
$('#festivalGuide').innerHTML=lanternIcon+' Sổ hội đèn';
$('#settings').innerHTML=icon('settings');$('#pause').innerHTML=icon('pause');
$('#help').innerHTML=icon('help')+'Cách chơi';
sound.enable(s.music);
home();syncGameRate();syncFrameCounter();syncOrientation();draw(1);requestAnimationFrame(frame);
