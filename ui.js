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
 kiln:{name:'Hỏa Ngục Rạn Giáp',map:1,prize:'Tinh thạch lửa',icon:'hammer',objective:'Phá lò giáp',hint:'Đến hai hình thoi vàng, giữ Phá cạnh lò. Lướt qua cú nện để đánh lõi rồi rời vệt lửa.'},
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
 parry:'Lướt qua cú nện làm nứt giáp trong 5 giây.',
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
 const deck=selected||kit.mainArts;
 battle=new Battle(s.map,kit);battle.practice(count);
 battle.p.deck=deck.slice(0,Battle.slots).map(id=>({id,rank:1,cd:0}));
  battle.p.skillPlan=[...battle.p.deck.map(q=>q.id)];battle.p.openSlots=battle.p.deck.length;
 scene.setup(s.map,false,battle.p);resumeFight();draw(1);
}
function classRoom(){
 const opts=techniques.map(a=>'<option value="'+a.key+'">'+a.name+'</option>').join('');
 panel('room','Phòng tập','<p>Không tốn thể lực, không nhận thưởng. Trận đang lưu được giữ nguyên.</p><p class="currentFit">'+outfitLine(s.equip)+'</p><label class="sample">Thử cùng '+arts[kit.opening].name+'<select id="testArt"><option value="">Bộ 3 chiêu đang dùng</option><option value="only">Chỉ dùng vũ khí</option>'+opts+'</select></label><div class="roomBar">'+btn('single','Một bia','gold')+btn('multi','Năm bia')+btn('hallBack','Dị bản')+'</div>');
}
function roomAction(id){
 if(id==='realm'||id==='hallBack'){hall();return true}
 if(id==='presets'){showPresets();return true}
 if(id==='records'){records();return true}
 if(id==='dojo'){classRoom();return true}
 if(id==='single'||id==='multi'){
   const k=$('#testArt').value;
   training(id==='single'?1:5,k==='only'?[kit.opening]:k&&k!==kit.opening?[kit.opening,k]:null);return true;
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
     (s.presets??=[])[n]={equip:{...s.equip},role:s.role,mainArts:kit.mainArts.slice(1)};save();showPresets();tell('Đã lưu bộ '+(n+1));
   }else{
     const o=s.presets?.[n];if(!o)return true;
     if(!Object.entries(o.equip).every(([k,v])=>k==='aid'||!v||s.bag[v]&&items[v]?.[1]===k)){tell('Thiếu món trong túi');return true}
     s.equip={...o.equip};s.role=o.role;if(o.mainArts)s.mainArts=o.mainArts.slice(0,2);bar();showPresets();tell('Đã mặc bộ '+(n+1));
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
 $('#lobbyRotateHint').textContent=scene.reduced?'Vuốt ngang để xoay':'Tự xoay · Có thể vuốt ngang';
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
function chapterGear(i){
 const id=bossGifts[i],art=['moon','fracture','mirror','storm'][i];
 const [name,,,desc]=items[id];
 return '<details class="chapterGear"><summary>Chiêu và bảo vật · '+name+'</summary>'+
  '<div data-art="'+art+'">'+skillGlyph(arts[art])+'<span><b>'+arts[art].name+'</b><small>'+describeArt(art)+'</small></span></div>'+
  '<div data-gift="'+id+'">'+gearIcon(emblem(id))+'<span><b>'+name+'</b><small>'+desc+'</small><small>Nhặt rương chính sau khi hạ trùm · '+(s.bag[id]?'Đã có trong túi':'Chưa sở hữu')+'</small></span></div></details>';
}
function showJournal(){
  const marked=(i)=>s.explorationTrails?.[i]===true;
  const victories=(i)=>Math.max(0,Math.floor(Number(s.wins[i])||0));
  const total=islands.reduce((n,_,i)=>n+Number(marked(i))+Number(victories(i)>0),0);
  const card=(m,i)=>{
    const trail=marked(i),wins=victories(i);
    return '<article class="journalCard" data-map="'+i+'">'+atlasPlate(i)+
      '<div><h3>'+m.name+'</h3><section class="chapterBeat"><b>'+m.chapter+'</b><p>'+m.story+'</p><small>Di vật · '+m.relicLore+'</small></section>'+(wins?'<section class="chapterBeat chapterReveal"><b>Dấu vết hé lộ</b><p>'+m.reveal+'</p></section>':'<section class="chapterBeat chapterReveal"><b>Dấu vết còn kín</b><p>Hạ '+m.boss+' để tìm manh mối kế tiếp.</p></section>')+'<ul>'+
      '<li class="'+(trail?'earned':'')+'">'+chestIcon('star')+'<span><b>'+journalTrails[i]+'</b><small>'+
      (trail?'Đã mở rương bí mật':'Chưa mở rương bí mật')+'</small></span></li>'+
      '<li class="'+(wins?'earned':'')+'">'+icon('blade')+'<span><b>'+m.boss+'</b><small>'+
    (wins?'Đã hạ trùm '+num(wins)+' lần':'Chưa hạ trùm')+'</small></span></li></ul>'+chapterGear(i)+'</div></article>';
  };
  panel('journal','Sổ thám hiểm','<div class="journalCover"><div><b>'+(total===8?'Huy hiệu: Dấu ấn Tam Giới':'Dấu ấn Tam Giới')+
    '</b><small>'+campaign.prologue+'</small><small>Mở rương bí mật sau đợt 3 và hạ trùm từng ải để ghi dấu.</small></div>'+
    '<output class="journalTally" aria-label="'+total+' trên 8 dấu ấn">'+total+'/8</output></div>'+
  (campaign.complete(s.wins)?'<details class="chapterBeat journalFinale"><summary>Đọc lại hồi kết · Bốn cổng đã đủ</summary><p>'+campaign.finale+'</p></details>':'')+
  '<div class="journalGrid">'+islands.map(card).join('')+'</div>'+btn('records','Nhật ký dị bản'));
  $('#close').focus({preventScroll:true});
}
function showMap(){
  panel('maps','Bản đồ Tam Giới','<p class="atlasBrief"><b>'+campaign.title+'</b> · '+campaign.prologue+'</p><div class="atlasGrid">'+islands.map((v,i)=>'<button id="island'+i+'" class="atlasCard'+(i===s.map?' selected':'')+'" aria-current="'+(i===s.map?'true':'false')+'">'+atlasPlate(i)+'<span class="atlasLabel"><b>'+v.name+'</b><em>'+atlasNotes[i]+'</em><small>'+v.boss+(s.wins[i]?' · '+s.wins[i]+' lần thắng':'')+'</small></span>'+cost(i)+'</button>').join('')+'</div><p class="atlasBrief"><b>'+islands[s.map].chapter+'</b> · '+islands[s.map].story+'</p><p class="atlasBrief"><b>Trùm lúc 5:00 · Tối đa 10 phút.</b> Di chuyển tự do, dùng bản đồ nhỏ tìm khu giao chiến và chọn 1 trong 3 kỹ năng mỗi lần lên cấp.</p>');
}
function selectMap(i){
  if(i===s.map){home();return}
  if(s.run)return panel('change','Đổi vùng khám phá?','<p>Đổi ải sẽ kết thúc lượt hiện tại. Vật phẩm và tiền đã nhận vẫn thuộc về bạn.</p>'+btn('replace'+i,'Đổi sang '+islands[i].name,'gold'));
  s.map=i;home();
}
// Ground, collected totals and the wallet share a single profile checkpoint.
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
  for(const f of battle.ground||[])attachDrop(f);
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
// Only the saveable ground ledger owns a reward. DOM nodes project that ledger
// and never credit the wallet. Leaving a zone or the app does not lose a drop.
const dropTick=()=>battle.ticks+(battle.lootTicks||0);
function attachDrop(f){
  const group=document.createElement('div');
  group.className='pickupBurst';group.dataset.drop=f.kind;
  // Show the most valuable pieces first, on a single footprint.
  const value=id=>Object.hasOwn(items,id)?6:id==='dawn'||id==='eclipse'?5:id==='star'?4:id==='ruby'?3:id==='gem'?2:1;
  const icons=Object.keys(f.pack).sort((a,b)=>value(b)-value(a)).slice(0,3);
  for(const id of icons){
    const info=pickupInfo(id);if(!info)continue;
    const piece=document.createElement('span');
    piece.innerHTML=info[1];piece.dataset.loot=id;group.append(piece);
  }
  if(f.kind==='spoils'&&f.pack.gold){
    group.classList.add('goldStack');
    const amount=document.createElement('b');amount.textContent=f.pack.gold;group.append(amount);
  }
  pickupAir.append(group);falling.push({group,f});
}
function dropSpot(at){
  const p=battle.p;
  const place=(x,z)=>WorldRoute.ground(battle,{x,z},.6);
  const valid=q=>Math.hypot(q.x-p.x,q.z-p.z)>1.85;
  if(at&&Number.isFinite(at.x)&&Number.isFinite(at.z)){
    const q=place(at.x,at.z);if(valid(q))return q;
  }
  // A close-range kill must not spawn inside the pickup circle. Try the opposite
  // direction too, as both the secret road and bridges have narrow edges.
  const yaw=at?Math.atan2(at.x-p.x,at.z-p.z):p.yaw;
  for(const turn of [0,Math.PI,Math.PI/2,-Math.PI/2]){
    const q=WorldRoute.trim(battle,p,{x:p.x+Math.sin(yaw+turn)*2.7,z:p.z+Math.cos(yaw+turn)*2.7},.39);
    if(valid(q))return place(q.x,q.z);
  }
  return place(p.x+2.5,p.z);
}
// Several unclaimed waves can end at the same coordinates. Keep their
// icons off one another and on the same stretch of connected ground.
function freeSpot(q){
  const b=battle,p=b.p,prior=b.ground;
  if(!prior?.length||prior.every(a=>(a.x-q.x)**2+(a.z-q.z)**2>=3.24))return q;
  let best=q,room=0;
  for(let i=0;i<72;i++){
    const a=i*2.4,r=2.05+Math.floor(i/14)*1.5;
    const t=WorldRoute.trim(b,q,{x:q.x+Math.sin(a)*r,z:q.z+Math.cos(a)*r},.6);
    if(Math.hypot(t.x-p.x,t.z-p.z)<=1.85)continue;
    let gap=Infinity;
    for(const v of prior)gap=Math.min(gap,(v.x-t.x)**2+(v.z-t.z)**2);
    if(gap>room){best=t;room=gap}
    if(room>=3.24)break;
  }
  return best;
}
function dropLoot(pack,at,kind='wave',origin,index=0){
  if(!battle||battle.training)return;
  const pos=origin?at:freeSpot(dropSpot(at));
  const f={...pos,start:dropTick(),pack,kind};
  if(origin){
    f.fromX=origin.x;f.fromZ=origin.z;f.arc=32+(index*3)%11;
    f.high=1.9+.27*(index%4);
  }
  (battle.ground??=[]).push(f);attachDrop(f);
}
function firstDrop(){
  if(battle.training||battle.wave>=10||battle.paidEarly===battle.wave)return;
  battle.paidEarly=battle.wave;
  dropLoot({gold:5,gem:1},battle.lastFallen,'first');
  if(battle.wave===1)cue('Chạy đến đồ rơi để nhặt');
  checkpoint();
}
function takePack(f,received){
  const pack=f.pack;
  for(const [id,n] of Object.entries(pack)){
    if(Object.hasOwn(coinNames,id))s[id]+=n;
    else if(id==='star')s.chest+=n;
    else if(id==='dawn'||id==='eclipse')s.chestStock[id]+=n;
    else if(Object.hasOwn(supplyKinds,id))s.supplies[id]+=n;
    else if(Object.hasOwn(items,id)){
      for(let j=0;j<n;j++){
        if(s.bag[id])received.gold=(received.gold||0)+160;
        const msg=grant(id);
        if(f.kind==='boss')battle.bossLootMessage=msg;
      }
    }else continue;
    received[id]=(received[id]||0)+n;
  }
  if(f.kind==='boss')battle.bossLoot=true;
  if(f.kind==='boss'||f.kind==='spoils')battle.bossTaken++;
}
function collectNearby(){
  const b=battle,p=b.p;
  if(!b.ground?.length||mode!=='fight'||b.state!=='fight'||b.training)return;
  let received;
  for(let i=b.ground.length-1;i>=0;i--){
    const f=b.ground[i];
    if(dropTick()-f.start<(f.arc||18))continue;
    const r2=(p.x-f.x)**2+(p.z-f.z)**2;
    const help=b.pet&&p.petId==='fairOtter'&&b.pet.cd<=0;
    if(r2>(help?1.35**2:.9**2))continue;
    if(help)b.gatherDrop(f,Object.keys(f.pack).length);
    takePack(f,received??={});b.ground.splice(i,1);
    const j=falling.findIndex(h=>h.f===f);
    if(j!==-1)falling.splice(j,1)[0].group.remove();
  }
  if(!received)return;
  tally(received);
  if(b.collecting&&!b.ground.length){finishVictory(received);return}
  checkpoint();receipt(received);
}
function paintDrops(a){
  if(!falling.length||mode!=='fight')return;
  const view=scene.view,quiet=scene.reduced,now=dropTick()+a-1;
  for(const entry of falling){
    const {f,group}=entry;
    const v=Math.min(1,Math.max(0,(now-f.start)/(f.arc||18))),drop=Math.min(1,v/.69);
    const flight=!!f.arc&&!quiet,across=flight?1-(1-drop)**1.38:1;
    const xx=flight?f.fromX+(f.x-f.fromX)*across:f.x,zz=flight?f.fromZ+(f.z-f.fromZ)*across:f.z;
    const [x,y]=view.project(xx,0,zz);
    if(x<-38||x>innerWidth+38||y<-6||y>innerHeight+50){
      if(!group.hidden)group.hidden=true;
      continue;
    }
    if(group.hidden)group.hidden=false;
    const bounce=Math.max(0,1-Math.abs(v-.84)/.155);
    const height=flight?.65*(1-drop)+4*f.high*drop*(1-drop)+.39*bounce:0;
    const lift=quiet?0:flight?y-view.project(xx,height,zz)[1]:Math.min(49,innerHeight*.139)*(1-drop*drop+.21*bounce);
    group.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if(entry.landed)continue;
    if(v>=1)entry.landed=true;
    const coins=!!f.pack.gold&&f.kind==='spoils',count=group.children.length-Number(coins);
    if(coins)group.lastChild.style.visibility=v>=.82||quiet?'visible':'hidden';
    for(let k=0;k<count;k++){
      const span=group.children[k],side=k-(count-1)/2,dx=side*(quiet?14:7+7*drop);
      const spin=quiet?0:flight?(f.arc%2?-1:1)*163*(1-drop):side*(1-drop)*52;
      span.style.transform='translate(-50%,-50%) translate('+dx+'px,'+(-10-lift+Math.abs(side)*2)+'px) rotate('+spin+'deg)';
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
  panel('help','Sổ tay hành trình','<div class="manual"><p class="atlas-help"><b>Đi khắp bản đồ:</b> Theo bản đồ nhỏ ở góc phải. Lính, quái và cả trùm có thể đuổi bạn qua cầu và đánh ở đảo khác.</p><p><b>Di chuyển</b> bằng cần trái hoặc WASD, phím mũi tên. Giữ Đánh (J) để liên kích. Khi đứng yên, Mướp tự áp sát mục tiêu.</p>'+
    '<p>Quái và lính trong 5 phút đầu. Giữ Đánh để đi tới sân tiếp theo. Hạ trùm từ 5:00 trước khi đồng hồ chạm 10:00. Dấu chân bí mật mở từ đợt 4.</p>'+
    '<p><b>Nhặt đồ</b> · Đi tới chấm vàng trên bản đồ. Chỉ đồ đã nhặt mới vào túi. Hạ trùm xong có 30 giây để nhặt 11 cụm và cả đồ còn sót lại. Bốn đống vàng có tổng 500, 660, 820 hoặc 980 vàng tùy ải. Rương chính có viền vàng lớn. Hết giờ vẫn thắng, chỉ giữ đồ đã nhặt. Tạm dừng → Cài đặt để xem đồ đã nhặt.</p>'+
    '<p><b>Tiệm → Quay đồ</b> · Chọn quầy Kim cương hoặc Ruby đỏ. Bấm ? để xem tỷ lệ và danh sách riêng của từng quầy. Mỗi lượt quay ×10 tính 10 lần độc lập.</p><p><b>Rèn và ghép</b> · Rèn bằng vàng hoặc đá chỉ tăng chỉ số. Ghép 2 bản dư cùng tên để tăng bậc, mở nội tại và tăng trần rèn. Món trùng khi quay, mở rương hoặc nhặt được giữ làm bản dư và tặng thêm 160 vàng.</p>'+
    '<p>Trong Túi đồ, chọn vũ khí, ấn, trang bị và một pet. Mỗi trận có tối đa 3 chiêu chính (1–3, K dùng ô đầu). Chạm nút Pet hoặc nhấn Q để ra lệnh cho pet chủ động. Pet bị động tự giúp Mướp, không có nút riêng. Vào Túi đồ → Chọn chiêu để xếp ô 2 và 3. Ô 1 theo vũ khí. Mỗi cấp XP chỉ nâng một trong ba đề xuất từ bộ đang dùng. Mỗi cấp chiêu thêm 20% hệ số gốc. Tăng sức mạnh theo cấp chỉ áp dụng trong trận đó. Phím cách để lướt.</p>'+
    '<p>Tránh hai nhánh đao của Xích Vân. Lướt đúng lúc vòng lửa nổ để phá giáp Hỏa Ngục. Đứng giữa lồng băng để phản công Nữ vương. Tới gần đèn rồi giữ E hoặc nút thắp đèn khi Kỳ Lân thổi tắt đèn.</p>'+ 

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
const fairColumns=[['hp','Sinh lực','HP'],['ki','Nội lực','Ki'],['atk','Tấn công','Công'],['def','Giảm sát thương','Thủ'],['crit','Tỉ lệ chí mạng','Chí mạng'],
 ['critDamage','Sát thương chí mạng','ST chí mạng'],['armorPoints','Giáp','Giáp'],['penetration','Xuyên giáp','Xuyên giáp'],
 ['lifeSteal','Hút máu','Hút máu'],['kiSteal','Hút Ki','Hút Ki'],['blast','Sát thương nổ','ST nổ']];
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
     const val=o=>key==='def'?Math.round(o.def*10000)/100:key==='hp'?o.maxHp??o.hp:key==='ki'?o.maxKi??o.ki:o[key]??(key==='critDamage'?150:0);
     const suffix=['crit','def','lifeSteal','kiSteal','critDamage','blast'].includes(key)?'%':'';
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
  const passive=Object.entries((live?p:valuesFor(equip)).awake||{}).map(([k,v])=>'<p><b>'+slots[k]+' · '+ranks[v]+'</b> · '+traitText(k,v)+'</p>').join('');
  return '<div class="tryNotes">'+(w?'<p>'+gearIcon(emblem(weapon))+'<b>'+items[weapon][0]+'</b> · '+items[weapon][3]+'</p>':'')+
    (ability?'<p><b>'+ability.name+'</b> · '+describeArt(ability.key)+'</p>':'')+
    (pet&&items[pet]?'<p>'+gearIcon(emblem(pet))+'<b>'+items[pet][0]+'</b> · '+items[pet][3]+'</p>':'')+passive+'</div>';
}
function renderStats(focus){
  const {base,draft,run}=inspector;
  const a=run?battle.p:valuesFor(base),v=run?battle.p:valuesFor(draft);
  const scroll=focus?$('#modal .fitScroll')?.scrollTop||0:0;
  const price=run?null:fitPrice(draft);
  const head=run?'Chỉ số trong trận':trial?'Phối đồ · Túi thử':'Chỉ số và phối đồ';
  const buttons=run?'':'<div class="fitChips">'+quickFits.map(([name],i)=>btn('trySet'+i,name)).join('')+btn('tryMine','Đồ đang mặc')+'</div>';
  const vals='<section class="fitNumbers">'+statBoard(a,v,run)+
   '<p class="fitGuide">'+(run?'Chí mạng đã trúng '+(battle.report.critHits||0)+' lần. ':'Mốc · '+items[base.weapon][0]+' · '+(items[base.pet]?.[0]||'Không pet')+'<br>')+'Giáp giảm sát thương sau Thủ theo tỉ lệ giáp / (100 + giáp). Mỗi điểm xuyên bỏ qua 1 giáp địch, không xuống dưới 0. Chí mạng chỉ áp dụng cho đòn thường, tối đa 55%.'+(run?'':' Chênh lệch tỉ lệ tính theo điểm %.')+'</p><p class="fitGuide">Hút từ đòn thường theo sát thương thực. Mỗi giây tối đa 4% HP và 10 Ki. Nổ quanh mục tiêu trong 2,4 m theo % công, hồi 2,4 giây.</p>'+
    (run?'<p class="fitGuide">Đã hút '+displayN(battle.report.lifeStolen||0)+' HP · '+displayN(battle.report.kiStolen||0)+' Ki · Nổ '+(battle.report.blastDamage||0)+' sát thương.</p>':'')+'</section>';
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
  if(mode==='artPlanner'&&/^artPlan[1-5]$/.test(e.target.id)){
    const i=Number(e.target.id.at(-1)),j=artPlan.indexOf(e.target.value),k=e.target.value;
    if(!Object.hasOwn(arts,k)||k===artPlan[0])return previewArts();
    if(j>0&&j!==i)artPlan[j]=artPlan[i];
    artPlan[i]=k;previewArts();return;
  }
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
  const [name,k,,desc]=items[id],r=itemTier(id);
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
    const lv=n?btn('forge-'+id,'Rèn · Ghép'+(spareCount(id)?' ('+spareCount(id)+')':'')):'';
    const buy=n?'<em>Đã có</em>':o[4]===null?'<em class="relicDrop">Chỉ rơi từ rương</em>':btn('buy-'+id,money(o[4],o[5]));
    return item(id,'<aside>'+(shop?buy:use+lv)+'</aside>',true);
}
let forging=null;
function forgeRoom(id){
  if(battle||!s.bag[id]||!Object.hasOwn(items,id))return;
  if(mode==='gear')forging={id,scroll:$('.catalog').scrollTop};
  if(forging?.id!==id)return;
  const [name,slot,base]=items[id],tier=itemTier(id),lv=s.bag[id]-1,cap=forgeCap(id);
  const cost=forgeCost(id),copies=spareCount(id),offer=sparePrice(id),source=gearChest(id);
  const canRank=tier<topTier,canForge=lv<cap;
  const one=forgeStats(slot,lv+1),now=forgeStats(slot,lv);
  for(const key in one)one[key]-=now[key];
  const act=(id,label,ok)=>'<button class="gold" id="'+id+'"'+(ok&&writable?'':' disabled')+'>'+label+'</button>';
  const rankHint=canRank?'<b>'+ranks[tier]+' → '+ranks[tier+1]+'</b><small>'+statText(rankStats(slot,1))+' · Mở rèn +'+(cap+2)+'</small>':'<b>Đã đạt bậc Thần thoại</b>';
  const goldHint=canForge?'<b>+'+lv+' → +'+(lv+1)+' · Tối đa +'+cap+'</b><small>'+statText(one)+' · Giữ nguyên nội tại</small>':
    '<b>Đã rèn tối đa +'+cap+'</b><small>'+(canRank?'Ghép bậc để rèn tiếp.':'Đã đạt giới hạn cuối.')+'</small>';
  const next=canRank?(copies>=2?act('askFuse','Ghép 2 bản dư',true):offer?
      act('askCopies','Mua '+offer.n+' bản '+money(offer.key,offer.cost),s[offer.key]>=offer.cost):
      '<small>Tìm trong '+(source?chestKinds[source].name:'rương')+'</small>'):'';
  const passive=tier>base?'<strong>Nội tại · '+ranks[tier]+'</strong> '+traitText(slot,tier):
    '<strong>Nội tại ẩn · '+hiddenTraits[slot][0]+'</strong> Ghép bậc để đánh thức.';
  panel('forgeRoom',trial?'Rèn · Túi thử':'Rèn và ghép',header()+
    '<div class="forgeMain"><div class="forgeIntro">'+seal(emblem(id),tier)+'<div><b>'+name+' +'+lv+'</b> · '+ranks[tier]+
    (s.equip[slot]===id?' · Đang dùng':'')+'<small>'+passive+'</small></div></div>'+
    '<div class="forgePair"><section class="goldForge"><h3>Rèn bằng vàng</h3>'+goldHint+
    (canForge?act('lv-'+id,'Rèn '+money('gold',cost),s.gold>=cost):'')+'</section>'+
    '<section class="copyForge"><h3>Ghép bậc · '+copies+(canRank?'/2':'')+' bản dư</h3>'+rankHint+next+'</section></div>'+
    '<small class="forgeNote">'+(s.run?'Trận đã lưu giữ nguyên. ':'')+(canRank?'Chỉ dùng bản dư cùng tên. Giữ món chính, cấp rèn và trang bị.':'Bạn vẫn giữ tất cả bản dư.')+'</small></div>');
}
function askForge(buy){
  if(mode!=='forgeRoom'||!forging)return;
  const {id}=forging,[name,slot]=items[id],offer=sparePrice(id),tier=itemTier(id);
  if(tier>=topTier||(buy?!offer:spareCount(id)<2))return;
  forging.tier=tier;forging.want=buy?offer.n:0;
  const copy=buy?'<p>Mua '+offer.n+' bản dư với '+money(offer.key,offer.cost)+'. Chưa ghép và không nhận vàng thưởng.</p>':
    '<p>Dùng 2 bản dư để lên <b>'+ranks[tier+1]+'</b> · '+statText(rankStats(slot,1))+' · Mở rèn +'+(forgeCap(id)+2)+'.</p>'+
    '<p><b>Nội tại mới</b> · '+traitText(slot,tier+1)+'</p>';
  panel('forgeConfirm',buy?'Mua bản dư?':'Ghép lên bậc?',item(id,'')+copy+
    '<div class="row">'+btn('forgeCancel','Quay lại')+btn('forgeYes',buy?'Mua '+offer.n+' bản':'Ghép ngay','gold')+'</div>');
}
function forgeAction(id){
  if(!forging||!['forgeRoom','forgeConfirm'].includes(mode))return false;
  const f=forging,key=f.id;
  if(id==='askFuse'||id==='askCopies'){askForge(id==='askCopies');return true}
  if(id==='forgeCancel'){forgeRoom(key);return true}
  let done,info;
  if(id==='forgeYes'&&mode==='forgeConfirm'){
    done=f.want?buySpares(key,f.want):fuseItem(key,f.tier);
    info=f.want?'Đã đủ 2 bản dư để ghép.':'Đã lên '+ranks[itemTier(key)]+' · '+hiddenTraits[items[key][1]][0];
  }else if(id==='lv-'+key&&mode==='forgeRoom'){
    done=forgeItem(key);info=items[key][0]+' +'+(s.bag[key]-1);
  }else return false;
  if(!done){tell('Chưa thể nâng. Tiền và vật phẩm được giữ nguyên.');return true}
  bar();sound.play('upgrade');forgeRoom(key);tell(info);return true;
}
function rollShop(){
  const shops=Object.entries(rollPools).map(([key,pool])=>{
    const rates=[...pool.bands].reverse().map(g=>'<span>'+g.pct+'% '+ranks[g.tier]+'</span>').join('');
    const sample=(key==='gem'?['arm8','arm7','fairFan']:['fairPhoenix','fairBamboo','fairCrossbow'])
      .map(id=>'<span title="'+items[id][0]+'">'+gearIcon(id)+'</span>').join('');
    const buttons=[1,10].map(n=>{
      const cost=pool.price*n;
      return '<button data-draw="'+key+'" data-times="'+n+'" id="draw-'+key+'-'+n+'" '+(s[key]<cost||!writable?'disabled':'')+
        ' aria-label="Quay '+n+' lần với '+cost+' '+pool.label+'">Quay ×'+n+money(key,cost)+'</button>';
    }).join('');
    return '<article class="rollSide '+key+'"><div class="rollTitle">'+gearIcon(key)+'<b>'+pool.label+'</b>'+
      '<button id="info-'+key+'" aria-label="Tỷ lệ và danh sách vật phẩm '+pool.label+'">?</button></div>'+
      '<div class="rollSample">'+sample+'</div><div class="rollRates">'+rates+'</div><div class="rollButtons">'+buttons+'</div></article>';
  }).join('');
  panel('rollShop','Quay vật phẩm',header()+'<div class="rollGrid">'+shops+'</div>'+
    '<div class="rollFooter"><label class="skipRoll"><input id="skipRoll" type="checkbox" '+(s.skipRoll?'checked':'')+'> Mở ngay, bỏ lật thẻ</label><small>'+(writable?'Món trùng · 1 bản dư và 160 vàng.':'Không lưu được. Đã khóa quay để giữ tiền.')+'</small>'+btn('returnShop','Cửa hàng')+'</div>');
}
function rollInfo(key){
  if(mode!=='rollShop'||!Object.hasOwn(rollPools,key))return;
  const pool=rollPools[key];
  const table=[...pool.bands].reverse().map(b=>{
    const each=(b.pct/b.ids.length).toLocaleString('vi-VN',{maximumFractionDigits:4});
    return '<section class="rollGroup"><h3>'+ranks[b.tier]+' · '+b.pct+'% <small>'+b.ids.length+' món, mỗi món '+b.pct+'% ÷ '+b.ids.length+'</small></h3>'+
      '<div class="poolItems">'+b.ids.map(id=>'<div data-prize="'+id+'" data-tier="'+b.tier+'">'+gearIcon(id)+
      '<span><b>'+items[id][0]+'</b><small>'+slots[items[id][1]]+' · '+ranks[b.tier]+'</small></span><strong>≈ '+each+'%</strong></div>').join('')+'</div></section>';
  }).join('');
  panel('rollInfo',pool.label+' · Tỷ lệ mỗi lượt','<p>Chọn độ hiếm theo tỷ lệ bên dưới rồi chia đều cho các món cùng bậc. ×10 là 10 lượt độc lập. Món trùng được giữ làm bản dư để ghép và tặng thêm 160 vàng.</p>'+
    '<div class="poolScroll" tabindex="0">'+table+'</div>'+btn('returnRoll','Về quay đồ'));
}
function doRoll(key,count){
  if(mode!=='rollShop')return;
  const draw=rollGear(key,count);
  if(!draw){tell('Quay chưa thành công. Bạn vẫn giữ nguyên số dư.');return}
  bar();sound.play('pickup');
  const cells=draw.picks.map(({id,duplicate},i)=>{
    const [name,,rank]=items[id];
    const opened=s.skipRoll===true;
    return '<article class="rollPrize rank'+rank+(opened?' revealed':' faceDown')+'" data-result="'+id+'" data-reveal="'+(opened?'':'1')+'" tabindex="'+(opened?'-1':'0')+'" role="'+(opened?'group':'button')+'" aria-label="'+(opened?name+' · '+ranks[rank]:'Lật thẻ nhận vật phẩm')+'" aria-expanded="'+opened+'" style="--i:'+i+'">'+
      '<div class="rollCard"><div class="rollBack" aria-hidden="'+opened+'">'+icon('chest-star')+'<b>?</b><small>Chạm để lật</small></div><div class="rollFront" aria-hidden="'+(!opened)+'">'+seal(emblem(id),rank)+'<div><b>'+name+'</b><small>'+ranks[rank]+'</small><strong>'+(duplicate?'Bản dư · +160 vàng':'Mới · Đã vào túi')+'</strong></div></div></div></article>';
  }).join('');
  const fresh=count-draw.bonus/160;
  panel('rollResult',rollPools[key].label+' · Kết quả ×'+count,header()+
  '<div class="rollResults'+(count===1?' single':'')+(s.skipRoll?' instant':'')+'">'+cells+'</div>'+
    '<div class="rollFooter"><small>'+fresh+' món mới · +'+num(draw.bonus)+' vàng · Đã dùng '+money(key,draw.cost)+'</small>'+
    btn('gear','Túi đồ')+btn('returnRoll','Quay tiếp','gold')+'</div>');
}
function inventory(shop=false,shown){
  const cards=Object.keys(items).filter(id=>(shop||s.bag[id])&&(tab==='all'||items[id][1]===tab||tab==='new'&&fairMatch(id))).map(id=>catalogItem(id,shop)).join('');
  const labels={all:'Tất cả',new:'Mới',...slots};
  const filter=tab==='new'?'<select id="fairFilter" aria-label="Lọc hội chợ">'+Object.entries(fairFilters).map(([k,v])=>'<option value="'+k+'"'+(k===fairFilter?' selected':'')+'>'+v+'</option>').join('')+'</select>':'';
  panel(shop?'shop':'gear',shop?'Cửa hàng':'Trang bị',header()+
    '<div class="tabs" aria-label="Lọc trang bị">'+Object.keys(labels).map(k=>btn('tab-'+k,labels[k],k===tab?'selected':'')+(k==='new'?filter:'')).join('')+'</div>'+
    '<div class="showroom"><div id="displayCase"></div><div class="catalog"><div class="cards">'+(cards||'<p>Chưa có vật phẩm loại này.</p>')+'</div></div></div>'+
    '<div class="summary"><div id="gearCompare" class="gearCompare" role="status" aria-atomic="true"></div>'+
    (shop?btn('rollShop','Quay đồ'):btn('planArts','Chọn chiêu'))+btn('viewStats','Chỉ số','gold')+(shop?btn('gear','Túi đồ'):btn('shop','Tiệm'))+'</div>'+nextRun());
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
  const statsLine=changes.length?changes.map(([key,n])=>'<span class="'+(n>0?'gain':'loss')+'">'+key+' '+(n>0?'+':'−')+displayN(Math.abs(n))+(['Giảm đòn','Chí mạng','Hút máu','Hút Ki','ST chí mạng','ST nổ'].includes(key)?' điểm %':'')+'</span>').join(''):'<span>Không đổi chỉ số.</span>';
  const oldPair=festivalPair(before,''),newPair=festivalPair(after,'');
  const affects=items[id][1]==='weapon'||items[id][1]==='skill';
  const pair=affects&&(newPair||oldPair)?'<small>Ải 04 · '+(oldPair&&oldPair.split(' · ')[0]!==newPair.split(' · ')[0]?'Bỏ '+oldPair.split(' · ')[0]+(newPair?' → ':''):'')+newPair+'</small>':'';
  const stateText=worn===id?'Đang dùng':(owned?'So với ':'Chưa sở hữu · so với ')+(worn?items[worn][0]:'ô trống');
  const source=gearChest(id);
  const weapon=armory[id],info=weapon?items[id][3]+'<br>'+describeArt(weapon.opening):items[id][3];
  const sourceText=(source?chestKinds[source].name:id in fairArt?'Tiệm · Rương Tinh Tú':items[id][5]?'Tiệm':'Có sẵn')+
    (rollSource[id]?' · Quay '+rollPools[rollSource[id]].label.toLowerCase():'')+
    bossExtras.map((ids,i)=>ids.includes(id)||bossGifts[i]===id?' · Trùm 0'+(i+1):'').join('');
  $('#gearCompare').scrollTop=0;
  const deltaLine='<div class="gearDeltas">'+statsLine+'</div>';
  const details='<small>'+info+'</small>'+(itemTier(id)>items[id][2]?'<small>Nội tại · '+traitText(items[id][1],itemTier(id))+'</small>':'');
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
  panel('chests','Kho báu của Mướp',header()+'<div class="chestGrid">'+all+'</div><div class="chestFooter"><p>Đồ trùng · 1 bản dư và 160 vàng · Hồi 1 thể lực, tối đa '+energyMax+'.</p>'+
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
  receipt(loot.id?(loot.duplicate?{[loot.id]:1,gold:160}:{[loot.id]:1}):{[loot.resource]:loot.amount},true);
}
function supplies(){
  if(battle)return;
  const available=Object.keys(items).filter(id=>s.bag[id]>0&&s.bag[id]<=forgeCap(id));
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
  else if(op==='buy'&&!n&&o[4]!==null){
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
  keepOld=Array.from({length:Battle.slots},(_,i)=>i);
  const rows=old.map((q,i)=>'<button id="keepOld'+i+'" aria-pressed="'+(i<Battle.slots)+'">'+skillGlyph(arts[q.id])+'<span>'+arts[q.id].name+'<small>Cấp '+q.rank+'</small></span></button>').join('');
  panel('legacyDeck','Giữ 6 chiêu trong trận cũ','<p>Bỏ chọn để đổi. Cấp chiêu, hồi chiêu và thời gian trận được giữ nguyên.</p><div class="oldSkills">'+rows+'</div>'+btn('continueOld','Tiếp tục với 6 chiêu','gold'));
}
function toggleLegacy(i){
  if(mode!=='legacyDeck'||!s.run.p.deck[i])return;
  if(keepOld.includes(i))keepOld.splice(keepOld.indexOf(i),1);
  else if(keepOld.length<Battle.slots)keepOld.push(i);
  else {tell('Bỏ chọn một chiêu trước.');return}
  $('#keepOld'+i).setAttribute('aria-pressed',keepOld.includes(i));
  const b=$('#continueOld');
  b.disabled=keepOld.length!==Battle.slots;
  b.textContent=b.disabled?'Chọn thêm '+(Battle.slots-keepOld.length)+' chiêu':'Tiếp tục với 6 chiêu';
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
  collectControls();
  if(intro&&s.map===3&&battle.wave===1)cue(festivalPair(battle.p));
  else if(intro)cue(battle.wave===1?'Giữ Đánh để áp sát · Lướt khỏi vùng đỏ':battle.wave===10?islands[s.map].boss:'Đợt '+battle.wave+' · '+islands[s.map].name);
  drawDeck();
}
function drawDeck(){
 const p=battle.p;
 const button=(id,iconId,name,key,kind,desc)=>'<button id="'+id+'" class="'+kind+'" data-hold="'+id+'" aria-label="'+desc+'" title="'+desc+'">'+(kind==='artKey'?skillGlyph(iconId):gearIcon(iconId))+'<small>'+name+'</small><i></i></button>';
 let html='';
 for(let i=0;i<p.deck.length;i++){
  const slot=p.deck[i],a=slot&&arts[slot.id];
  if(!a)continue;
  html+=button(i?'cast'+i:'skill',a,(i+1)+' '+(skillMarks[a.key]?.[0]||a.name),i+1,'artKey',a.name+' cấp '+slot.rank+' · '+describeArt(slot.id,slot.rank));
 }
 const pet=equippedVisual(p,'pet'),move=battle.pet&&petSkills[pet];
 $('#actions').classList.toggle('threeOnly',!move);$('#actions').dataset.slots=p.deck.length;
 $('#actions').setAttribute('aria-label',p.deck.length+' trên 6 ô kỹ năng đã mở'+(p.deck.length<Battle.slots?' · ô tiếp theo mở ở cấp '+Battle.unlockLevel(p.deck.length+1):''));
 if(move)html+=button('petSkill',pet,'Pet','Q','petKey',items[pet][0]+' · '+move[0]+' · Q · '+move[1]+' giây');
 html+=button('dash','dash','Lướt','Space','','Lướt · Space')+button('attack',equippedVisual(p,'weapon'),'Đánh','J','','Đánh · J');
 $('#actions').innerHTML=html;
}
let artPlan=null;
function planArts(){
  artPlan=kit.mainArts.slice(0,Battle.slots);
  const rows=artPlan.map((id,i)=>{
    const options=i?'<select id="artPlan'+i+'" aria-label="Kỹ năng '+(i+1)+'">'+techniques.filter(a=>a.key!==artPlan[0]).map(a=>'<option value="'+a.key+'"'+(a.key===id?' selected':'')+'>'+a.name+'</option>').join('')+'</select>':'<b id="openingName">'+arts[id].name+'</b>';
    return '<article class="artPlan"><div id="planPic'+i+'"></div><small>'+(i?'Ô '+(i+1)+' · Cấp '+Battle.unlockLevel(i+1):'1 · Theo vũ khí')+'</small>'+options+'<p id="planInfo'+i+'"></p></article>';
  }).join('');
  panel('artPlanner','Bộ chiêu vào trận','<p class="planIntro">Bắt đầu với một chiêu. Mở ô tiếp theo ở cấp 2, 4, 6, 8 và 10.</p><div class="planList">'+rows+'</div><div class="planBar"><span>'+(s.run?'Áp dụng cho trận mới.':'Chọn đủ 6 chiêu cho trận.')+'</span>'+btn('planReset','Mặc định')+btn('planSave','Lưu bộ chiêu','gold')+'</div>');
  previewArts();
}
function previewArts(){
  artPlan.forEach((id,i)=>{
    if(i)$('#artPlan'+i).value=id;
    $('#planPic'+i).innerHTML=cardIcon(arts[id]);
    $('#planInfo'+i).textContent=describeArt(id);
  });
}
function savePlan(){
  if(mode!=='artPlanner'||!artPlan||artPlan.length!==Battle.slots||artPlan[0]!==kit.opening||new Set(artPlan).size!==Battle.slots)return;
  s.mainArts=artPlan.slice(1);kit=stats(s);save();inventory();tell(s.run?'Đã lưu cho trận mới.':'Đã lưu bộ chiêu.');
}
function cardIcon(a){
  return seal(a.pose,a.index%4,skillGlyph(a));
}
function pause(){
  if(!battle||battle.state!=='fight')return;
  if(battle.collecting){
    checkpoint();
    panel('pauseMenu','Đã thắng · Nhặt đồ', '<p>Còn '+lootSeconds(battle)+' giây · '+battle.ground.length+' cụm trên đất. Thời gian nhặt đang dừng.</p>'+
      pickupLog()+'<div class="row">'+btn('resume','Nhặt tiếp','gold')+btn('settings','Cài đặt')+btn('exit','Lưu và về sảnh')+'</div>',false);
    return;
  }
  if(battle.training){
    panel('pauseMenu','Phòng tập',resultStats()+'<p>Trận chính và thể lực được giữ nguyên.</p><div class="row">'+btn('resume','Tiếp tục','gold')+btn('runStats','Chỉ số')+btn('resetPause','Đặt lại')+btn('leaveRange','Về sảnh')+'</div>',false);return;
  }
  checkpoint();
  const b=battle,p=b.p,pet=equippedVisual(p,'pet');
  panel('pauseMenu',trial?'Tạm dừng · Túi thử':'Tạm dừng','<h3>'+islands[s.map].name+' · '+clock(b.time)+' / 10:00</h3><p>'+clock(b.time)+' · '+b.kills+' quái · Công '+p.atk+' · Giảm đòn '+Math.round(p.def*100)+'%</p>'+
  '<p>'+(items[equippedVisual(p,'weapon')]?.[0]||'')+' · '+(items[pet]?items[pet][0]+' · '+petLabel(pet)+(petSkills[pet]?' · Q':''):'Chưa chọn pet')+'</p><div class="loadout">'+p.deck.map((q,i)=>'<p><b>'+(i+1)+' · '+arts[q.id].name+' '+q.rank+'</b> '+describeArt(q.id,q.rank)+'</p>').join('')+'</div>'+
  (b.upgrades.length?'<p class="runBoosts">Đã nâng trong trận · '+b.upgrades.join(' · ')+'</p>':'')+
  btn('resume','Tiếp tục','gold')+'<div class="row">'+btn('runStats','Chỉ số')+btn('settings','Cài đặt')+btn('help','Cách chơi')+btn('exit','Về sảnh')+'</div><p>Về sảnh sẽ lưu trận. Tiếp tục không tốn thể lực.</p>'+btn('abandon','Kết thúc lượt'),false);

}
function choice(){
  sound.play('choice');
  const cards=battle.choices.map((e,i)=>{
    const art=e.type==='art'||e.type==='tune';
    const kind=art?'Chiêu '+(e.slot+1):e.type==='pet'?'Pet':slots[e.slot]||'Trang bị';
    const icon=art?cardIcon(arts[e.id]):seal(emblem(e.id),e.rarity);
    const pair=art?synergy(e.id):'';
    return '<button data-pick="'+i+'" class="rank'+e.rarity+'">'+icon+'<small>'+kind+' · '+(art?'Cấp ':'Tăng +')+e.rank+'</small><b>'+e.name+'</b><span>'+e.desc+(pair?'<em class="pairHint">'+pair+'</em>':'')+'</span><strong>Chọn '+(i+1)+'</strong></button>';
  }).join('');
  panel('choice','Cấp '+(battle.level-battle.pending+1),'<p>'+(battle.pending>1?'Còn '+battle.pending+' lượt. ':'')+'Chọn 1 nâng cấp cho trận này.</p><div id="draft">'+cards+'</div>',false);
}
function pick(i){
  if(mode!=='choice')return;
  const c=battle.choices[i];
  if(!battle.pick(i))return;
  sound.play('upgrade');
  if(battle.state==='won'){cleared(10);return}
  checkpoint();
  if(battle.state==='choice')choice();
  else{resumeFight();cue(c.name+' · '+(c.type==='art'?'Cấp ':'+')+c.rank)}
}
// Victory already belongs to the player. Only picked rewards enter the wallet.
// The bonus is drawn once per kill, then serialized as an ID, never rerolled.
const lootLimit=30*60;
const bossGifts=['fox','fire','crown','fairFan'];
const bossExtras=[
  ['fairBow','fairSpear','fairBrush','fairBun','fairUmbrella','fairSaber'],
  ['fairDuals','fairClaw','fairMaul','fairAxe','fairPotcrab','fairBuckler'],
  ['fairCrystal','fairSeal','fairOtter','fairCrossbow','fairWhip','fairMoth'],
  ['fairBamboo','fairBook','fairLute','fairLamp','fairPhoenix','fairKoi']
];
function lootSeconds(b){return Math.max(0,Math.ceil((lootLimit-b.lootTicks)/60))}
function scatterBossLoot(pack){
  const b=battle,center=freeSpot(dropSpot(b.bossFallen)),map=b.map;
  const main={[bossChest(map)]:1,[bossGifts[map]]:1};
  const extra=bossExtras[map][Math.floor(b.rand()*bossExtras[map].length)];
  const gold=125+map*40;
  const parts=[{gold},{gem:pack.gem},{star:1},{gold},{[extra]:1},{gold},{ruby:pack.ruby},{shard:1},{gold},{tea:1}];
  b.bossTotal=parts.length+1;b.bossTaken=0;
  const origin=b.bossFallen||center;
  const points=[center,...(b.ground||[])];
  dropLoot(main,center,'boss',origin);
  const pivot=Math.atan2(b.p.x-center.x,b.p.z-center.z);
  for(let i=0;i<parts.length;i++){
    // Search adjacent spokes if the rim of the arena or a narrow path clips
    // the ring. Never stack the main chest on the player or a satellite.
    let best,score=-1;
    for(let j=0;j<72;j++){
      const angle=pivot+(i+.5)*Math.PI*2/parts.length+j*2.4;
      const r=j<10?4.4:j<26?2.8:j<44?5.8:7.65;
      const q=WorldRoute.trim(b,center,{x:center.x+r*Math.sin(angle),z:center.z+r*Math.cos(angle)},.6);
      if(Math.hypot(q.x-b.p.x,q.z-b.p.z)<=1.85)continue;
      const d=Math.min(...points.map(pt=>Math.hypot(pt.x-q.x,pt.z-q.z)));
      if(d>score){score=d;best=q}
      if(score>=2.45)break;
    }
    best??=freeSpot(dropSpot());points.push(best);dropLoot(parts[i],best,'spoils',origin,i+1);
  }
}
function cleared(w){
  if(battle.training||w<=(battle.paidThrough||0))return;
  const b=battle,pack=awardFor(w,b.paidEarly===w);
  // Older saves already paid these waves. Newly marked waves have dropped
  // their rewards, which remain on the ground until physical contact.
  b.paidThrough=w;
  if(w<10){
    const at=b.lastFallen?.wave===w?b.lastFallen:null;
    dropLoot(pack,at);
    cue(b.wave===10?'Trùm xuất hiện':'Đợt '+b.wave+' · Nhặt đồ ở chấm vàng');
    sound.scene(b.wave===10?4:s.map===3?5:s.map+1,b.map);
    checkpoint();return;
  }
  scatterBossLoot(pack);
  // Record victory once here, even if the player saves and returns to collect.
  b.collecting=true;b.state='fight';b.lootTicks=0;
  b.dark=false;b.rally=false;b.sweep=null;b.hotLines=[];
  b.fields=[];b.shots=[];b.enemies=[];b.effects=[];delete b.decoy;
  b.p.dashing=false;b.p.dashTime=0;b.p.vx=b.p.vz=0;
  b.p.motion?.trail?.splice(0);
  issuePrize();
  if(b.newPrize)tally({[b.variant]:1});
  if(b.map===3&&!s.wins[3]){b.firstFestival=true;tally({festival:1})}
  s.wins[b.map]++;recover(2);checkpoint();
  if(mode!=='fight')resumeFight();else collectControls();
  sound.play('win');hud();
}
// The last Attack press can end on the newly visible Finish button. A
// synthesized click from that release must never dismiss the loot timer.
let lootPress=null;
$('#finishLoot').addEventListener('pointerdown',()=>{lootPress=battle});
function collectControls(){
  lootPress=null;
  const active=!!battle?.collecting;
  $('#hud').classList.toggle('collecting',active);
  $('#finishLoot').hidden=!active;
}
function askFinish(){
  if(mode!=='fight'||!battle?.collecting)return;
  checkpoint();
  panel('leaveLoot','Rời bản đồ?', '<p>Chiến thắng đã lưu. Bạn sẽ bỏ lại '+battle.ground.length+
    ' phần đồ trên đất'+(battle.bossLoot?'':', gồm cả rương của trùm')+'.</p><div class="row">'+
    btn('resume','Nhặt tiếp','gold')+btn('leaveLoot','Bỏ lại và về')+'</div>',false);
}
function finishVictory(received){
  if(!battle?.collecting||(!received&&mode!=='leaveLoot'&&battle.lootTicks<lootLimit))return;
  battle.collecting=false;battle.state='won';collectControls();s.run=null;save();
  const id=bossGifts[battle.map];
  const chapter=islands[battle.map],firstClear=Number(s.wins[battle.map])===1,finale=firstClear&&campaign.complete(s.wins);
  const storyBeat=firstClear?'<section class="chapterBeat"><b>'+(finale?'Hồi kết · Bốn cổng đã đủ':chapter.chapter+' · Dấu vết mới')+'</b><p>'+(finale?campaign.finale:chapter.reveal)+'</p></section>':'';
 const resultText=campaign.complete(s.wins)?'Bốn cổng đã bình yên. Mở Sổ thám hiểm để đọc lại hồi kết.':firstClear?'Dấu vết mới đã được ghi vào Sổ thám hiểm.':'Mướp đã giải phóng hòn đảo. Những cánh cổng khác vẫn đang chờ.';
  if(battle.map===3)festivalWin();
  else panel('won',finale?'Biên Niên Tam Giới · Hồi kết':'Chiến thắng!', '<div class="winsign">'+icon('lotus')+'</div><h3>'+islands[s.map].name+' · '+clock(battle.time)+' · '+battle.kills+' quái · '+battle.xpTotal+' XP</h3><div class="wallet">'+bossSummary()+'</div><p>'+ resultText+'</p>'+storyBeat+pickupLog()+resultStats()+(battle.bossLoot?item(id,'')+'<p>'+battle.bossLootMessage+'</p>':'')+'<p>Hồi 2 thể lực (tối đa '+energyMax+')</p><div class="row">'+btn('exit','Về sảnh')+btn('retry','Chơi lại '+cost(s.map))+btn('advance','Ải kế '+cost((s.map+1)%islands.length),'gold')+'</div>',false);
  if(received)receipt(received,true);
}
function bossSummary(){
  const b=battle;
  return '<span class="lootScore">'+(b.lootTicks>=lootLimit&&b.ground.length?'Hết 30 giây · ':'')+'Nhặt '+b.bossTaken+'/'+b.bossTotal+' cụm của trùm · '+(b.bossLoot?'Đã nhặt rương chính':'Bỏ lại rương chính')+'</span>';
}
function lost(){
  sound.play('lose');
  panel('lost',battle.timedOut?'Hết giờ · 10:00':'Mướp cần nghỉ sức','<h3>Đợt '+battle.wave+' · '+battle.kills+' quái · '+clock(battle.time)+'</h3>'+pickupLog()+resultStats()+'<p>Canh vùng đỏ sắp khép lại để lướt ra ngoài.</p>'+
    (battle.usedRevive?'':btn('revive','Hồi sinh miễn phí ×1','gold'))+'<div class="row">'+btn('retry','Chơi lại '+cost(s.map))+btn('exit','Về sảnh')+'</div>',false);
}
function back(){
  if(mode==='leaveLoot'){resumeFight();return true}
  if(mode==='forgeConfirm'){forgeRoom(forging.id);return true}
  if(mode==='forgeRoom'){
    const f=forging;forging=null;inventory(false,f.id);
    $('.catalog').scrollTop=f.scroll;$('#forge-'+f.id)?.focus({preventScroll:true});return true;
  }
  if(mode==='rollInfo'||mode==='rollResult'){rollShop();return true}
  if(mode==='rollShop'){inventory(true);return true}
  if(mode==='artPlanner'){artPlan=null;inventory();return true}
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
  if(mode==='choice')return;
  if(id==='finishLoot')return askFinish();
  if(id==='leaveLoot')return finishVictory();
  if(id==='planArts'){planArts();return}
  if(mode==='artPlanner'){
    if(id==='planSave')return savePlan();
    if(id==='planReset'){artPlan=equippedArts({...s,mainArts:[]},kit.opening);previewArts();return}
  }
  sound.unlock();sound.play('click');
  if(forgeAction(id))return;
  if(id.startsWith('forge-')&&mode==='gear')return forgeRoom(id.slice(6));
  if(id==='rollShop'&&mode==='shop')return rollShop();
  if(id==='returnShop'&&mode==='rollShop')return inventory(true);
  if(id==='returnRoll'&&(mode==='rollResult'||mode==='rollInfo'))return rollShop();
  if(id.startsWith('info-'))return rollInfo(id.slice(5));
  if(id.startsWith('draw-')){
    const [,key,n]=id.split('-');return doRoll(key,Number(n));
  }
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
document.addEventListener('keydown',e=>{
 if(mode!=='rollResult'||!['Enter',' '].includes(e.key)||!e.target.matches?.('[data-reveal="1"]'))return;
 e.preventDefault();if(!e.repeat)e.target.click();
});
document.addEventListener('click',e=>{
 const reveal=e.target.closest('[data-reveal="1"]');
  if(reveal){
    reveal.dataset.reveal='';reveal.classList.remove('faceDown');reveal.classList.add('revealed');
  const [name,,rank]=items[reveal.dataset.result];
  reveal.removeAttribute('aria-expanded');reveal.setAttribute('aria-label',name+' · '+ranks[rank]);reveal.setAttribute('role','group');reveal.tabIndex=-1;
    reveal.querySelector('.rollBack')?.setAttribute('aria-hidden','true');reveal.querySelector('.rollFront')?.setAttribute('aria-hidden','false');
    sound.play('pickup');return;
  }
  if(e.target.matches('#skipRoll')){s.skipRoll=e.target.checked;save();return}
  const b=e.target.closest('button');
  if(!b){const row=e.target.closest('.cards article');if(row){previewGear(row.dataset.item);sound.play('click')}return}
  if(!b||b.disabled||b.dataset.hold)return;
  if(b.id==='finishLoot'&&e.detail>0){
    if(!battle?.collecting||lootPress!==battle)return;
    lootPress=null;
  }
  if(b.dataset.pick!==undefined)pick(+b.dataset.pick);
  else action(b.dataset.action||b.id);
});
