'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const viNumber=new Intl.NumberFormat('vi-VN');
const num=x=>viNumber.format(Math.floor(x));
const btn=(id,text,cls='')=>'<button id="'+id+'" class="'+cls+'">'+text+'</button>';
const money=(k,n)=>'<span class="coin">'+gearIcon(k==='chest'?'chest-star':k)+num(n)+'</span>';
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const keys=new Set(),fingers=new Map(),joy={x:0,z:0,id:null};
const portrait=matchMedia('(orientation: portrait)');
let battle=null,mode='home',kit,scene,tab='all',last,bank=0,due,lobbyTime=0,toast,command={},cueUntil=0;
try{scene=new Scene()}catch(error){$('#notice').hidden=false;$('#notice').textContent=error.message;throw error}
const variants={
 kiln:{name:'Hỏa Ngục Rạn Giáp',map:1,prize:'Tinh thạch lửa',icon:'hammer',objective:'Phá lò giáp',hint:'Đến hai hình thoi vàng, giữ Phá cạnh lò. Né vệt lửa hoặc đỡ cú nện để đánh lõi.'},
 lantern:{name:'Kỳ Lân Lồng Đèn',map:3,prize:'Đom đóm ngọc',icon:'lotus',objective:'Thắp đèn dẫn',hint:'Đến hai hình thoi vàng, giữ Thắp. Khi trời tối, thắp lại đèn hoặc dụ trùm lao qua vùng sáng.'}
};
function bonusLine(equip){
 const count=setCounts(equip);
 return count.map((n,i)=>n?collections[i][0]+' '+n+' món'+(n>=4?' · '+setHints[i]:n>=2?' · '+statText(collections[i][1]):''):'').filter(Boolean).join(' / ');
}
const notes={
 splitFire:'Nện rạn đất · Rời vệt lửa. Dưới nửa máu, tránh thêm nhánh xiên.',
 dim:'Gió đêm · Rời vòng tím quanh đèn sắp tắt.',
 litDash:'Lao sáng · Né ngang hoặc đứng sau đèn đang sáng.',
 parry:'Đỡ chuẩn cú nện làm nứt giáp trong 5 giây.',
 core:'Khi trùm hạ tay, bắn lõi hoặc áp sát để gây thêm 65%.',
 lit:'Thắp lại một đèn mở 4,5 giây phản công.',
 lure:'Dụ trùm qua ánh đèn làm trùm choáng 4,5 giây.',
 earned:'Hoàn thành hai mục tiêu để có lượt phản công mở màn.'
};


function hall(){
 const cards=Object.entries(variants).map(([id,q])=>
 '<button class="challenge '+id+'" id="enter'+id+'"><span>'+icon(q.icon)+'</span><b>'+q.name+'</b><small>'+q.hint+'</small><strong>Vào trận '+cost(q.map)+'</strong></button>').join('');
 panel('room','Dị bản Tam Giới','<div class="challenges">'+cards+'</div><div class="roomBar">'+btn('presets','Ba bộ đồ')+btn('dojo','Phòng tập · miễn phí','gold')+btn('records','Nhật ký')+'</div><p class="footnote">Mục tiêu tùy chọn · Hoàn thành cả hai để phản công ngay khi gặp trùm ở phút 5.</p>');
}
function outfitLine(o){
 return [o.weapon,...fairSlots.map(k=>o[k]),o.pet,o.skill].filter(Boolean).map(id=>items[id]?.[0]).join(' · ');
}
function showPresets(){
 let list='';
 for(let i=0;i<3;i++){
   const saved=s.presets?.[i];
   list+='<article><div><b>Bộ '+(i+1)+' · '+(saved?roles[saved.role][0]:'Chưa lưu')+'</b><small>'+(saved?outfitLine(saved.equip):'Lưu các món đang mặc và vai trò')+'</small></div>'+btn('store'+i,saved?'Ghi đè':'Lưu')+(saved?btn('wear'+i,'Mặc','gold'):'')+'</article>';
 }
 panel('room','Ba bộ đồ','<p class="currentFit"><b>Đang mặc · </b>'+outfitLine(s.equip)+'<br>'+bonusLine(s.equip)+'</p><div class="fits">'+list+'</div><div class="roomBar">'+btn('hallBack','Dị bản')+btn('gear','Túi đồ')+'</div>');
}
function records(){
 const rows=Object.entries(variants).map(([id,q])=>{
   const learned=s.discoveries?.[id]||{};
   const lines=Object.entries(notes).filter(([key])=>learned[key]).map(([,v])=>'<p>'+v+'</p>').join('');
   return '<section><h3>'+q.name+'</h3>'+(lines||'<p>Gặp trùm để ghi lại cách né và điểm yếu.</p>')+
    (s.orbits?.[id]?btn('orbit'+id,(s.charm===id?'Tháo ':'Đeo ')+q.prize,'gold'):'<small>Thắng lần đầu · '+q.prize+'</small>')+'</section>';
 }).join('');
 panel('room','Nhật ký dị bản','<div class="challenges records">'+rows+'</div><p class="footnote">Hiệu ứng đi theo Mướp chỉ để trang trí.</p>'+btn('hallBack','Dị bản'));
}
function logFindings(){
 if(!battle?.variant)return;
 const id=battle.variant;
 Object.assign((s.discoveries??={})[id]??={},battle.lessons);
}
function issuePrize(){
 logFindings();
 const id=battle.variant;
 if(!id||s.orbits?.[id])return;
 (s.orbits??={})[id]=true;s.charm=id;battle.newPrize=variants[id].prize;
}
function resultStats(){
 const r=battle.report;
 const best=Object.entries(r.skill).sort((a,b)=>b[1]-a[1])[0];
 return '<div class="recap">'+(battle.newPrize?'<b>Đã mở và đeo '+battle.newPrize+'</b>':'')+'<span>Chiêu mạnh nhất · '+(best?arts[best[0]].name+' · '+best[1]+' sát thương':'Chưa gây sát thương bằng chiêu')+'</span><span>Pet · '+r.petUses+' lượt · '+r.petDamage+' sát thương</span><span>Phản công thành công · '+r.counters+'</span></div>';
}
function synergy(id){
 const p=battle.p,has=k=>p.deck.some(q=>q.id===k);
 if(id==='storm'){
   if(['firefly','lynx'].includes(p.petId))return 'Nổ dấu của '+items[p.petId][0];
   if(p.style?.family==='twin')return 'Nổ dấu Song đao';
   if(has('moon')||has('beacon'))return 'Nổ dấu Trăng';
 }
 if(['moon','beacon'].includes(id)&&has('storm'))return 'Tạo dấu cho Ấn Lôi';
 if(['ice','frost'].includes(id)&&p.weapon==='hammer')return 'Búa phá dấu Sương';
 if(id==='shard'&&(has('ice')||has('frost')))return 'Nổ dấu Sương';
 if(id==='crush'&&(p.weapon==='hammer'||p.petId==='crab'||has('fracture')||p.petId==='fairPotcrab'||p.petId==='mole'))return 'Dồn đòn sau phá giáp';
 if(id==='tide'&&(has('ice')||has('frost')||p.petId==='frostfox'||p.style?.family==='staff'))return 'Thêm đòn sau làm chậm';
 if(id==='spark'&&has('fire'))return 'Lan lửa Hỏa Liên';
 return '';
}
function training(count=1,selected){
 const deck=selected||[kit.opening];
 battle=new Battle(s.map,kit);battle.practice(count);
 battle.p.deck=deck.slice(0,Battle.slots).map(id=>({id,rank:1,cd:0}));
 scene.setup(s.map,false,battle.p);resumeFight();draw(1);
}
function classRoom(){
 const opts=techniques.map(a=>'<option value="'+a.key+'">'+a.name+'</option>').join('');
 panel('room','Phòng tập','<p>Không tốn thể lực, không nhận thưởng. Trận đang lưu được giữ nguyên.</p><p class="currentFit">'+outfitLine(s.equip)+'</p><label class="sample">Thử cùng '+arts[kit.opening].name+'<select id="testArt"><option value="">Chỉ dùng vũ khí</option>'+opts+'</select></label><div class="roomBar">'+btn('single','Một bia','gold')+btn('multi','Năm bia')+btn('hallBack','Dị bản')+'</div>');
}
function roomAction(id){
 if(id==='realm'||id==='hallBack'){hall();return true}
 if(id==='presets'){showPresets();return true}
 if(id==='records'){records();return true}
 if(id==='dojo'){classRoom();return true}
 if(id==='single'||id==='multi'){
   const k=$('#testArt').value;
   training(id==='single'?1:5,k&&k!==kit.opening?[kit.opening,k]:null);return true;
 }
 if(id==='resetRange'&&battle?.training){training(battle.training,battle.p.deck.map(q=>q.id));return true}
 if(id==='leaveRange'&&battle?.training){home();return true}
 if(/^orbit(kiln|lantern)$/.test(id)){
   const k=id.slice(5);
   if(s.orbits?.[k]){s.charm=s.charm===k?null:k;save();records()}return true;
 }
 if(/^(store|wear)[012]$/.test(id)){
   const n=+id.at(-1);
   if(id.startsWith('store')){
     (s.presets??=[])[n]={equip:{...s.equip},role:s.role};save();showPresets();tell('Đã lưu bộ '+(n+1));
   }else{
     const o=s.presets?.[n];if(!o)return true;
     if(!Object.entries(o.equip).every(([k,v])=>k==='aid'||!v||s.bag[v]&&items[v]?.[1]===k)){tell('Thiếu món trong túi');return true}
     s.equip={...o.equip};s.role=o.role;bar();showPresets();tell('Đã mặc bộ '+(n+1));
   }
   return true;
 }
 if(/^(enter|begin)(kiln|lantern)$/.test(id)){
   const key=id.slice(5),q=variants[key];
   if(s.run&&id.startsWith('enter')){
     panel('room','Đổi trận?','<p>Vào '+q.name+' sẽ kết thúc trận đang lưu.</p>'+btn('begin'+key,'Vào trận '+cost(q.map),'gold')+btn('hallBack','Giữ trận cũ'));return true;
   }
   if(!spend(q.map)){tell('Không đủ thể lực');return true}
   s.map=q.map;battle=new Battle(s.map,{...kit,variant:key});
   resetDrops();resumePickups();scene.setup(s.map,false,battle.p);checkpoint();resumeFight();cue(q.objective+' · 0/2');draw(1);return true;
 }
 return false;
}
function tell(text){
  $('#notice').textContent=text;$('#notice').hidden=false;
  clearTimeout(toast);toast=setTimeout(()=>$('#notice').hidden=true,2300);
}
function cue(text){
  $('#combatCue').textContent=text;cueUntil=battle.time+1.8;
}
function setMode(m){
  if(pickupMenu.parentElement!==$('#gameUi'))$('#gameUi').append(pickupMenu);
  if(m==='home'||m==='won'||(m==='fight'&&battle.training))resetDrops();
  else pickupMenu.replaceChildren();
  mode=m;last=due=null;bank=0;
  keys.clear();fingers.clear();command={};
  joy.x=joy.z=0;joy.id=null;$('#nub').style.transform='';
  for(const b of $$('[data-hold]'))b.classList.remove('held');
  const panel=!['home','fight'].includes(m);
  $('#home').hidden=!!battle;$('#hud').hidden=!battle;$('#shade').hidden=!panel;
  if(!panel)$('#modal').replaceChildren();
  $('#home').inert=$('#hud').inert=panel;
  sound.scene(!battle?0:m==='fight'?(battle.wave===10?4:battle.map===3?5:battle.map+1):-1,battle?.map);
}
function panel(name,title,body,close=true){
  const origin=document.activeElement?.id;
  setMode(name);$('#notice').hidden=true;
  const d=$('#modal');
  d.className=name;d.scrollTop=0;
  d.innerHTML='<div class="heading"><h2>'+icon('paw')+title+'</h2>'+(close?'<button id="close" aria-label="Đóng">'+icon('close')+'</button>':'')+'</div>'+body;
  for(const b of d.querySelectorAll('button[id]')){
    if($('#home #'+b.id)){b.dataset.action=b.id;b.id='sub-'+b.id}
  }
  d.setAttribute('aria-label',title);
  const active=origin&&document.getElementById(origin);
  const first=active&&d.contains(active)?active:d.querySelector('#close,button:not(:disabled)');
  if(first)first.focus({preventScroll:true});
  for(const id of ['music','motion','lite','fps60','fps120']){
    const button=d.querySelector('#'+id);
    if(button)button.setAttribute('aria-pressed',button.classList.contains('selected'));
  }
}
function pouchPanel(){
  if(battle)return;
  const funds='<div class="pouchFunds">'+money('gold',999999)+money('gem',99999)+money('ruby',99999)+money('energy',999)+'</div>';
  const text=trial?'Đồ đã mua và trận thử được lưu riêng. Nạp lại chỉ bổ sung tài nguyên còn thiếu.':'Mua, nâng và mang đồ vào trận thử. Tiền, đồ và trận đang chơi trong túi chính được giữ nguyên.';
  panel('pouch',trial?'Đang dùng túi thử':'Túi thử đồ',funds+'<p>100 rương mỗi loại · 250 đá rèn · 250 bùa hồi lực</p><p>'+text+'</p><div class="row">'+(trial?btn('refillPouch','Nạp lại túi thử'):'')+btn('changePouch',trial?'Về túi chính':'Dùng túi thử','gold')+'</div>');
}
function changePouch(){
  if(battle||mode!=='pouch')return;
  if(!switchPouch())return tell('Máy không thể lưu túi. Hãy kiểm tra dung lượng.');
  location.reload();
}
function refillPouch(){
  if(battle||mode!=='pouch'||!trial)return;
  stockTrial(s);bar();home();tell(writable?'Đã bổ sung tài nguyên thử.':'Không đủ chỗ lưu túi thử.');
}
function bar(){
  $('#gameUi').classList.toggle('testing',trial);
  $('#pouch').innerHTML=(trial?icon('hero'):chestIcon('star'))+(trial?'Về túi chính':'Túi thử');
  $('#pouch').setAttribute('aria-label',trial?'Về túi chính':'Túi thử');
  $('#role').setAttribute('aria-label',(trial?'Túi thử · ':'')+'Vai trò · '+roles[s.role][0]);
  $('#realm').setAttribute('aria-label','Dị bản và phòng tập');
  $('#realm').innerHTML=icon('lotus')+'Dị bản · Tập';
  kit=stats(s);paintEnergy();$("#gameUi").dataset.region=String(s.map);
  $('#role').innerHTML=icon('hero')+'<span>'+(trial?'Mướp thử':'Mướp')+'<small>'+roles[s.role][0]+' ›</small></span>';
  $('#wallet').innerHTML=['gold','gem','ruby'].map(k=>money(k,s[k])).join('');
  $('#quick').innerHTML=[['gear','bag','Túi đồ'],['skins','skin','Tủ áo'],['shop','shop','Tiệm'],['chests','chest','Rương']].map(([id,a,t])=>btn(id,'<span>'+(id==='chests'?chestIcon('star'):icon(a))+(id==='chests'&&chestTotal()?'<i>'+chestTotal()+'</i>':'')+'</span>'+t)).join('');
  $('#map').innerHTML='<small>Ải 0'+(s.map+1)+' · '+(s.wins[s.map]?'Đã qua':'Khám phá')+'</small>'+islands[s.map].name;
  $('#start').innerHTML=s.run?icon('blade')+'Tiếp tục':'Chơi '+cost(s.map);
  if(s.run)$('#map').innerHTML='<small>Đợt '+s.run.wave+'/10</small>'+(variants[s.run.variant]?.name||islands[s.map].name);
  $('#brand>div').innerHTML=icon('paw')+(s.map===3?'Lễ hội đèn mèo':'Hiên nắng Tam Giới')+'<i></i>';
  $('#festivalGuide').hidden=s.map!==3;
  $('#festivalGuide').setAttribute('aria-label','Sổ hội đèn');
  $('#prev').title='Đảo trước';
  scene.setup(s.map,true);
  save();
}
function home(){
  battle=null;recordTrail(s.run);bar();setMode('home');updateInfo();updater.lobby();
}
const atlasNotes=['Vườn đào và cổng mây','Đường đá đỏ và xưởng lửa','Tường băng và đường hào','Phố đèn và bến hội'];
const atlasIllustrations=[
 ['#334e58','#d997ac','M0 38L16 26 30 33 45 20 61 31 80 22V48H0Z','M17 32V14h12v18m-16-18h20m-18 4h16M56 36V19m0 7-9-6m9 6 10-8'],
 ['#492b40','#d98666','M0 41L14 36 24 25 35 36 53 13 68 34 80 30V48H0Z','m42 28 11-15 7 16m-36-4 7-7 4 8M11 36q13-3 25 1t29 0'],
 ['#25465c','#8cd6e9','M0 39L18 19 30 36 42 26 60 33 73 16 80 30V48H0Z','M30 35V17h6v-6h7v6h6v18m-11 0v-7h5v7M10 36l7-10 8 10'],
 ['#3a2a55','#e0a274','M0 40L12 28 22 28 33 19 46 33 59 23 80 39V48H0Z','M8 16q28 9 64 0M22 19v7m16-5v10m17-11v8M18 26h8v7h-8zM34 31h8v8h-8zM51 28h8v7h-8z']
];
function atlasPlate(i){
  const [ink,wash,hills,glyph]=atlasIllustrations[i];
  return '<svg class="atlasPlate" viewBox="0 0 80 48" aria-hidden="true"><path fill="'+ink+'" d="M0 0H80V48H0Z"/><circle cx="62" cy="13" r="7" fill="'+wash+'" opacity=".63"/><path d="'+hills+'" fill="'+wash+'" opacity=".54"/><path d="'+glyph+'" fill="none" stroke="#ffe6b6" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 44L76 44" stroke="#ffe6b6" opacity=".45"/></svg>';
}
const journalTrails=['Vườn chân mây','Khe thở lửa','Ấn sương lam','Bến đèn lạc'];
function recordTrail(run){
  const map=run?.map;
  if(run?.secretTrail?.claimed!==true||!Number.isInteger(map)||!journalTrails[map])return;
  if(!Array.isArray(s.explorationTrails))s.explorationTrails=[];
  s.explorationTrails[map]=true;
}
function showJournal(){
  const marked=(i)=>s.explorationTrails?.[i]===true;
  const victories=(i)=>Math.max(0,Math.floor(Number(s.wins[i])||0));
  const total=islands.reduce((n,_,i)=>n+Number(marked(i))+Number(victories(i)>0),0);
  const card=(m,i)=>{
    const trail=marked(i),wins=victories(i);
    return '<article class="journalCard" data-map="'+i+'">'+atlasPlate(i)+
      '<div><h3>'+m.name+'</h3><ul>'+
      '<li class="'+(trail?'earned':'')+'">'+chestIcon('star')+'<span><b>'+journalTrails[i]+'</b><small>'+
      (trail?'Đã mở rương bí mật':'Chưa mở rương bí mật')+'</small></span></li>'+
      '<li class="'+(wins?'earned':'')+'">'+icon('blade')+'<span><b>'+m.boss+'</b><small>'+
      (wins?'Đã hạ trùm '+num(wins)+' lần':'Chưa hạ trùm')+'</small></span></li></ul></div></article>';
  };
  panel('journal','Sổ thám hiểm','<div class="journalCover"><div><b>'+(total===8?'Huy hiệu: Dấu ấn Tam Giới':'Dấu ấn Tam Giới')+
    '</b><small>Mở rương bí mật sau đợt 3 và hạ trùm từng ải để ghi dấu.</small></div>'+
    '<output class="journalTally" aria-label="'+total+' trên 8 dấu ấn">'+total+'/8</output></div>'+
    '<div class="journalGrid">'+islands.map(card).join('')+'</div>'+btn('records','Nhật ký dị bản'));
  $('#close').focus({preventScroll:true});
}
function showMap(){
  panel('maps','Bản đồ Tam Giới','<div class="atlasGrid">'+islands.map((v,i)=>'<button id="island'+i+'" class="atlasCard'+(i===s.map?' selected':'')+'" aria-current="'+(i===s.map?'true':'false')+'">'+atlasPlate(i)+'<span class="atlasLabel"><b>'+v.name+'</b><em>'+atlasNotes[i]+'</em><small>'+v.boss+(s.wins[i]?' · '+s.wins[i]+' lần thắng':'')+'</small></span>'+cost(i)+'</button>').join('')+'</div><p class="atlasBrief"><b>Trùm lúc 5:00 · Tối đa 10 phút.</b> Di chuyển tự do, dùng bản đồ nhỏ tìm khu giao chiến và chọn 1 trong 3 kỹ năng mỗi lần lên cấp.</p>');
}
function selectMap(i){
  if(i===s.map){home();return}
  if(s.run)return panel('change','Đổi vùng khám phá?','<p>Đổi ải sẽ kết thúc lượt hiện tại. Vật phẩm và tiền đã nhận vẫn thuộc về bạn.</p>'+btn('replace'+i,'Đổi sang '+islands[i].name,'gold'));
  s.map=i;home();
}
// The grant, wave marker and receipt share the same checkpoint. Flying icons
// are view state only. Resuming a run must never grant an item a second time.
const coinNames={gold:'Vàng',gem:'Kim cương',ruby:'Ruby'};
const falling=[],pickupRack=$('#pickupRack'),pickupAir=$('#pickupAir'),pickupMenu=$('#pickupMenu');
function pickupInfo(id){
  if(Object.hasOwn(coinNames,id))return [coinNames[id],gearIcon(id)];
  if(Object.hasOwn(chestKinds,id))return [chestKinds[id].name,chestIcon(id)];
  if(Object.hasOwn(supplyKinds,id))return [supplyKinds[id].name,gearIcon('supply-'+id)];
  if(Object.hasOwn(items,id))return [items[id][0],gearIcon(emblem(id))];
  if(Object.hasOwn(variants,id))return [variants[id].prize,icon(variants[id].icon)];
  if(id==='festival')return ['Mướp Rước Đèn',lanternIcon];
}
function awardFor(w,split=false){
  const pack={gold:35+w*8-(split?5:0),gem:w===10?25:split?3:4};
  if(w===10||w%3===0)pack.ruby=w===10?10:3;
  if(w%5===0)pack.star=1;
  return pack;
}
function tally(pack){
  const found=battle.picked??={};
  for(const [id,n] of Object.entries(pack))found[id]=(found[id]||0)+n;
}
function resumePickups(){
  if(battle.picked)return;
  // Pre-2.8.3 saves already received all completed waves and claimed trails.
  // Rebuild their log only. Do not modify the wallet or start any animations.
  battle.picked={};battle.paidThrough=battle.wave-1;
  for(let w=1;w<battle.wave&&w<10;w++)tally(awardFor(w));
  if(battle.secretTrail?.claimed)tally({gold:60});
}
function pickupLog(){
  if(!battle||battle.training)return '';
  let list='';
  for(const [id,n] of Object.entries(battle.picked||{})){
    const info=pickupInfo(id);
    if(info&&Number.isSafeInteger(n)&&n>0)list+='<li data-loot="'+id+'">'+info[1]+'<span>'+info[0]+'</span><b>×'+num(n)+'</b></li>';
  }
  return '<section id="runPickups" aria-label="Đã nhặt trong trận"><h3>'+icon('bag')+'Đã nhặt trong trận</h3>'+
    (list?'<ul>'+list+'</ul>':'<span>Chưa nhặt được vật phẩm nào.</span>')+'</section>';
}
function receipt(pack,menu=false){
  const rack=menu?pickupMenu:pickupRack;
  if(!menu)rack.style.top=($('#life').getBoundingClientRect().bottom+5)+'px';
  const group=document.createElement('div');
  group.className='pickupReceipt';
  for(const [id,n] of Object.entries(pack)){
    const info=pickupInfo(id);if(!info)continue;
    const badge=document.createElement('span');
    badge.dataset.loot=id;
    badge.setAttribute('aria-label',info[0]+' ×'+n);
    badge.innerHTML=info[1]+'<b>+'+num(n)+'</b>';
    group.append(badge);
  }
  if(!group.childElementCount)return;
  if(menu){
    rack.replaceChildren();
    if(mode==='won')$('#modal .wallet').append(rack);
    if(mode==='loot')$('#modal .heading').append(rack);
    group.classList.add('menuDrop');
  }
  sound.play('pickup');
  group.addEventListener('animationend',e=>{if(e.animationName==='pocketFade')group.remove()});
  rack.append(group);
}
function dropLoot(pack,at){
  tally(pack);
  const ids=Object.keys(pack);
  const group=document.createElement('div');
  group.className='pickupBurst';
  for(const id of ids){
    const piece=document.createElement('span');
    piece.innerHTML=pickupInfo(id)[1];piece.dataset.loot=id;
    group.append(piece);
  }
  pickupAir.append(group);
  const fetch=battle.gatherDrop?.(at,ids.length)||0;
  falling.push({group,pack,x:at.x,z:at.z,start:battle.ticks,fetch});
}
function grantCoins(pack){
  for(const [id,n] of Object.entries(pack)){
    if(id==='star')s.chest+=n;
    else s[id]+=n;
  }
}
function firstDrop(){
  // The first defeat advances a small part of this wave's existing reward.
  // A cleared wave always pays exactly the same total as before.
  if(battle.training||battle.wave>=10||battle.paidEarly===battle.wave)return;
  const pack={gold:5,gem:1};
  battle.paidEarly=battle.wave;grantCoins(pack);
  const death=battle.effects.find(e=>e.type==='death'&&e.life===e.maxLife);
  dropLoot(pack,death||battle.p);
  checkpoint();
}
function paintDrops(a){
  if(!falling.length||mode!=='fight')return;
  const p=battle.p,view=scene.view,quiet=scene.reduced;
  const [hx,hy]=view.project(p.px+(p.x-p.px)*a,.72,p.pz+(p.z-p.pz)*a);
  for(let j=falling.length-1;j>=0;j--){
    const f=falling[j],age=Math.max(0,battle.ticks-f.start+a-1)/60;
    const t=Math.min(1,age/(quiet?.38:f.fetch?.49:.79));
    if(t>=1){
      receipt(f.pack);f.group.remove();falling.splice(j,1);continue;
    }
    const [x,y]=view.project(f.x,0,f.z);
    const fly=ease((t-.56)/.44);
    const u=Math.min(1,t/.36),bounce=Math.max(0,1-Math.abs(t-.445)/.085);
    const lift=quiet?6*(1-t):Math.min(41,innerHeight*.097)*(1-u*u+.22*bounce);
    const size=Math.min(26,Math.max(19,innerHeight*.06));
    for(let k=0;k<f.group.children.length;k++){
      const piece=f.group.children[k],side=k-(f.group.children.length-1)/2;
      let startX=quiet?hx:x,startY=quiet?hy+8:y;
      if(k<f.fetch&&!quiet&&battle.pet){
        const [cx,cy]=view.project(battle.pet.x,.52,battle.pet.z);
        const q=ease(Math.min(1,t/.54));
        startX+=(cx-startX)*q;startY+=(cy-startY)*q;
      }
      const dx=(startX+side*size*(.68+.58*u))*(1-fly)+hx*fly;
      const dy=(startY-10-lift)*(1-fly)+hy*fly-(quiet?0:Math.sin(fly*Math.PI)*size*.89);
      const spin=quiet?0:side*(1-u)*52;
      piece.style.transform='translate3d('+Math.max(11,Math.min(innerWidth-11,dx))+'px,'+Math.max(12,Math.min(innerHeight-12,dy))+'px,0) translate(-50%,-50%) rotate('+spin+'deg) scale('+(1-.59*fly)+')';
    }
  }
}
function resetDrops(){
  falling.length=0;pickupAir.replaceChildren();pickupRack.replaceChildren();pickupMenu.replaceChildren();
}

function settings(){
  panel('settings','Cài đặt',pickupLog()+'<div class="line"><b>Âm thanh</b>'+btn('music',s.music?'Bật':'Tắt',s.music?'selected':'')+'</div>'+
    '<div class="line"><b>Khung hình</b><div>'+[60,120].map(n=>btn('fps'+n,n+' FPS',s.fps===n?'selected':'')).join('')+'</div></div>'+
    '<div class="line"><b>Hiện FPS</b><button id="showFrameRate" aria-pressed="'+(s.showFps===true)+'" class="'+(s.showFps===true?'selected':'')+'">'+(s.showFps===true?'Bật':'Tắt')+'</button></div>'+
    '<div class="line"><b>Giảm rung và nháy</b>'+btn('motion',scene.reduced?'Bật':'Tắt',scene.reduced?'selected':'')+'</div>'+
    '<div class="line"><b>Đồ họa</b>'+btn('lite',s.lite?'Nhẹ':'Tự động',s.lite?'selected':'')+'</div>'+
    '<p>Chọn Nhẹ để giảm tải. 120 FPS tùy màn hình và hiệu năng máy.</p><p id="frameDiagnostics">'+frameDiagnostics()+'</p>'+
    (document.fullscreenEnabled?btn('full',document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình'):'')+
    '<p>Phiên bản '+updater.version+(writable?' · Lưu trên thiết bị':' · Thiết bị chặn lưu')+'</p>');
}
function help(){
  panel('help','Sổ tay hành trình','<div class="manual"><p class="atlas-help"><b>Đi khắp bản đồ:</b> Dùng bản đồ nhỏ ở góc phải để xem mình đang ở đâu và tìm hướng đến khu giao chiến.</p><p><b>Di chuyển</b> bằng cần trái hoặc WASD, phím mũi tên. Giữ Đánh (J) để liên kích. Khi đứng yên, Mướp tự áp sát mục tiêu.</p>'+
    '<p>Quái và lính trong 5 phút đầu. Giữ Đánh để đi tới sân tiếp theo. Hạ trùm từ 5:00 trước khi đồng hồ chạm 10:00. Dấu chân bí mật mở từ đợt 4.</p>'+
    '<p>Trong Túi đồ, chọn vũ khí, ấn, trang bị và một pet. Mỗi trận có tối đa 3 chiêu chính (1–3, K dùng ô đầu). Chạm nút Pet hoặc nhấn Q để ra lệnh cho pet chủ động. Pet bị động tự giúp Mướp, không có nút riêng. Lên cấp bằng XP để mở ô, thay hoặc nâng chiêu. Mỗi cấp chiêu thêm 20% hệ số gốc. L đỡ, Space lướt.</p>'+
    '<p>Tránh hai nhánh đao của Xích Vân. Đỡ đúng lúc vòng lửa nổ để phá giáp Hỏa Ngục. Đứng giữa lồng băng để phản công Nữ vương. Tới gần đèn rồi giữ E hoặc nút thắp đèn khi Kỳ Lân thổi tắt đèn.</p>'+ 

    festivalManual()+'<p><b>Tạm dừng (Esc)</b> để xem chỉ số và các thẻ đã nhận. Thể lực chỉ trừ khi vào trận mới. Tiếp tục và hồi sinh cùng trận đều miễn phí.</p></div>');
}
function updateInfo(){
  $('#version').innerHTML=icon('update')+'Cập nhật <small>v'+updater.version+'</small>';
  $('#redDot').hidden=!updater.available;
  $('#updates').setAttribute('aria-label',updater.available?'Cập nhật, có bản '+updater.available:'Cập nhật');
  if(mode!=='updates')return;
  $('#upState').textContent=updater.status;
  $('#upHead').textContent=updater.available?'Bản mới '+updater.available:'Phiên bản '+updater.version;
  $('#notes').replaceChildren(...updater.notes.map(n=>{let a=document.createElement('li');a.textContent=n;return a}));
  $('#applyUpdate').hidden=!updater.available;$('#checkUpdate').hidden=!updater.supported;
  $('#checkUpdate').disabled=!!updater.busy;
  $('#applyUpdate').disabled=!!updater.busy||!updater.canApply();
}
function updates(){
  panel('updates','Cập nhật','<div class="updateHead">'+icon('update')+'<span>Đang dùng v'+updater.version+'</span></div><h3 id="upHead"></h3><ul id="notes"></ul><p id="upState"></p><div class="row">'+btn('checkUpdate','Kiểm tra')+btn('applyUpdate','Cập nhật ngay','gold')+'</div>');
  updateInfo();
  if(!updater.available&&!updater.busy&&updater.supported)updater.check();
}
updater.canApply=()=>!portrait.matches&&writable&&!battle&&mode==='updates';
window.addEventListener('updatechange',updateInfo);
// Staging is memory-only, including the comparison baseline. The save is changed
// only by an explicit equip, or by the single confirmed purchase transaction.
const fairFilters={all:'Toàn hội chợ',weapon:'20 vũ khí',pet:'20 pet',parts:'40 trang bị',...Object.fromEntries(fairSets.map((a,i)=>['set'+i,'Bộ '+a[0]]))};
const quickFits=[
 ['Chí mạng',0,2,[0,0,0,3,0,0,3,3,3,0]],
 ['Băng thuật',10,1,[1,2,1,1,1,2,1,3,3,1]],
 ['Hộ vệ',1,4,[2,2,2,2,2,2,3,2,1,1]],
 ['Đánh sau lướt',8,5,[3,3,3,3,0,3,0,3,3,0]]
];
const fairKeys=['weapon','pet',...fairSlots];
const fairColumns=[['hp','Sinh lực','HP'],['ki','Nội lực','Ki'],['atk','Tấn công','Công'],['def','Giảm sát thương','Thủ'],['crit','Tỉ lệ chí mạng','Chí mạng']];
let fairFilter='all',inspector=null;
function fairMatch(id){
  if(!(id in fairArt))return false;
  const k=items[id][1];
  if(fairFilter.startsWith('set'))return setOf[id]===4+Number(fairFilter.at(-1));
  return fairFilter==='parts'?fairSlots.includes(k):fairFilter==='all'||k===fairFilter;
}
function kitView(make){
  const chosen={...s.equip};delete chosen.aid;
  if(make){
    chosen.weapon=fairArms[make[1]][0];chosen.pet=TamGioi.fairPets[make[2]][0];
    make[3].forEach((v,i)=>chosen[fairSlots[i]]='fairSet'+v+'x'+i);
  }
  return chosen;
}
function openStats(){
  const run=mode==='pauseMenu',browsing=mode==='gear'||mode==='shop';
  const id=browsing?$('.gearPreview[aria-pressed=true]')?.id.slice(8):null;
  const draft=run?{...(battle.p.kitIds||battle.p.gearIds)}:kitView();
  if(id&&items[id])draft[items[id][1]]=id;
  inspector={origin:mode,scroll:$('.catalog')?.scrollTop||0,id,run,base:kitView(),draft};
  renderStats();
}
function exitStats(){
  const previous=inspector;inspector=null;
  if(!previous)return home();
  if(previous.run)return pause();
  if(previous.origin==='roles')return showRole();
  inventory(previous.origin==='shop',previous.id);
  if($('.catalog'))$('.catalog').scrollTop=previous.scroll;
  $('#viewStats')?.focus({preventScroll:true});
}
function valuesFor(equip){
  return stats({...s,equip});
}
function statBoard(base,next,live){
  return '<table id="fitValues"><thead><tr><th>Chỉ số</th>'+(live?'<th>Trong trận</th>':'<th>Mốc</th><th>Thử</th><th>Đổi</th>')+'</tr></thead><tbody>'+
   fairColumns.map(([key,label,short])=>{
     const val=o=>key==='def'?Math.round(o.def*10000)/100:key==='hp'?o.maxHp??o.hp:key==='ki'?o.maxKi??o.ki:o[key]||0;
     const suffix=key==='crit'||key==='def'?'%':'';
     const a=val(base),v=val(next),d=Math.round((v-a)*100)/100;
     return '<tr data-stat="'+key+'"><td>'+'<span class="fitLong">'+(key==='hp'||key==='ki'?label+' ('+short+')':label)+'</span><span class="fitShort">'+short+'</span></td>'+
       (live?'<td>'+((key==='hp'||key==='ki')?Math.ceil(next[key])+' / ':'')+displayN(v)+suffix+'</td>':
       '<td>'+displayN(a)+suffix+'</td><td><b>'+displayN(v)+suffix+'</b></td><td class="'+(d>0?'inc':d<0?'dec':'same')+'">'+(d?(d>0?'+':'−')+displayN(Math.abs(d))+(suffix?' đ.%':''):'—')+'</td>')+'</tr>';
   }).join('')+'</tbody></table>';
}
function setRewards(equip){
  const group=setCounts(equip);
  const lines=group.map((v,i)=>{
    if(!v)return '';
    const [name,two,four]=collections[i];
    return '<div class="setDetail" data-set="'+i+'"><b>'+name+' · '+v+' món</b><span class="'+(v>=2?'met':'pending')+'">2 món · '+statText(two)+'</span><span class="'+(v>=4?'met':'pending')+'">4 món · '+statText(four)+' · '+setHints[i]+'</span></div>';
  }).join('');
  return '<section class="setRewards"><h3>Thưởng theo bộ</h3>'+(lines||'<p>Mặc 2 hoặc 4 món cùng bộ để nhận thưởng.</p>')+'</section>';
}
function fitPrice(draft){
  const missing=[],total={gold:0,gem:0,ruby:0};
  for(const [k,id] of Object.entries(draft)){
    const rec=items[id];if(!rec||rec[1]!==k)return null;
    if(s.bag[id])continue;
    if(!rec[4]||!Object.hasOwn(total,rec[4]))return null;
    missing.push(id);total[rec[4]]+=rec[5];
  }
  const affordable=Object.keys(total).every(k=>s[k]>=total[k]);
  const coins=Object.keys(total).filter(k=>total[k]).map(k=>money(k,total[k])).join('');
  return {missing,total,coins,affordable};
}
function fitOption(k,draft){
  const id=draft[k];
  const list=Object.keys(items).filter(v=>items[v][1]===k&&(v in fairArt||s.bag[v]||id===v));
  const choices=list.map(v=>'<option value="'+v+'"'+(v===id?' selected':'')+'>'+items[v][0].replace(slots[k]+' ','')+(s.bag[v]||v===id?'':' · '+items[v][5]+' '+({gold:'vàng',gem:'kim cương',ruby:'ruby'}[items[v][4]]||'từ rương'))+'</option>').join('');
  const optional=k!=='weapon'&&k!=='armor';
  return '<label class="kitCell" data-fit-slot="'+k+'">'+(id?gearIcon(emblem(id)):'<span class="emptyFit">+</span>')+
    '<span>'+slots[k]+'<select aria-label="'+slots[k]+'" data-try="'+k+'">'+(optional?'<option value="">Để trống</option>':'')+choices+'</select></span></label>';
}
function fitDescription(equip,live){
  const p=live?battle.p:null;
  const weapon=live?equippedVisual(p,'weapon'):equip.weapon,pet=live?equippedVisual(p,'pet'):equip.pet;
  const w=armory[weapon],ability=w&&arts[w.opening];
  return '<div class="tryNotes">'+(w?'<p>'+gearIcon(emblem(weapon))+'<b>'+items[weapon][0]+'</b> · '+items[weapon][3]+'</p>':'')+
    (ability?'<p><b>'+ability.name+'</b> · '+describeArt(ability.key)+'</p>':'')+
    (pet&&items[pet]?'<p>'+gearIcon(emblem(pet))+'<b>'+items[pet][0]+'</b> · '+items[pet][3]+'</p>':'')+'</div>';
}
function renderStats(focus){
  const {base,draft,run}=inspector;
  const a=run?battle.p:valuesFor(base),v=run?battle.p:valuesFor(draft);
  const scroll=focus?$('#modal .fitScroll')?.scrollTop||0:0;
  const price=run?null:fitPrice(draft);
  const head=run?'Chỉ số trong trận':trial?'Phối đồ · Túi thử':'Chỉ số và phối đồ';
  const buttons=run?'':'<div class="fitChips">'+quickFits.map(([name],i)=>btn('trySet'+i,name)).join('')+btn('tryMine','Đồ đang mặc')+'</div>';
  const vals='<section class="fitNumbers">'+statBoard(a,v,run)+
   '<p class="fitGuide">'+(run?'Chí mạng đã trúng '+(battle.report.critHits||0)+' lần. ':'Mốc · '+items[base.weapon][0]+' · '+(items[base.pet]?.[0]||'Không pet')+'<br>')+'Thủ tối đa 62%. Chí mạng tối đa 55%, gây 150% sát thương đòn thường.'+(run?'':' Chênh lệch tỉ lệ tính theo điểm %.')+'</p></section>';
  const gear=run?'':'<div class="fitGrid">'+fairKeys.map(k=>fitOption(k,draft)).join('')+'</div>';
  const change=!run&&[...new Set([...Object.keys(draft),...Object.keys(s.equip)])].some(k=>k!=='aid'&&draft[k]!==s.equip[k]);
  const start=price&&change?btn('fitApply',price.missing.length?'Xem giá · '+price.missing.length+' món':'Mặc bộ này','gold'):'';
  panel('statSheet',head,buttons+'<div class="fitScroll"><div class="fitBody"><div>'+vals+setRewards(draft)+'</div><div>'+gear+fitDescription(draft,run)+'</div></div></div>'+
    '<div class="fitFoot">'+btn('fitBack','Trở lại')+(run?'':btn('fitPin','Làm mốc')+start)+'</div>');
  if(focus){
    $('#modal .fitScroll').scrollTop=scroll;
    $('#modal [data-try="'+focus+'"]')?.focus({preventScroll:true});
  }
}
function approveFit(){
  const x=inspector;
  if(!x||x.run||!writable)return tell('Không thể lưu trang bị.');
  const quote=fitPrice(x.draft);
  if(!quote)return tell('Còn món chỉ nhận từ rương.');
  const {missing,total,coins,affordable}=quote;
  if(missing.length&&mode!=='purchaseFit'){
    const names=missing.map(id=>'<li>'+gearIcon(id)+'<span>'+items[id][0]+'</span>'+money(items[id][4],items[id][5])+'</li>').join('');
    panel('purchaseFit',trial?'Mua bằng túi thử':'Mua bằng túi chính',header()+'<ul class="quoteList">'+names+'</ul><div class="fitTotal">Tổng cộng '+coins+'</div>'+
      '<p>'+(affordable?'Mua và mặc toàn bộ đồ đang thử.':'Chưa đủ tài nguyên. Không trừ tiền.')+(s.run?' Trận đã lưu không đổi.':'')+'</p><div class="row">'+btn('cancelFit','Quay lại')+(affordable?btn('confirmFit','Mua và mặc','gold'):'')+'</div>');
    return;
  }
  if(!affordable)return tell('Chưa đủ tài nguyên.');
  const old={...s,bag:s.bag,equip:s.equip};
  s.bag={...s.bag};s.equip={...x.draft,...(s.equip.aid?{aid:s.equip.aid}:{})};
  for(const [k,v] of Object.entries(total))s[k]-=v;
  for(const id of missing)s.bag[id]=1;
  save();
  if(!writable){Object.assign(s,old);return tell('Chưa lưu được. Tài nguyên chưa bị trừ.')}
  kit=stats(s);
  $('#wallet').innerHTML=['gold','gem','ruby'].map(k=>money(k,s[k])).join('');
  if(missing.length)sound.play('pickup');else sound.play('upgrade');
  exitStats();tell(s.run?'Đã mặc cho trận mới. Trận lưu giữ nguyên.':'Đã mặc bộ trang bị.');
}
function fitAction(id){
  if(id==='viewStats'||id==='runStats'){openStats();return true}
  if(!inspector)return false;
  if(id==='fitBack'){exitStats();return true}
  if(mode==='purchaseFit'){
    if(id==='cancelFit'){renderStats();return true}
    if(id==='confirmFit'){approveFit();return true}
    return false;
  }
  if(mode!=='statSheet'||inspector.run)return false;
  if(id==='fitApply'){approveFit();return true}
  if(id==='fitPin')inspector.base={...inspector.draft};
  else if(id==='tryMine')inspector.draft=kitView();
  else if(/^trySet[0-3]$/.test(id))inspector.draft=kitView(quickFits[+id.at(-1)]);
  else return false;
  renderStats();if(id==='fitPin')tell('Đã lấy bộ đang thử làm mốc so sánh.');
  return true;
}
document.addEventListener('change',e=>{
  if(e.target.id==='fairFilter'){fairFilter=e.target.value;inventory(mode==='shop');return}
  const slot=e.target.dataset.try;
  if(mode!=='statSheet'||!inspector||inspector.run||!fairKeys.includes(slot))return;
  const id=e.target.value;
  if(id&&items[id]?.[1]===slot)inspector.draft[slot]=id;
  else if(!id&&slot!=='weapon'&&slot!=='armor')delete inspector.draft[slot];
  else return;
  renderStats(slot);
});

function showRole(){
  panel('roles','Vai trò','<div class="list">'+roles.map(([name,a,desc],i)=>btn('class'+i,icon(a)+'<span>'+name+'<small>'+desc+'</small></span>'+(i===s.role?'<em>Đang chọn</em>':''),i===s.role?'selected':'')).join('')+'</div>'+btn('viewStats','Chỉ số và phối đồ','gold')+nextRun());
}
function nextRun(){return s.run?'<p>Thay đổi chỉ áp dụng cho lượt mới.</p>':''}
function header(){return '<div class="wallet">'+(trial?'<b class="testTag">Túi thử</b>':'')+$('#wallet').innerHTML+'</div>'}
function item(id,action,preview=false){
  const [name,k,r,desc]=items[id];
  const title=name+(s.bag[id]?' +'+(s.bag[id]-1):'');
  const move=k==='pet'&&petSkills[id];
  const category=k==='pet'?(move?'Chủ động':'Bị động'):slots[k];
  const hint=k!=='pet'||!preview?desc:move?move[0]+' · '+move[1]+' giây':
    (TamGioi.fairPets[TamGioi.fairPetIndex[id]]?.[2]||pets[id]);
  const label=preview?'<button class="gearPreview" id="preview-'+id+'" aria-pressed="false" aria-label="Xem thử '+title+'">'+title+'</button>':title;
  return '<article class="rank'+r+'" data-item="'+id+'" data-slot="'+k+'">'+seal(emblem(id),r)+'<div><small>'+category+' · '+ranks[r]+'</small><b>'+label+'</b><span>'+hint+'</span></div>'+action+'</article>';
}
function catalogItem(id,shop){
    const o=items[id];
    const n=s.bag[id],on=s.equip[o[1]]===id;
    const use=on?'<em>Đang dùng</em>':btn('use-'+id,'Trang bị');
    const lv=n<5?btn('lv-'+id,icon('up')+money('gold',n*95)):'<em>Tối đa</em>';
    const buy=n?'<em>Đã có</em>':o[4]===null?'<em class="relicDrop">Chỉ rơi từ rương</em>':btn('buy-'+id,money(o[4],o[5]));
    return item(id,'<aside>'+(shop?buy:use+lv)+'</aside>',true);
}
function inventory(shop=false,shown){
  const cards=Object.keys(items).filter(id=>(shop||s.bag[id])&&(tab==='all'||items[id][1]===tab||tab==='new'&&fairMatch(id))).map(id=>catalogItem(id,shop)).join('');
  const labels={all:'Tất cả',new:'Mới',...slots};
  const filter=tab==='new'?'<select id="fairFilter" aria-label="Lọc hội chợ">'+Object.entries(fairFilters).map(([k,v])=>'<option value="'+k+'"'+(k===fairFilter?' selected':'')+'>'+v+'</option>').join('')+'</select>':'';
  panel(shop?'shop':'gear',shop?'Cửa hàng':'Trang bị',header()+
    '<div class="tabs" aria-label="Lọc trang bị">'+Object.keys(labels).map(k=>btn('tab-'+k,labels[k],k===tab?'selected':'')+(k==='new'?filter:'')).join('')+'</div>'+
    '<div class="showroom"><div id="displayCase"></div><div class="catalog"><div class="cards">'+(cards||'<p>Chưa có vật phẩm loại này.</p>')+'</div></div></div>'+
    '<div class="summary"><div id="gearCompare" class="gearCompare" role="status" aria-atomic="true"></div>'+
    btn('viewStats','Chỉ số','gold')+(shop?btn('gear','Túi đồ'):btn('shop','Tiệm'))+'</div>'+nextRun());
  $('#tab-'+tab)?.scrollIntoView({block:'nearest',inline:'nearest'});
  const first=$('.cards article')?.dataset.item;
  if(first){
    const shownHere=shown && $$('.cards article').some(a=>a.dataset.item===shown);
    previewGear(shownHere?shown:first);
  }else{
    $('#displayCase').hidden=true;
    $('#gearCompare').textContent='Chưa có vật phẩm để so sánh.';
  }
}
function previewGear(id){
  if(!items[id]||!$('#gearCompare'))return;
  studio.preview(id);
  $('.gearPreview[aria-pressed=true]')?.setAttribute('aria-pressed','false');
  $('#preview-'+id)?.setAttribute('aria-pressed','true');
  const {before,after,worn,owned,delta}=compareGear(s,id);
  const changes=Object.entries(delta).filter(([,v])=>v!==0);
  const statsLine=changes.length?changes.map(([key,n])=>'<span class="'+(n>0?'gain':'loss')+'">'+key+' '+(n>0?'+':'−')+displayN(Math.abs(n))+(key==='Giảm đòn'||key==='Chí mạng'?' điểm %':'')+'</span>').join(''):'<span>Không đổi chỉ số.</span>';
  const oldPair=festivalPair(before,''),newPair=festivalPair(after,'');
  const affects=items[id][1]==='weapon'||items[id][1]==='skill';
  const pair=affects&&(newPair||oldPair)?'<small>Ải 04 · '+(oldPair&&oldPair.split(' · ')[0]!==newPair.split(' · ')[0]?'Bỏ '+oldPair.split(' · ')[0]+(newPair?' → ':''):'')+newPair+'</small>':'';
  const stateText=worn===id?'Đang dùng':(owned?'So với ':'Chưa sở hữu · so với ')+(worn?items[worn][0]:'ô trống');
  const source=gearChest(id);
  const weapon=armory[id],info=weapon?(weapon.fair?items[id][3]+'<br>':'')+describeArt(weapon.opening):items[id][3];
  const sourceText=source?chestKinds[source].name:id in fairArt?'Tiệm · Rương Tinh Tú':items[id][5]?'Tiệm':'Có sẵn';
  $('#gearCompare').scrollTop=0;
  const deltaLine='<div class="gearDeltas">'+statsLine+'</div>';
  const details='<small>'+info+'</small>';
  $('#gearCompare').innerHTML='<b>'+items[id][0]+' · '+stateText+' · '+sourceText+'</b>'+
    (items[id][1]==='pet'?details+deltaLine:deltaLine+details)+pair;
}
function chests(){
  const ids={star:'openChest',dawn:'openDawn',eclipse:'openEclipse'};
  const all=Object.entries(chestKinds).map(([id,kind])=>{
    const count=chestCount(id),paid=id==='star'&&!count,open=count>0||(paid&&s.gem>=25);
    const button='<button class="gold" id="'+ids[id]+'"'+(open?'':' disabled')+' aria-label="Mở '+kind.name+'">'+
      (paid?'Đổi '+money('gem',25):count?'Mở rương':'Chưa có')+'</button>';
    return '<section class="chestTile '+id+'"><div class="chestStamp">'+chestIcon(id)+'<i>×'+count+'</i></div><h3>'+kind.name+
      '</h3><p class="chestEarn">'+kind.earn+'</p><p class="chestOdds">'+kind.odds+'</p>'+button+'</section>';
  }).join('');
  const count=s.supplies.shard+s.supplies.tea;
  panel('chests','Kho báu của Mướp',header()+'<div class="chestGrid">'+all+'</div><div class="chestFooter"><p>Đồ trùng: +160 vàng · Mở rương hồi 1 thể lực, tối đa '+energyMax+'.</p>'+
    btn('supplies','Vật phẩm'+(count?' · '+count:''))+'</div>');
}
function openChest(key='star'){
  if(mode!=='chests'||battle)return;
  const loot=treasure(key);
  if(!loot)return tell(key==='star'?'Cần 25 kim cương':'Bạn chưa có rương này');
  bar();
  const labels={gold:'vàng',gem:'kim cương',ruby:'ruby'};
  const supply=supplyKinds[loot.resource];
  const prize=loot.id?item(loot.id,'')+'<p>'+loot.msg+'</p>':'<div class="lootPrize">'+
    gearIcon((supply?'supply-':'')+loot.resource)+'<strong>+'+loot.amount+' '+(supply?supply.name:labels[loot.resource])+'</strong></div>'+
    (supply?'<p>'+supply.desc+'</p>':'<p>Đã cộng vào ví.</p>');
  panel('loot',chestKinds[key].name,prize+
    (loot.energy?'<p>Hồi '+loot.energy+' thể lực.</p>':'')+
    '<div class="row">'+btn('chests','Quay lại kho')+(supply?btn('supplies','Vật phẩm','gold'):btn('gear','Trang bị','gold'))+'</div>');
  receipt(loot.id?(loot.duplicate?{gold:160}:{[loot.id]:1}):{[loot.resource]:loot.amount},true);
}
function supplies(){
  if(battle)return;
  const available=Object.keys(items).filter(id=>s.bag[id]>0&&s.bag[id]<5);
  const equip=new Set(Object.values(s.equip));
  available.sort((a,b)=>Number(equip.has(b))-Number(equip.has(a)));
  const choices=available.map(id=>'<option value="'+id+'">'+items[id][0]+' (+'+(s.bag[id]-1)+' → +'+s.bag[id]+')</option>').join('');
  const select='<label for="forgeTarget">Chọn trang bị</label><select id="forgeTarget"'+(choices?'':' disabled')+'>'+ (choices||'<option>Không còn món để nâng</option>')+'</select>';
  const card=(key,control)=>'<section class="supplyTile"><div class="supplyName">'+gearIcon('supply-'+key)+'<h3>'+supplyKinds[key].name+' ×'+s.supplies[key]+'</h3></div><p>'+supplyKinds[key].desc+'</p>'+control+'</section>';
  const use=(id,title,enabled)=>'<button class="gold" id="'+id+'"'+(enabled?'':' disabled')+'>'+title+'</button>';
  panel('supplies','Vật phẩm dùng tại sảnh','<div class="suppliesGrid">'+
    card('shard',select+use('useShard','Dùng 1 đá rèn',s.supplies.shard&&choices))+
    card('tea','<p>Thể lực hiện tại: '+recover()+'/'+energyMax+'</p>'+use('useTea','Dùng 1 bùa',s.supplies.tea&&s.energy<=energyMax-2))+
    '</div><div class="row">'+btn('chests','Quay lại kho')+'</div>');
}
function useSupply(key){
 if(battle||mode!=='supplies')return;
 if(key==='shard'){
   const id=$('#forgeTarget').value;
   if(!forgeWithShard(id))return tell('Không dùng được đá rèn cho món này.');
   bar();sound.play('upgrade');supplies();return tell(items[id][0]+' đã lên +'+(s.bag[id]-1));
 }
 if(!useEnergyCharm())return tell('Cần ít nhất 2 ô thể lực trống để dùng bùa.');
 bar();sound.play('loot');supplies();tell('Đã hồi 2 thể lực.');
}
function shopAction(op,id){
  const o=items[id],n=s.bag[id];
  if(!o)return;
  const previous=s.equip[o[1]];
  if(op==='use'&&n)s.equip[o[1]]=id;
  else if(op==='lv'&&n<5){
    if(s.gold<n*95)return tell('Chưa đủ vàng');
    s.gold-=n*95;s.bag[id]++;sound.play('upgrade');
  }else if(op==='buy'&&!n&&o[4]!==null){
    if(s[o[4]]<o[5])return tell('Chưa đủ tiền cho vật phẩm này');
    s[o[4]]-=o[5];grant(id);receipt({[id]:1},true);
  }else return;
  // Updating two rows avoids rebuilding every SVG and losing the shop's scroll position.
  const shop=mode==='shop',scroller=$('.catalog'),scroll=scroller.scrollTop;
  kit=stats(s);save();
  $('#wallet').innerHTML=['gold','gem','ruby'].map(k=>money(k,s[k])).join('');
  $('#modal .wallet').outerHTML=header();
  for(const key of (op==='use'&&previous!==id?[previous,id]:[id])){
    const row=$('.cards article[data-item="'+key+'"]');
    if(row)row.outerHTML=catalogItem(key,shop);
  }
  previewGear(id);scroller.scrollTop=scroll;
  $('#preview-'+id)?.focus({preventScroll:true});
  if(op==='buy')$('#notice').hidden=true;
}
function cost(i){return '<span class="cost">'+gearIcon('energy')+fee[i]+'</span>'}
function paintEnergy(){
  const old=s.energy;
  recover();
  if(s.energy!==old)save();
  const left=Math.max(0,Math.ceil((s.energyAt+periodMs-Date.now())/1000));
  const value=s.energy+'/'+energyMax;
  if(paintEnergy.last!==value){$('#energy').innerHTML=gearIcon('energy')+'<b>'+value+'</b>';paintEnergy.last=value}
  if($('#energyValue'))$('#energyValue').textContent=value;
  if($('#refill'))$('#refill').textContent=s.energy===energyMax?'Đã đầy thể lực':'+1 sau '+clock(left);
}
function energy(){
  panel('energy',trial?'Thể lực thử':'Thể lực','<div class="energyMark">'+gearIcon('energy')+'<b id="energyValue"></b></div><h3 id="refill"></h3><p>Trận mới ở ải này cần '+fee[s.map]+' thể lực. Mỗi 5 phút hồi 1 điểm, kể cả khi đóng game.</p><p>Mở rương hồi 1 điểm. Thắng trùm hồi 2 điểm. Tiếp tục và hồi sinh miễn phí.</p>'+btn('chests','Mở rương'));
  paintEnergy();
}
setInterval(()=>{if(!battle)paintEnergy()},1000);
function checkpoint(){if(battle.training)return;logFindings();s.run=battle.snapshot();recordTrail(s.run);save()}
let keepOld=[];
function showLegacyDeck(){
  const old=s.run.p.deck;
  keepOld=[0,1,2];
  const rows=old.map((q,i)=>'<button id="keepOld'+i+'" aria-pressed="'+(i<3)+'">'+gearIcon(arts[q.id].pose)+'<span>'+arts[q.id].name+'<small>Cấp '+q.rank+'</small></span></button>').join('');
  panel('legacyDeck','Giữ 3 chiêu trong trận cũ','<p>Bỏ chọn một chiêu để đổi. Cấp chiêu, hồi chiêu và thời gian trận được giữ nguyên.</p><div class="oldSkills">'+rows+'</div>'+btn('continueOld','Tiếp tục với 3 chiêu','gold'));
}
function toggleLegacy(i){
  if(mode!=='legacyDeck'||!s.run.p.deck[i])return;
  if(keepOld.includes(i))keepOld.splice(keepOld.indexOf(i),1);
  else if(keepOld.length<Battle.slots)keepOld.push(i);
  else {tell('Bỏ chọn một chiêu trước.');return}
  $('#keepOld'+i).setAttribute('aria-pressed',keepOld.includes(i));
  const b=$('#continueOld');
  b.disabled=keepOld.length!==Battle.slots;
  b.textContent=b.disabled?'Chọn thêm '+(Battle.slots-keepOld.length)+' chiêu':'Tiếp tục với 3 chiêu';
}
function start(map=s.map,restart=false,keep){
  if(restart?!['lost','won'].includes(mode):mode!==(keep?'legacyDeck':'home'))return;
  const continuing=!restart && s.run;
  if(continuing&&s.run.p?.deck?.length>Battle.slots&&!keep)return showLegacyDeck();
  if(!continuing&&!spend(map)){
    if(battle)tell('Cần '+fee[map]+' thể lực. Về sảnh để hồi thêm.');
    else energy();
    return;
  }
  resetDrops();
  s.map=map;
  battle=continuing?Battle.restore(s.run,keep):new Battle(map,{...kit,variant:restart&&map===battle?.map?battle.variant:null});
  resumePickups();
  scene.setup(s.map,false,battle.p);
  checkpoint();
  if(battle.state==='choice'){choice();draw(1)}
  else if(battle.state==='lost'){lost();draw(1)}
  else resumeFight(true);
}
function resumeFight(intro=false){
  setMode('fight');scene.snap=true;syncPoseHistory(battle);
  cueUntil=-1;$('#combatCue').hidden=true;
  if(intro&&s.map===3&&battle.wave===1)cue(festivalPair(battle.p));
  else if(intro)cue(battle.wave===1?'Giữ Đánh để áp sát · Lướt khỏi vùng đỏ':battle.wave===10?islands[s.map].boss:'Đợt '+battle.wave+' · '+islands[s.map].name);
  drawDeck();
}
function drawDeck(){
 const p=battle.p;
 const button=(id,iconId,name,key,kind,desc)=>'<button id="'+id+'" class="'+kind+'" data-hold="'+id+'" aria-label="'+desc+'" title="'+desc+'">'+gearIcon(iconId)+'<small>'+name+'</small><i></i></button>';
 let html='';
 for(let i=0;i<Battle.slots;i++){
  const slot=p.deck[i],a=slot&&arts[slot.id];
  html+=slot?button(i?'cast'+i:'skill',a.pose,(i+1)+' '+a.name.split(' ').at(-1),i+1,'artKey',a.name+' cấp '+slot.rank+' · '+describeArt(slot.id,slot.rank)):'<span class="vacant">'+(i+1)+'</span>';
 }
 const pet=equippedVisual(p,'pet'),move=battle.pet&&petSkills[pet];
 $('#actions').classList.toggle('threeOnly',!move);
 if(move)html+=button('petSkill',pet,'Pet','Q','petKey',items[pet][0]+' · '+move[0]+' · Q · '+move[1]+' giây');
 html+=button('guard','guard','Đỡ','L','','Đỡ · L')+button('dash','dash','Lướt','Space','','Lướt · Space')+button('attack',equippedVisual(p,'weapon'),'Đánh','J','','Đánh · J');
 $('#actions').innerHTML=html;
}
let replaceCard=-1;
function chooseSlot(i){
 replaceCard=i;
 const card=battle.choices[i];
 const options=battle.p.deck.map((q,n)=>btn('swap'+n,(n+1)+' · '+arts[q.id].name+' '+q.rank)).join('');
 panel('choice','Thay bằng '+card.name,'<p>Chọn ô cần đổi. Kỹ năng cũ trong ô sẽ mất.</p><div class="slotGrid">'+options+'</div>'+btn('keepDeck','Quay lại'),false);
}
function confirmSlot(n){
 const c=battle.choices[replaceCard];
 panel('choice','Đổi ô '+(n+1)+'?','<p>'+arts[battle.p.deck[n].id].name+' → '+c.name+'</p><p>'+c.desc+'</p><div class="row">'+btn('keepDeck','Hủy')+btn('accept'+n,'Xác nhận đổi','gold')+'</div>',false);
}
function cardIcon(a){
 const paths=['M5 24L15 34L40 9','M10 6L38 24L10 42Z','M24 5L43 24L24 43L5 24Z','M12 36L24 8L36 36Z','M6 24H42M24 6V42','M9 12L39 36M39 12L9 36','M7 8Q40 12 40 40Q16 38 7 8'];
 return seal(a.pose,a.index%4).replace('</svg>','<path transform="translate(26 26) scale(.4)" fill="#113039" stroke="#fff3c9" stroke-width="5" d="'+paths[Math.floor(a.index/7)%7]+'"/></svg>');
}
function pause(){
  if(!battle||battle.state!=='fight')return;
  if(battle.training){
    panel('pauseMenu','Phòng tập',resultStats()+'<p>Trận chính và thể lực được giữ nguyên.</p><div class="row">'+btn('resume','Tiếp tục','gold')+btn('runStats','Chỉ số')+btn('resetPause','Đặt lại')+btn('leaveRange','Về sảnh')+'</div>',false);return;
  }
  checkpoint();
  const b=battle,p=b.p,pet=equippedVisual(p,'pet');
  panel('pauseMenu',trial?'Tạm dừng · Túi thử':'Tạm dừng','<h3>'+islands[s.map].name+' · '+clock(b.time)+' / 10:00</h3><p>'+clock(b.time)+' · '+b.kills+' quái · Công '+p.atk+' · Giảm đòn '+Math.round(p.def*100)+'%</p>'+
  '<p>'+(items[equippedVisual(p,'weapon')]?.[0]||'')+' · '+(items[pet]?items[pet][0]+' · '+petLabel(pet)+(petSkills[pet]?' · Q':''):'Chưa chọn pet')+'</p><div class="loadout">'+p.deck.map((q,i)=>'<p><b>'+(i+1)+' · '+arts[q.id].name+' '+q.rank+'</b> '+describeArt(q.id,q.rank)+'</p>').join('')+'</div>'+
  btn('resume','Tiếp tục','gold')+'<div class="row">'+btn('runStats','Chỉ số')+btn('settings','Cài đặt')+btn('help','Cách chơi')+btn('exit','Về sảnh')+'</div><p>Về sảnh sẽ lưu trận. Tiếp tục không tốn thể lực.</p>'+btn('abandon','Kết thúc lượt'),false);

}
function bonus(w){return money('gold',35+w*8)+money('gem',w===10?25:4)+(w%3===0||w===10?money('ruby',w===10?10:3):'')+(w%5===0?money('chest',1):'')+(w===10?'<span class="coin bossChestTag" aria-label="'+chestKinds[bossChest(s.map)].name+'">'+chestIcon(bossChest(s.map))+'1</span>':'')}
function choice(){
  sound.play('choice');
  const cards=battle.choices.map((e,i)=>'<button data-pick="'+i+'" class="rank'+e.rarity+'">'+(arts[e.key]?cardIcon(arts[e.key]):seal(sigils[e.key]||emblem(e.key),e.rarity))+'<small>'+e.kind+' · '+(synergy(e.key)||ranks[e.rarity])+'</small><b>'+e.name+'</b><span>'+e.desc+'</span><strong>Chọn '+(i+1)+'</strong></button>').join('');
  panel('choice','Cấp '+battle.level,'<p>'+(battle.pending>1?'Còn '+battle.pending+' lượt chọn. ':'')+'Chọn một kỹ năng cho Mướp.</p><div id="draft">'+cards+'</div>',false);
}
function pick(i,replace){
  if(mode!=='choice')return;
  const c=battle.choices[i];
  if(c?.replace&&replace===undefined){chooseSlot(i);return}
  if(!battle.pick(i,replace))return;
  replaceCard=-1;
  sound.play('upgrade');
  if(battle.state==='won'){cleared(10);return}
  checkpoint();
  if(battle.state==='choice')choice();
  else{resumeFight();cue(c.name+' · Cấp '+battle.level)}
}
function cleared(w){
  if(battle.training||w<=(battle.paidThrough||0))return;
  const pack=awardFor(w,battle.paidEarly===w);
  battle.paidThrough=w;grantCoins(pack);
  if(w<10){
    dropLoot(pack,battle.p);
    cue(battle.wave===10?'Trùm xuất hiện':'Đợt '+battle.wave);
    sound.scene(battle.wave===10?4:s.map===3?5:s.map+1,battle.map);
    checkpoint();return;
  }
  issuePrize();
  pack[grantBossChest(s.map)]=1;
  if(battle.newPrize)pack[battle.variant]=1;
  if(s.map===3){
    if(!s.wins[3])pack.festival=1;
    tally(pack);festivalWin();receipt(pack,true);return;
  }
  const id=['fox','fire','crown'][s.map],duplicate=!!s.bag[id],msg=grant(id);
  if(duplicate)pack.gold+=160;else pack[id]=1;
  tally(pack);
  s.wins[s.map]++;s.run=null;recover(2);save();sound.play('win');
  panel('won',s.wins.slice(0,3).every(Boolean)?'Hộ vệ Tam Giới':'Chiến thắng!', '<div class="winsign">'+icon('lotus')+'</div><h3>'+islands[s.map].name+' · '+clock(battle.time)+' · '+battle.kills+' quái · '+battle.xpTotal+' XP</h3><div class="wallet">'+bonus(w)+'</div><p>'+ (s.wins.slice(0,3).every(Boolean)?'Ba cánh cổng đã an toàn. Mướp cùng dân làng mở tiệc mừng!':'Mướp đã giải phóng hòn đảo. Những cánh cổng khác vẫn đang chờ.')+'</p>'+pickupLog()+resultStats()+item(id,'')+'<p>'+msg+' · Hồi 2 thể lực (tối đa 20)</p><div class="row">'+btn('exit','Về sảnh')+btn('retry','Chơi lại '+cost(s.map))+btn('advance','Ải kế '+cost((s.map+1)%islands.length),'gold')+'</div>',false);
  receipt(pack,true);
}
function lost(){
  sound.play('lose');
  panel('lost',battle.timedOut?'Hết giờ · 10:00':'Mướp cần nghỉ sức','<h3>Đợt '+battle.wave+' · '+battle.kills+' quái · '+clock(battle.time)+'</h3>'+pickupLog()+resultStats()+'<p>Canh vùng đỏ sắp khép lại để lướt hoặc đỡ đòn.</p>'+
    (battle.usedRevive?'':btn('revive','Hồi sinh miễn phí ×1','gold'))+'<div class="row">'+btn('retry','Chơi lại '+cost(s.map))+btn('exit','Về sảnh')+'</div>',false);
}
function back(){
  if(mode==='purchaseFit'){renderStats();return true}
  if(mode==='statSheet'){exitStats();return true}
  if(mode==='home')return false;
  if(mode==='fight')pause();
  else if(mode==='pauseMenu')resumeFight();
  else if(!['choice','won','lost'].includes(mode)){
    const journal=mode==='journal';
    battle?pause():home();
    if(journal)$('#journal').focus({preventScroll:true});
  }
  return true;
}
function action(id){
  if(!id)return;
  if(mode==='choice'){
    if(id==='keepDeck'){replaceCard=-1;choice()}
    if(id.startsWith('swap'))confirmSlot(+id.at(-1));
    if(id.startsWith('accept'))pick(replaceCard,+id.at(-1));
    return;
  }
  sound.unlock();sound.play('click');
  if(mode==='legacyDeck'&&id.startsWith('keepOld'))return toggleLegacy(+id.slice(7));
  if(id==='continueOld'&&mode==='legacyDeck'&&keepOld.length===Battle.slots)return start(s.map,false,keepOld.slice().sort((a,b)=>a-b));
  if(fitAction(id))return;
  if(roomAction(id==='resetPause'?'resetRange':id))return;
  const basic={pouch:pouchPanel,changePouch,refillPouch,festivalGuide,energy,skins:skinPanel,applySkin:applyLook,role:showRole,settings,shop:()=>{tab='all';inventory(true)},gear:()=>{tab='all';inventory()},chests,openChest,openDawn:()=>openChest('dawn'),openEclipse:()=>openChest('eclipse'),supplies,useShard:()=>useSupply('shard'),useTea:()=>useSupply('tea'),help,journal:showJournal,updates,map:showMap,prev:()=>selectMap((s.map+islands.length-1)%islands.length),next:()=>selectMap((s.map+1)%islands.length),start,pause,resume:()=>resumeFight(),close:back,
    checkUpdate:()=>updater.check(),applyUpdate:()=>updater.apply(),
    lite:()=>{s.lite=!s.lite;save();syncGameRate();settings()},
    showFrameRate:()=>{s.showFps=s.showFps!==true;save();syncFrameCounter();settings()},
    motion:()=>{s.reduced=scene.reduced=!scene.reduced;document.documentElement.classList.toggle('quiet',s.reduced);save();settings()},
    music:()=>{s.music=!s.music;sound.enable(s.music);if(s.music)sound.unlock();save();settings()},
    full:()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(settings).catch(()=>tell('Thiết bị chưa hỗ trợ'))},
    exit:()=>{if(mode==='lost')s.run=null;home()},
    revive:()=>{if(battle.revive()){checkpoint();resumeFight();cue('Hồi sinh!')}},
    abandon:()=>panel('confirm','Kết thúc lượt?','<p>Bạn giữ tiền và vật phẩm đã nhận. Kỹ năng trong trận sẽ mất.</p>'+btn('confirmAbandon','Kết thúc lượt','gold')),
    confirmAbandon:()=>{s.run=null;home()},
    retry:()=>start(s.map,true),
    advance:()=>start((s.map+1)%islands.length,true)
  };
  if(basic[id])basic[id]();
  else if(id.startsWith('skin-'))chooseLook(id.slice(5));
  else if(id.startsWith('fps')){s.fps=id==='fps120'?120:60;save();syncGameRate();settings()}
  else if(id.startsWith('island'))selectMap(+id.at(-1));
  else if(id.startsWith('replace')){s.run=null;selectMap(+id.at(-1))}
  else if(id.startsWith('class')){s.role=+id.at(-1);bar();showRole()}
  else if(id.startsWith('preview-'))previewGear(id.slice(8));
  else if(id.startsWith('tab-')){tab=id.slice(4);fairFilter='all';inventory(mode==='shop')}
  else if(id.includes('-'))shopAction(...id.split('-'));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){const row=e.target.closest('.cards article');if(row){previewGear(row.dataset.item);sound.play('click')}return}
  if(!b||b.disabled||b.dataset.hold)return;
  if(b.dataset.pick!==undefined)pick(+b.dataset.pick);
  else action(b.dataset.action||b.id);
});
