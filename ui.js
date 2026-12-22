'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const viNumber=new Intl.NumberFormat('vi-VN');
const num=x=>viNumber.format(Math.floor(x));
const btn=(id,text,cls='')=>'<button id="'+id+'" class="'+cls+'">'+text+'</button>';
const money=(k,n)=>'<span class="coin" role="img" aria-label="'+num(n)+' '+({gold:'vàng',gem:'kim cương',ruby:'ruby',chest:'rương'}[k]||k)+'">'+gearIcon(k==='chest'?'chest-star':k)+num(n)+'</span>';
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const keys=new Set(),fingers=new Map(),joy={x:0,z:0,id:null};
const portrait=matchMedia('(orientation: portrait)');
let battle=null,mode='home',kit,scene,last,bank=0,due,lobbyTime=0,toast,command={},cueUntil=0;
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
 panel('room','Dị bản','<div class="challenges">'+cards+'</div>',true,btn('records','Nhật ký'));
}
function outfitLine(o){
 return [o.weapon,...fairSlots.map(k=>o[k]),o.pet,o.skill].filter(Boolean).map(id=>items[id]?.[0]).join(' · ');
}
function showPresets(){
 let list='';
 for(let i=0;i<3;i++){
   const saved=s.presets?.[i];
   const gear=saved?'<details><summary>'+roles[saved.role][0]+'</summary><p>'+outfitLine(saved.equip)+'</p></details>':'<span>Chưa lưu</span>';
   list+='<article><b>Bộ '+(i+1)+'</b>'+gear+btn('store'+i,saved?'Ghi đè':'Lưu')+(saved?btn('wear'+i,'Mặc','gold'):'')+'</article>';
 }
 panel('room','Bộ đồ','<div class="fits">'+list+'</div>',true,btn('gear','Túi đồ'));
}
function records(){
 const rows=Object.entries(variants).map(([id,q])=>{
   const learned=s.discoveries?.[id]||{};
   const lines=Object.entries(notes).filter(([key])=>learned[key]).map(([,v])=>'<p>'+v+'</p>').join('');
   return '<section><h3>'+q.name+'</h3>'+(lines||'<p>Gặp trùm để ghi lại cách né và điểm yếu.</p>')+
    (s.orbits?.[id]?btn('orbit'+id,(s.charm===id?'Tháo ':'Đeo ')+q.prize,'gold'):'<small>Thắng lần đầu · '+q.prize+'</small>')+'</section>';
 }).join('');
 panel('room','Nhật ký dị bản','<div class="challenges records">'+rows+'</div>',true,btn('hallBack','Dị bản'));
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
  const r=battle.report,best=Object.entries(r.skill).sort((a,b)=>b[1]-a[1])[0];
  const lines=[battle.newPrize&&'<b class="newPrize">Đã mở '+battle.newPrize+'</b>',best&&best[1]&&arts[best[0]].name+' · '+num(best[1])+' sát thương',
    (r.petUses||r.petDamage)&&'Thú cưng · '+r.petUses+' lượt'+(r.petDamage?' · '+num(r.petDamage)+' sát thương':''),
    r.counters&&r.counters+' lần phản công',battle.relights&&battle.relights+' lần thắp đèn',battle.detonations&&battle.detonations+' lần nổ dấu'].filter(Boolean);
  return lines.length?'<div class="recap">'+lines.map(x=>'<span>'+x+'</span>').join('')+'</div>':'';
}
function synergy(id){
 const p=battle.p,has=k=>p.deck.some(q=>q.id===k);
 if(id==='storm'){
   if(['firefly','lynx'].includes(p.petId))return 'Nổ dấu của '+items[p.petId][0];
   if(has('moon')||has('beacon'))return 'Nổ dấu Trăng';
   if(p.style?.family==='twin')return 'Nổ dấu đòn thường';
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
 scene.setup(s.map,false,battle.p);resumeFight();draw(1);
}
function classRoom(){
 const opts=techniques.map(a=>'<option value="'+a.key+'">'+a.name+'</option>').join('');
 panel('room','Phòng tập','<label class="sample">Bộ chiêu<select id="testArt"><option value="">Ba chiêu đang dùng</option><option value="only">Chỉ dùng vũ khí</option>'+opts+'</select></label><p>Không tốn thể lực. Trận đã lưu giữ nguyên.</p><div class="row">'+btn('single','Một bia','gold')+btn('multi','Năm bia')+'</div>');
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
  if(mode==='offers'&&m!=='offers'&&!trial)globalThis.MuopStore?.leave();
  globalThis.skillTouch?.reset();
  battle?.clearSkillInput?.();
  rewardShow.reset();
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
const panelIcons={offers:'shop',choice:'up',won:'lotus',lost:'hero',rollResult:'gem',rollInfo:'gem',chestGuide:'chest',loot:'chest',forgeConfirm:'hammer',purchaseFit:'shop',gear:'bag',shop:'shop',settings:'settings',help:'book',more:'menu',journal:'book',maps:'lotus',chests:'chest',pouch:'hero',skins:'skin',energy:'energy',room:'target',updates:'update',pauseMenu:'pause',statSheet:'power',artPlanner:'arcane',forgeRoom:'hammer',roles:'hero',rollShop:'gem',supplies:'bag'};
function panel(name,title,body,close=true,actions=''){
  const origin=document.activeElement?.id;
  setMode(name);$('#notice').hidden=true;
  const d=$('#modal');
  d.className=name;d.scrollTop=0;
  d.innerHTML='<div class="heading"><h2>'+icon(panelIcons[name]||'hero')+title+'</h2>'+actions+(close?'<button id="close" aria-label="Đóng">'+icon('close')+'</button>':'')+'</div>'+body;
  for(const b of d.querySelectorAll('button[id]')){
    if($('#home #'+b.id)){b.dataset.action=b.id;b.id='sub-'+b.id}
  }
  if(trial&&d.querySelector('.heading .wallet'))d.querySelector('.heading h2').insertAdjacentHTML('beforeend','<b class="testTag">Luyện tập</b>');
  d.setAttribute('aria-label',title);
  const active=origin&&document.getElementById(origin);
  const first=active&&d.contains(active)&&!active.disabled?active:d.querySelector('#close')||d.querySelector('button:not(:disabled)');
  if(first)first.focus({preventScroll:true});
  if(!battle&&name!=='more'&&origin&&$('#home')?.contains(document.getElementById(origin)))panel.returnId=origin;
  for(const id of ['music','motion','lite','showFrameRate','fps60','fps120']){
    const button=d.querySelector('#'+id);
    if(button)button.setAttribute('aria-pressed',button.classList.contains('selected'));
  }
}
function moreMenu(){
  panel.returnId='more';
  const list=[['skins','skin','Tủ áo'],['presets','armor','Bộ đồ'],['realm','lotus','Dị bản'],['dojo','target','Phòng tập'],['help','book','Cách chơi'],['pouch','hero',trial?'Về hồ sơ chính':'Hồ sơ luyện tập']];
  panel('more','Thêm','<div class="moreGrid">'+list.map(([id,pic,title])=>btn(id,icon(pic)+'<span>'+title+'</span>')).join('')+'</div>');
}
function pouchPanel(){
  if(battle)return;
  const funds='<div class="pouchFunds">'+money('gold',999999)+money('gem',99999)+money('ruby',99999)+money('energy',999)+'</div>';
  const text=trial?'Đồ và tiến độ luyện tập được lưu riêng.':'Dùng tài nguyên riêng để luyện tập. Hồ sơ chính giữ nguyên.';
  panel('pouch',trial?'Đang luyện tập':'Hồ sơ luyện tập',funds+'<p>'+text+'</p><div class="row">'+(trial?btn('refillPouch','Bổ sung'):'')+btn('changePouch',trial?'Về hồ sơ chính':'Bắt đầu luyện tập','gold')+'</div>');
}
function changePouch(){
  if(battle||mode!=='pouch')return;
  if(!switchPouch())return tell('Máy không thể lưu túi. Hãy kiểm tra dung lượng.');
  location.reload();
}
function refillPouch(){
  if(battle||mode!=='pouch'||!trial)return;
  stockTrial(s);bar();home();tell(writable?'Đã bổ sung tài nguyên.':'Không đủ chỗ lưu.');
}
function bar(){
  $('#gameUi').classList.toggle('testing',trial);
  kit=stats(s);paintEnergy();$('#gameUi').dataset.region=String(s.map);
  $('#role').dataset.coat=s.skin||'dawn';
  $('#roleName').textContent=trial?'Luyện tập':roles[s.role][0];
  $('#role').setAttribute('aria-label',(trial?'Luyện tập · ':'')+'Vai trò · '+roles[s.role][0]);
  paintWallet();
  const count=chestTotal();
  $('#quick').innerHTML=[['gear','bag','Túi đồ'],['shop','shop','Tiệm'],['chests','chest','Rương'],['journal','book','Sổ tay'],['more','menu','Thêm']].map(([id,pic,name])=>btn(id,'<span>'+(id==='chests'?chestIcon('star'):icon(pic))+(id==='chests'&&count?'<i>'+count+'</i>':'')+'</span>'+name)).join('');
  $('#map').innerHTML=atlasPlate(s.map)+'<b>'+(variants[s.run?.variant]?.name||islands[s.map].name)+'</b><i aria-hidden="true">›</i>';
  $('#map').setAttribute('aria-label','Chọn ải · '+$('#map b').textContent);
  const paw='<svg class="trailMark" aria-hidden="true" viewBox="0 0 32 32"><path d="M6 23c0-3 6-12 10-12s10 9 10 12c0 8-6 4-10 4S6 31 6 23Z"/><ellipse cx="5" cy="13" rx="3" ry="4.3" transform="rotate(-25 5 13)"/><ellipse cx="12" cy="6" rx="3" ry="4.4"/><ellipse cx="21" cy="6" rx="3" ry="4.4"/><ellipse cx="28" cy="13" rx="3" ry="4.3" transform="rotate(25 28 13)"/></svg>';
  $('#start').innerHTML=paw+(s.run?'Tiếp tục':'Chơi '+cost(s.map));
  $('#start').setAttribute('aria-label',s.run?'Tiếp tục trận đã lưu':'Chơi · '+fee[s.map]+' thể lực');
  scene.setup(s.map,true);
  save();
}
function paintWallet(){
  const coins=$('#wallet');
  $('#home').classList.toggle('funded',[s.gold,s.gem,s.ruby].reduce((n,x)=>n+num(x).length,0)>13);
  coins.innerHTML=['gold','gem','ruby'].map(k=>money(k,s[k])).join('');
  coins.setAttribute('aria-label',num(s.gold)+' vàng, '+num(s.gem)+' kim cương, '+num(s.ruby)+' ruby');
}
function home(){
  battle=null;recordTrail(s.run);bar();setMode('home');updateInfo();updater.lobby();globalThis.syncMarket?.();
}
// Four landmarks, shared by the map, the logbook and the pause screen.
const atlasIllustrations=[
  ['#83dae1','#ffe397',
    '<path fill="#48928b" d="M0 18l9-7 11 8 15-6 12 11 20-12 13 6v24H0z"/><path fill="#1a595f" d="M0 33q26-12 49-3l31-4v16H0z"/>'+
    '<path fill="#e7828e" d="M9 32V17L2 13v-5l8-3 6 2 6-3 6 6-1 6-10 3-3 6v7z"/><path d="M11 33l2-16m0 6l-6-8m5 6l7-9" stroke="#7b4034" stroke-width="2.9"/>'+
    '<path d="M38 37V19h21v18M35 24h27" stroke="#cc493d" stroke-width="4"/><path d="M30 14q17 6 37 0l-3 6H33z" fill="#502b36"/><path d="M33 15q16 4 31 0" stroke="#ffc875" stroke-width="2"/>'+
    '<path d="M26 42q19-22 42 0" fill="none" stroke="#ffe1a9" stroke-width="5"/><path d="M0 42l14-5 17 7 38-6 11 4v6H0z" fill="#ef99a1"/>'],
  ['#e88561','#ffe0a2',
    '<path fill="#994631" d="M0 27l13-11 12 10 12-8 15 12 18-9 10 5v22H0z"/><path fill="#542f3b" d="M0 31l16 4L35 12h13l18 22 14-4v18H0z"/>'+
    '<path fill="#ff8634" d="M25 25l10-13h13l11 14-10-6-2 14-6-17-5 8-1-6z"/><path fill="#ffdc63" d="M33 12h17l-6 5 2 7-5-7-6 2 3-4z"/>'+
    '<path d="M7 48l27-13 13 3 17-4-12 8 19 6H55l-18-6-14 6z" fill="#f6773b"/><path d="M12 47l23-9 27 8" stroke="#ffda59" stroke-width="3" fill="none"/><path d="M37 8l-4-5m11 4 2-6m6 8 6-4" stroke="#ffe3ae" stroke-width="3"/>'],
  ['#517bb4','#b6f2f5',
    '<path fill="#aaccee" d="M0 29L13 9l14 21 8-11 22 15 11-17 12 6v25H0z"/><path fill="#244b83" d="M0 33l9-12 11 14 20-10 12 11 18-9 10 6v15H0z"/>'+
    '<path fill="#d6ffff" d="M19 40V21l6-9 5 9v3h5V11l6-8 6 8v13h5v-4l5-8 5 8v20z"/><path fill="#62b9e0" d="M19 22h11v5h22v-6h10v16H19zM35 12h12l-2 13H36z"/>'+
    '<path fill="#3d528b" d="M36 40V29q5-7 10 0v11z"/><path fill="#fff" d="M0 39l21-4 19 6 23-5 17 2v10H0z"/><path fill="#89dded" d="M6 43l25-4 10 5 33-3-5 7H0z"/>'],
  ['#413459','#ffdc93',
    '<path d="M0 26l13-6 13 8 14-10 10 8 19-4 11 6v20H0z" fill="#876186"/><path fill="#211e44" d="M0 32l7-7 12 11 16-9 9 7 22-6 14 7v13H0z"/>'+
    '<path d="M0 4Q26 14 80 5M13 9v7m23-6v12m22-12v4" fill="none" stroke="#ffd587" stroke-width="1.8"/>'+
    '<path fill="#ee5262" d="M5 16h16v13H5zM27 21h18v15H27zM51 14h14v13H51z"/><path fill="#ffbd65" d="M10 17h6v11h-6zM32 22h8v13h-8zM55 15h6v11h-6z"/>'+
    '<path d="M6 15h14M6 30h14m-7 0v5m16-15h14M29 37h14m-7 0v6m16-30h12M52 28h12m-6 0v5" stroke="#ffe4a2" stroke-width="2"/><path d="M0 44h25m25-2h30M7 39h5m51-3h9" stroke="#ef966b" stroke-width="2"/>']
];
function atlasPlate(i,crop=false){
  const [sky,sun,view]=atlasIllustrations[i];
  // One 2 x 2 sheet. Inset the viewBox to keep adjacent paintings out of the filter footprint.
  return '<svg class="atlasPlate" viewBox="1 1 78 46"'+(crop?' preserveAspectRatio="xMidYMid slice"':'')+' aria-hidden="true"><path fill="'+sky+'" d="M0 0H80V48H0Z"/><circle cx="66" cy="12" r="8" fill="'+sun+'"/>'+view+
    '<image x="'+(-80*(i%2))+'" y="'+(-48*(i>>1))+'" width="160" height="96" href="bon-vi-trum.webp"/></svg>';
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
// The kitchen is the ending, even if the player visited the lantern festival first.
function storyPicture(index,text,finale=false){
  if(index===3&&!finale)return '<p>'+text+'</p>';
  const n=finale?3:index;
  const alt=['Mướp nhận than hồng từ Xích Vân','Dấu chân băng dưới khay bánh','Kỳ Lân trong mảnh gương băng','Mướp và Cáo về bếp ăn bánh cùng bà'][n];
  return '<div class="storyPicture"><span class="storyPrint page'+n+'" role="img" aria-label="'+alt+'"></span><p>'+text+'</p></div>';
}
// Each island already stores two discoveries. Read them in both places so
// revisiting a map cannot award a stamp or reveal an unopened chapter.
function trailMarks(i){
  const opened=s.explorationTrails?.[i]===true,won=Number(s.wins[i])>0;
  const mark=(active,label,glyph)=>'<span class="trailToken'+(active?' earned':'')+'" title="'+label+'" role="img" aria-label="'+label+'">'+glyph+(active?'<i aria-hidden="true">✓</i>':'')+'</span>';
  return '<span class="trailMarks">'+mark(opened,opened?'Đã tìm rương bí mật':'Chưa tìm rương bí mật',chestIcon('star'))+
    mark(won,won?'Đã hạ trùm':'Chưa hạ trùm',icon('blade'))+'</span>';
}
function courierBadge(){
  return '<svg viewBox="0 0 52 48" aria-hidden="true" fill="#fff9df" stroke="#482932" stroke-width="1.8" stroke-linejoin="round">'+
    '<path d="M10 25 1 14l11 3-4-7 13 8h10l13-8-4 7 11-3-9 11"/><path fill="#126986" d="M10 22 13 8Q26 0 39 8l3 14-3 6H13Z"/>'+
    '<path fill="#f8b23e" d="M11 16q15-5 30 0l1 6H10Z"/><path fill="#153a55" d="M9 22q17-5 34 0-1 8-17 7T9 22Z"/>'+
    '<path d="M12 26h28v17H12Z"/><path d="m12 26 14 10 14-10m-28 17 10-10m8 0 10 10"/><circle cx="26" cy="35" r="4" fill="#d2402d"/><path fill="#ffe37b" d="m26 8 4 5-4 5-4-5Z"/></svg>';
}
function showJournal(){
  const marked=i=>s.explorationTrails?.[i]===true;
  const victories=i=>Math.max(0,Math.floor(Number(s.wins[i])||0));
  const total=journalMarks();
  const chapter=(m,i)=>{
    const trail=marked(i),wins=victories(i);
    return '<details class="journalCard" data-map="'+i+'"><summary>'+atlasPlate(i)+'<span class="trailName">'+m.name+'</span>'+
      trailMarks(i)+'</summary><div class="storyPage">'+
      '<section class="chapterBeat"><b>'+m.chapter+'</b><p>'+m.story+'</p><small>'+m.relicLore+'</small></section>'+
      '<section class="chapterReveal">'+(wins?'<b>Dấu vết hé lộ</b>'+storyPicture(i,m.reveal):'Hạ '+m.boss+' để tìm manh mối.')+'</section><ul>'+
      '<li class="'+(trail?'earned':'')+'">'+chestIcon('star')+'<span>'+journalTrails[i]+' · '+(trail?'Đã mở rương bí mật':'Tìm rương từ đợt 4')+'</span></li>'+
      '<li class="'+(wins?'earned':'')+'">'+icon('blade')+'<span>'+m.boss+' · '+(wins?'Đã hạ '+num(wins)+' lần':'Chưa hạ')+'</span></li></ul>'+chapterGear(i)+'</div></details>';
  };
  panel('journal','Sổ tay','<div class="readScroll"><div class="journalGrid">'+islands.map(chapter).join('')+'</div>'+
    '<div class="journalGift">'+courierBadge()+'<span><b>Sứ Giả Bánh Bay</b><small>'+(total===8?'Đã mở trong Tủ áo.':'Tìm rương và hạ trùm ở 4 ải.')+'</small></span>'+btn('journalLooks',total===8?'Mặc thử':'Xem áo')+'</div>'+
    '<details class="bookEntry"><summary>'+campaign.title+'</summary><p>'+campaign.prologue+'</p></details>'+
    (campaign.complete(s.wins)?'<details class="bookEntry journalFinale"><summary>Hồi kết · Bốn cổng đã đủ</summary>'+storyPicture(3,campaign.finale,true)+'</details>':'')+'</div>',true,
    '<output class="journalTally" aria-label="'+total+' trên 8 dấu ấn">'+(total===8?'Đã đủ':'Dấu ấn')+' '+total+'/8<span class="trailTrack" aria-hidden="true"><i style="width:'+total*12.5+'%"></i></span></output>'+btn('records','Dị bản'));
  const pages=$$('.journalCard');
  for(const page of pages)page.addEventListener('toggle',()=>{
    if(!page.open)return;
    for(const other of pages)if(other!==page)other.open=false;
    page.scrollIntoView({block:'start',behavior:'instant'});
  });
  const last=$('.journalFinale');
  if(last)last.addEventListener('toggle',()=>{
    if(last.open)last.scrollIntoView({block:'start',behavior:'instant'});
  });
}
function showMap(){
  const cards=islands.map((v,i)=>'<button id="island'+i+'" class="atlasCard'+(i===s.map?' selected':'')+'" aria-current="'+(i===s.map?'true':'false')+'" data-map="'+i+'">'+atlasPlate(i,true)+
    '<span class="atlasLabel"><b>'+v.name+'</b><small>'+v.boss+'</small></span>'+'<span class="mapCosts">'+cost(i)+trailMarks(i)+'</span></button>').join('');
  panel('maps','Chọn ải','<div class="atlasGrid">'+cards+'</div>',true,'<small>Trùm 5:00 · Tối đa 10 phút</small>');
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
    if(mode==='won')$('#modal .lootScore').after(rack);
    if(mode==='loot')$('#modal #close').before(rack);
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
  const toggle=(id,name,on,label)=>btn(id,'<span>'+name+'</span><b>'+(label||(on?'Bật':'Tắt'))+'</b>',
    'switch '+(label?'quality':'toggle')+(on?' selected':''));
  const menu='<div class="settingsGrid">'+
    toggle('music','Âm thanh',s.music)+
    '<div class="fpsOptions">'+[60,120].map(n=>btn('fps'+n,n+' FPS',s.fps===n?'selected':'')).join('')+'</div>'+
    toggle('motion','Giảm chuyển động',scene.reduced)+toggle('showFrameRate','Hiện FPS',s.showFps===true)+
    toggle('lite','Đồ họa',s.lite,s.lite?'Nhẹ':'Tự động')+
    (document.fullscreenEnabled?btn('full',document.fullscreenElement?'Thoát toàn màn hình':'Toàn màn hình'):'')+'</div>';
  const note=!writable?'<p role="alert">Thiết bị đang chặn lưu.</p>':'';
  const ledger=pickupLog();
  const diagnostics='<details class="bookEntry"><summary>Hiệu năng</summary><p>120 FPS tùy thiết bị. Nếu hình bị giật, chọn đồ họa Nhẹ.</p><p id="frameDiagnostics">'+frameDiagnostics()+'</p></details>';
  panel('settings','Cài đặt','<div class="settingsBody'+(ledger?' withItems':'')+'"><div class="readScroll">'+note+menu+
    (ledger?'':diagnostics)+'</div>'+(ledger?'<div class="readScroll lootSummary">'+ledger+diagnostics+'</div>':'')+'</div>');
}
function help(guide=false){
  const entry=(key,title,copy)=>'<details class="bookEntry" id="'+key+'"'+(guide&&key==='lanternPage'?' open':'')+'><summary>'+title+'</summary>'+copy+'</details>';
  const combat=entry('howMove','Di chuyển và đánh','<p>Cần trái hoặc WASD để chạy. Giữ Đánh (J) để liên kích, đứng yên để tự áp sát. Lướt bằng phím cách.</p><p>Địch có thể đuổi qua cầu. Trùm đến lúc 5:00. Hạ trùm trước 10:00.</p>')+
    entry('howArt','Ngắm chiêu và ra lệnh','<p>Chạm để tự ngắm. Kéo rồi thả để nhắm hướng hoặc khoảng cách. Kéo về tâm để hủy. Giữ yên 5 giây để đọc chiêu.</p><p>Dùng phím 1–3 cho ba chiêu, K cho ô đầu. Phím Q ra lệnh cho thú chủ động. Thú bị động tự hỗ trợ.</p>')+
    entry('howLevel','Chọn chiêu và lên cấp','<p>Ô 1 đi theo vũ khí. Chọn ô 2 và 3 trong Túi đồ → Chọn chiêu.</p><p>Mỗi cấp XP chọn một trong ba nâng cấp cho bộ đang dùng. Mỗi cấp chiêu thêm 20% hệ số gốc, chỉ trong trận này.</p>');
  const items=entry('howGrab','Nhặt đồ và lưu trận','<p>Đến chấm vàng để nhặt đồ. Hạ trùm xong có 30 giây để nhặt, ưu tiên rương viền vàng. Hết giờ vẫn thắng.</p><p>Tạm dừng (Esc) → Cài đặt để xem đồ đã nhặt. Chỉ trận mới tốn thể lực.</p>')+
    entry('howGear','Rèn, ghép và quay đồ','<p>Rèn bằng vàng hoặc đá. Ghép hai bản sao cùng tên để tăng bậc, mở nội tại và nâng giới hạn rèn. Món trùng tặng thêm 160 vàng.</p><p>Tiệm → Quay đồ → ? để xem tỷ lệ từng món. Mỗi lượt trong gói 10 lần được tính riêng.</p>')+
    entry('howBoss','Né đòn trùm','<p>Xích Vân · Né cả hai nhánh đao.</p><p>Hỏa Ngục · Lướt khi vòng lửa nổ để phá giáp.</p><p>Nữ vương · Đứng giữa lồng băng để phản công.</p><p>Kỳ Lân · Theo đường vàng để thắp đèn.</p>');
  const festival=entry('lanternPage','Lễ Hội Đèn Mèo',festivalManual());
  panel('help','Cách chơi','<div class="readScroll">'+(guide?festival:'')+combat+items+(guide?'':festival)+'</div>');
}
function updateInfo(){
  $('#version').innerHTML=icon('update')+'<span>Cập nhật</span>';$('#updates').title='Cập nhật · v'+updater.version;
  $('#redDot').hidden=!updater.available;
  $('#updates').setAttribute('aria-label',updater.available?'Cập nhật, có bản '+updater.available:'Cập nhật');
  if(mode!=='updates')return;
  $('#upState').textContent=updater.status;
  $('#upHead').hidden=!updater.available;$('#upHead').textContent=updater.available?'Bản mới '+updater.available:'';
  $('#notes').replaceChildren(...updater.notes.map(n=>{let a=document.createElement('li');a.textContent=n;return a}));
  $('#applyUpdate').hidden=!updater.available;$('#checkUpdate').hidden=!updater.supported;
  $('#checkUpdate').disabled=!!updater.busy;
  $('#applyUpdate').disabled=!!updater.busy||!updater.canApply();
}
function updates(){
  panel('updates','Cập nhật','<div class="readScroll"><h3 id="upHead"></h3><ul id="notes"></ul><p id="upState" role="status"></p></div><div class="row">'+btn('checkUpdate','Kiểm tra')+btn('applyUpdate','Cập nhật ngay','gold')+'</div>',true,'<b class="updateHead">v'+updater.version+'</b>');
  updateInfo();
  if(!updater.available&&!updater.busy&&updater.supported)updater.check();
}
updater.canApply=()=>!portrait.matches&&writable&&!battle&&mode==='updates';
window.addEventListener('updatechange',updateInfo);
// Staging is memory-only, including the comparison baseline. The save is changed
// only by an explicit equip, or by the single confirmed purchase transaction.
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
let inspector=null;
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
  return '<table id="fitValues"><thead><tr><th>Chỉ số</th>'+(live?'<th>Trong trận</th>':'<th>Mốc</th><th>Mới</th><th>Đổi</th>')+'</tr></thead><tbody>'+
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
  const head=run?'Chỉ số trận':'Phối đồ';
  const buttons=run?'':'<select id="fitPreset" aria-label="Chọn bộ gợi ý"><option value="">Bộ gợi ý</option>'+quickFits.map(([name],i)=>'<option value="trySet'+i+'">'+name+'</option>').join('')+'<option value="tryMine">Đồ đang mặc</option></select>';
  const vals='<section class="fitNumbers">'+statBoard(a,v,run)+
   '<details class="bookEntry"><summary>Cách tính</summary><p class="fitGuide">'+(run?'Chí mạng đã trúng '+(battle.report.critHits||0)+' lần. ':'Mốc · '+items[base.weapon][0]+' · '+(items[base.pet]?.[0]||'Không pet')+'<br>')+'Giáp giảm sát thương sau Thủ theo tỉ lệ giáp / (100 + giáp). Mỗi điểm xuyên bỏ qua 1 giáp địch, không xuống dưới 0. Chí mạng chỉ áp dụng cho đòn thường, tối đa 55%.'+(run?'':' Chênh lệch tỉ lệ tính theo điểm %.')+'</p><p class="fitGuide">Hút từ đòn thường theo sát thương thực. Mỗi giây tối đa 4% HP và 10 Ki. Nổ quanh mục tiêu trong 2,4 m theo % công, hồi 2,4 giây.</p>'+
    (run?'<p class="fitGuide">Đã hút '+displayN(battle.report.lifeStolen||0)+' HP · '+displayN(battle.report.kiStolen||0)+' Ki · Nổ '+(battle.report.blastDamage||0)+' sát thương.</p>':'')+'</details></section>';
  const gear=run?'':'<div class="fitGrid">'+fairKeys.map(k=>fitOption(k,draft)).join('')+'</div>';
  const change=!run&&[...new Set([...Object.keys(draft),...Object.keys(s.equip)])].some(k=>k!=='aid'&&draft[k]!==s.equip[k]);
  const start=price&&change?btn('fitApply',price.missing.length?'Xem giá · '+price.missing.length+' món':'Mặc bộ này','gold'):'';
  panel('statSheet',head,'<div class="fitScroll"><div class="fitBody"><div>'+vals+setRewards(draft)+'</div><div>'+gear+(run?runDetails():'')+'<details class="bookEntry"><summary>Vũ khí và thú</summary>'+fitDescription(draft,run)+'</details></div></div></div>'+
    (start?'<div class="fitFoot">'+start+'</div>':''),true,buttons+(run?'':btn('fitPin','Làm mốc')));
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
    panel('purchaseFit',trial?'Mua để luyện tập':'Xác nhận mua',header()+'<ul class="quoteList">'+names+'</ul><div class="fitTotal">Tổng cộng '+coins+'</div>'+
      '<p>'+(affordable?'Mua và mặc bộ này?':'Chưa đủ tài nguyên. Không trừ tiền.')+(s.run?' Trận đã lưu không đổi.':'')+'</p><div class="row">'+btn('cancelFit','Quay lại')+(affordable?btn('confirmFit','Mua và mặc','gold'):'')+'</div>');
    return;
  }
  if(!affordable)return tell('Chưa đủ tài nguyên.');
  const old={...s,bag:s.bag,equip:s.equip};
  s.bag={...s.bag};s.equip={...x.draft,...(s.equip.aid?{aid:s.equip.aid}:{})};
  for(const [k,v] of Object.entries(total))Object.assign(s,directCharge(k,v));
  for(const id of missing)s.bag[id]=1;
  save();
  if(!writable){Object.assign(s,old);return tell('Chưa lưu được. Tài nguyên chưa bị trừ.')}
  kit=stats(s);
  paintWallet();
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
  renderStats();if(id==='fitPin')tell('Đã đặt mốc so sánh.');
  return true;
}
document.addEventListener('change',e=>{
  if(mode==='artPlanner'&&/^artPlan[12]$/.test(e.target.id)){
    const i=Number(e.target.id.at(-1)),j=artPlan.indexOf(e.target.value),k=e.target.value;
    if(!Object.hasOwn(arts,k)||k===artPlan[0])return previewArts();
    if(j>0&&j!==i)artPlan[j]=artPlan[i];
    artPlan[i]=k;previewArts();return;
  }
  if(e.target.id==='fitPreset'&&mode==='statSheet'&&e.target.value){
    fitAction(e.target.value);$('#fitPreset')?.focus({preventScroll:true});return;
  }
  if(e.target.id==='itemFilter'&&(mode==='gear'||mode==='shop')){
    const shop=mode==='shop';collectionsView[mode].filter=e.target.value;
    inventory(shop);$('#itemFilter').focus({preventScroll:true});return;
  }
  const slot=e.target.dataset.try;
  if(mode!=='statSheet'||!inspector||inspector.run||!fairKeys.includes(slot))return;
  const id=e.target.value;
  if(id&&items[id]?.[1]===slot)inspector.draft[slot]=id;
  else if(!id&&slot!=='weapon'&&slot!=='armor')delete inspector.draft[slot];
  else return;
  renderStats(slot);
});

function showRole(){
  const list=roles.map(([name,a,desc],i)=>'<button id="class'+i+'" class="'+(i===s.role?'selected':'')+'" aria-pressed="'+(i===s.role)+'">'+icon(a)+'<span><b>'+name+'</b><small>'+desc+'</small></span>'+(i===s.role?'✓':'')+'</button>').join('');
  panel('roles','Vai trò','<div class="list">'+list+'</div>'+nextRun(),true,btn('viewStats','Phối đồ'));
}
function nextRun(){return s.run?'<p>Thay đổi chỉ áp dụng cho lượt mới.</p>':''}
function header(){return '<div class="wallet">'+$('#wallet').innerHTML+'</div>'}
function item(id){
  const [name,k]=items[id],r=itemTier(id);
  return '<article class="prizeTile">'+seal(emblem(id),r)+'<div><b>'+name+(s.bag[id]>1?' +'+(s.bag[id]-1):'')+'</b><small>'+slots[k]+' · '+ranks[r]+'</small></div></article>';
}
// One selection per destination. Neither filters nor a preview mutate the save.
const collectionsView={gear:{filter:'all'},shop:{filter:'all'}};
function catalogItem(id,shop){
  const [name,k,,,key,price]=items[id],on=s.equip[k]===id,lv=s.bag[id]-1,r=itemTier(id);
  const owned=s.bag[id]>0,source=key===null?'Rương':null;
  const label=name+(lv>0?' +'+lv:'')+' · '+ranks[r]+(on?' · Đang dùng':shop&&owned?' · Đã có':shop&&key?' · '+num(price)+' '+coinNames[key]:'');
  const tag=shop?'<small>'+(owned?'Đã có':source||money(key,price))+'</small>':
    (on?'<i class="check" aria-hidden="true">✓</i>':'')+(lv>0?'<i class="plus">+'+lv+'</i>':'');
  return '<button class="gearPreview rank'+r+'" data-item="'+id+'" data-slot="'+k+'" id="preview-'+id+'" aria-label="'+label+'" aria-pressed="false" title="'+label+'">'+
    seal(emblem(id),r)+'<span>'+name+(shop?'':'<small>'+slots[k]+'</small>')+'</span>'+tag+'</button>';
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
  const goldHint=canForge?'<b>+'+lv+' → +'+(lv+1)+' · Tối đa +'+cap+'</b><small>'+statText(one)+'</small>':
    '<b>Đã rèn tối đa +'+cap+'</b><small>'+(canRank?'Ghép bậc để rèn tiếp.':'Đã đạt giới hạn cuối.')+'</small>';
  const next=canRank?(copies>=2?act('askFuse','Ghép 2 bản sao',true):offer?
      act('askCopies','Mua '+offer.n+' bản '+money(offer.key,offer.cost),s[offer.key]>=offer.cost):
      '<small>Tìm trong '+(source?chestKinds[source].name:'rương')+'</small>'):'';
  const passive=tier>base?'<strong>Nội tại · '+ranks[tier]+'</strong> '+traitText(slot,tier):
    '<strong>Ghép mở '+hiddenTraits[slot][0]+'</strong>';
  panel('forgeRoom','Rèn và ghép',
    '<div class="forgeMain"><div class="forgeIntro">'+seal(emblem(id),tier)+'<div><b>'+name+' +'+lv+'</b> · '+ranks[tier]+
    (s.equip[slot]===id?' · Đang dùng':'')+'<small>'+passive+'</small></div></div>'+
    '<div class="forgePair"><section class="goldForge"><h3>Rèn bằng vàng</h3>'+goldHint+
    (canForge?act('lv-'+id,'Rèn '+money('gold',cost),s.gold>=cost):'')+'</section>'+
    '<section class="copyForge"><h3>Ghép bậc · '+copies+(canRank?'/2':'')+' bản sao</h3>'+rankHint+next+'</section></div>'+
    (s.run?'<small class="forgeNote">Áp dụng cho trận mới</small>':'')+'</div>',true,header());
}
function askForge(buy){
  if(mode!=='forgeRoom'||!forging)return;
  const {id}=forging,[name,slot]=items[id],offer=sparePrice(id),tier=itemTier(id);
  if(tier>=topTier||(buy?!offer:spareCount(id)<2))return;
  forging.tier=tier;forging.want=buy?offer.n:0;
  const copy=buy?'<p>Mua '+offer.n+' bản sao với '+money(offer.key,offer.cost)+'. Chưa ghép và không nhận vàng thưởng.</p>':
    '<p>Dùng 2 bản sao để lên <b>'+ranks[tier+1]+'</b> · '+statText(rankStats(slot,1))+' · Mở rèn +'+(forgeCap(id)+2)+'.</p>'+
    '<p><b>Nội tại mới</b> · '+traitText(slot,tier+1)+'</p>';
  panel('forgeConfirm',buy?'Mua bản sao?':'Ghép lên bậc?',item(id,'')+copy+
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
    info=f.want?'Đã đủ 2 bản sao để ghép.':'Đã lên '+ranks[itemTier(key)]+' · '+hiddenTraits[items[key][1]][0];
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
      return '<button data-draw="'+key+'" data-times="'+n+'" id="draw-'+key+'-'+n+'" '+(drawBalance(key)<cost||!writable?'disabled':'')+
        ' aria-label="Quay '+n+' lần với '+cost+' '+pool.label+'">Quay ×'+n+money(key,cost)+'</button>';
    }).join('');
    return '<article class="rollSide '+key+'"><div class="rollTitle">'+gearIcon(key)+'<b>'+pool.label+(key==='gem'&&paidGems()?' · dùng được '+num(drawBalance('gem')):'')+'</b>'+
      '<button id="info-'+key+'" aria-label="Tỷ lệ và danh sách vật phẩm '+pool.label+'">?</button></div>'+
      '<div class="rollSample">'+sample+'</div><div class="rollRates">'+rates+'</div><div class="rollButtons">'+buttons+'</div></article>';
  }).join('');
  panel('rollShop','Quay đồ','<div class="rollGrid">'+shops+'</div>'+
    '<div class="rollFooter"><label class="skipRoll"><input id="skipRoll" type="checkbox" '+(s.skipRoll?'checked':'')+'> Mở nhanh</label><small>'+(writable?'Món trùng · 1 bản sao và 160 vàng.':'Không lưu được. Đã khóa quay để giữ tiền.')+'</small>'+btn('returnShop','Về tiệm')+'</div>',true,header());
}
function rollInfo(key){
  if(mode!=='rollShop'||!Object.hasOwn(rollPools,key))return;
  const pool=rollPools[key];
  const table=[...pool.bands].reverse().map(b=>{
    const each=(b.pct/b.ids.length).toLocaleString('vi-VN',{maximumFractionDigits:4});
    return '<section class="rollGroup"><h3>'+ranks[b.tier]+' · '+b.pct+'% <small>'+b.ids.length+' món'+(galaBand(b)?' · Quà hiếm':'')+'</small></h3>'+
      '<div class="poolItems">'+b.ids.map(id=>'<div data-prize="'+id+'" data-tier="'+b.tier+'">'+gearIcon(id)+
      '<span><b>'+items[id][0]+'</b><small>'+slots[items[id][1]]+'</small></span><strong>≈ '+each+'%</strong></div>').join('')+'</div></section>';
  }).join('');
  panel('rollInfo',pool.label+' · Tỷ lệ','<p>Đồng hạng chia đều. Gói ×10 gồm 10 lượt độc lập.</p>'+
    '<div class="poolScroll" tabindex="0">'+table+'</div>'+btn('returnRoll','Về quay đồ'));
}
function doRoll(key,count){
  if(mode!=='rollShop')return;
  const draw=rollGear(key,count);
  if(!draw){tell('Không quay được. Tiền vẫn giữ nguyên.');return}
  bar();rewardShow.showDraw(draw);
}
function shelves(shop){
  const view=collectionsView[shop?'shop':'gear'];
  const all=Object.keys(items).filter(id=>shop||s.bag[id]>0);
  const groups={all:'Tất cả',...(shop?{sale:'Chưa mua'}:{worn:'Đang dùng'}),...slots};
  collections.forEach(([name],i)=>groups['set'+i]='Bộ '+name);
  const matches=(id,key)=>key==='all'||(key==='sale'?!s.bag[id]&&items[id][4]!==null:
    key==='worn'?s.equip[items[id][1]]===id:key.startsWith('set')?setOf[id]===+key.slice(3):items[id][1]===key);
  const keys=Object.keys(groups).filter(k=>all.some(id=>matches(id,k)));
  if(!keys.includes(view.filter))view.filter='all';
  const ids=all.filter(id=>matches(id,view.filter));
  if(shop)ids.sort((a,b)=>Number(!!s.bag[a])-Number(!!s.bag[b]));
  else ids.sort((a,b)=>Number(s.equip[items[b][1]]===b)-Number(s.equip[items[a][1]]===a)||itemTier(b)-itemTier(a));
  const list='<div class="shelf"><div class="filterBar"><select id="itemFilter" aria-label="Lọc theo loại hoặc bộ">'+keys.map(k=>'<option value="'+k+'"'+(k===view.filter?' selected':'')+'>'+groups[k]+'</option>').join('')+
    '</select>'+(shop?btn('shopOffers','Gói và quà'):'<b>'+ids.length+' món</b>')+'</div><div class="catalog"><div class="cards'+(shop?'':ids.length<=4?' starter':ids.length<=12?' handful':'')+'">'+ids.map(id=>catalogItem(id,shop)).join('')+'</div></div></div>';
  return {ids,list};
}
function showcase(){
  return '<section class="showcase"><div class="viewer"><div id="displayCase"></div><button id="itemInfo" aria-expanded="false" aria-controls="gearCompare">Chi tiết</button><div id="gearCompare" aria-live="polite" tabindex="0" hidden></div></div><div id="itemActions"></div></section>';
}
function bagForm(list){
  panel('gear','Túi đồ','<div class="bagBody">'+showcase()+list+'</div>',true,
    btn('supplies','Vật phẩm')+btn('planArts','Chọn chiêu')+btn('viewStats','Chỉ số'));
}
function shopForm(list){
  panel('shop','Tiệm','<div class="marketBody">'+list+showcase()+'</div>',true,
    header()+btn('rollShop','Quay đồ')+btn('viewStats','Chỉ số'));
}
function inventory(shop=false,shown){
  if(battle)return;
  const {ids,list}=shelves(shop);
  if(shop)shopForm(list);else bagForm(list);
  const target=shown||collectionsView[mode].id||(!shop&&s.equip.weapon);
  if(ids.length)previewGear(ids.includes(target)?target:ids[0]);
  if(target)revealSelection();
}
function revealSelection(){
  $('.gearPreview[aria-pressed=true]')?.scrollIntoView({block:'nearest',behavior:'instant'});
}
function toggleGearInfo(){
  const pane=$('#gearCompare'),button=$('#itemInfo');
  if(!pane||!button)return;
  pane.hidden=!pane.hidden;$('#displayCase').hidden=!pane.hidden;
  pane.closest('.bagBody,.marketBody').classList.toggle('reading',!pane.hidden);
  button.setAttribute('aria-expanded',String(!pane.hidden));button.textContent=pane.hidden?'Chi tiết':'Xem mẫu';
  revealSelection();
}
function itemActions(id){
  const [,k,,,key,price]=items[id],n=s.bag[id],on=s.equip[k]===id;
  if(mode==='shop')return n?btn('openOwned','Mở túi đồ'):key===null?'<b>Nhận từ rương</b>':btn('buy-'+id,'Mua '+money(key,price),'gold');
  return btn('forge-'+id,'Rèn'+(spareCount(id)?' · '+spareCount(id):''))+
    (on?'<b class="equipped">✓ Đang dùng</b>':btn('use-'+id,'Trang bị','gold'));
}
function weaponSummary(id,w,trait){
  const ability=arts[w.opening],fmt=x=>String(x).replace('.',',');
  const strike=Math.round(w.power[0]*100)+'% công · '+fmt(w.reach)+' m · '+Math.round(1000*w.cd[0])+' ms';
  const style=w.fair?w.trait:items[id][3].split(' · ')[4];
  const line=(title,value)=>'<small class="weaponLine"><strong>'+title+'</strong> '+value+'</small>';
  return line('Đòn đầu',strike)+(style?'<small>'+style.charAt(0).toUpperCase()+style.slice(1)+'</small>':'')+
    (trait?line(trait.name,trait.description):'')+
    line(ability.name,describeArt(w.opening))+line('Thuộc tính',statText(items[id][6])||'Theo vũ khí');
}
function previewGear(id){
  if(!items[id]||!$('#gearCompare')||!$('#preview-'+id)||!collectionsView[mode])return;
  collectionsView[mode].id=id;studio.preview(id);
  $('#itemActions').innerHTML=itemActions(id);
  $('.gearPreview[aria-pressed=true]')?.setAttribute('aria-pressed','false');
  $('#preview-'+id)?.setAttribute('aria-pressed','true');
  $('#gearCompare').scrollTop=0;
  const {before,after,worn,delta}=compareGear(s,id);
  const changes=Object.entries(delta).filter(([,v])=>v!==0);
  const statsLine=changes.length?changes.map(([key,n])=>'<span class="'+(n>0?'gain':'loss')+'">'+key+' '+(n>0?'+':'−')+displayN(Math.abs(n))+(['Giảm đòn','Chí mạng','Hút máu','Hút Ki','ST chí mạng','ST nổ'].includes(key)?' điểm %':'')+'</span>').join(''):'<span>Không đổi chỉ số.</span>';
  const oldPair=festivalPair(before,''),newPair=festivalPair(after,'');
  const affects=items[id][1]==='weapon'||items[id][1]==='skill';
  const pair=affects&&(newPair||oldPair)?'<small>Ải 04 · '+(oldPair&&oldPair.split(' · ')[0]!==newPair.split(' · ')[0]?'Bỏ '+oldPair.split(' · ')[0]+(newPair?' → ':''):'')+newPair+'</small>':'';
  const stateText=worn===id?'Đang dùng':'So với '+(worn?items[worn][0]:'ô trống');
  const source=gearChest(id);
  const weapon=armory[id],trait=weaponTraits[id];
  const info=weapon?weaponSummary(id,weapon,trait):'<small>'+items[id][3]+'</small>';
  const sourceText=(source?chestKinds[source].name:id in fairArt?'Tiệm · Rương Tinh Tú':items[id][5]?'Tiệm':'Có sẵn')+
    (rollSource[id]?' · Quay '+rollPools[rollSource[id]].label.toLowerCase():'')+
    bossExtras.map((ids,i)=>ids.includes(id)||bossGifts[i]===id?' · Trùm 0'+(i+1):'').join('');
  $('#gearCompare').scrollTop=0;
  const deltaLine=changes.length||worn!==id?'<div class="gearDeltas">'+statsLine+'</div>':'';
  const details=info+(itemTier(id)>items[id][2]?'<small>Nội tại · '+traitText(items[id][1],itemTier(id))+'</small>':'');
  $('#gearCompare').innerHTML='<div class="gearTitle"><b>'+items[id][0]+'</b><small>'+ranks[itemTier(id)]+' · '+stateText+'</small></div>'+
    (items[id][1]==='pet'?details+deltaLine:deltaLine+details)+pair+'<small class="originLine">Nguồn · '+sourceText+'</small>'+nextRun();
}
function chests(){
  const ids={star:'openChest',dawn:'openDawn',eclipse:'openEclipse'};
  const all=Object.entries(chestKinds).map(([id,kind])=>{
    const count=chestCount(id),paid=id==='star'&&!count,open=count>0||(paid&&drawBalance('gem')>=25);
    const button='<button class="gold" id="'+ids[id]+'"'+(open?'':' disabled')+' aria-label="Mở '+kind.name+'">'+
      (paid?'Đổi '+money('gem',25):count?'Mở':'Chưa có')+'</button>';
    return '<section class="chestTile '+id+'"><div class="chestStamp">'+chestIcon(id)+'<i>×'+count+'</i></div><h3>'+kind.name+
      '</h3><p class="chestEarn">'+(paid&&paidGems()?'Kim cương có thể đổi · '+num(drawBalance('gem')):kind.earn)+'</p>'+button+'</section>';
  }).join('');
  panel('chests','Rương','<div class="chestGrid">'+all+'</div>',true,header()+btn('supplies','Vật phẩm')+btn('chestGuide','?','oddsLink'));
  $('#chestGuide').setAttribute('aria-label','Nguồn rương và tỷ lệ nhận đồ');
}
function chestGuide(){
  const groups=Object.entries(chestKinds).map(([key,{name,earn,odds}])=>'<div>'+chestIcon(key)+'<div><b>'+name+'</b><small>'+earn+'</small></div><p>'+odds+'</p></div>').join('');
  panel('chestGuide','Tỷ lệ rương','<div class="chestRules">'+groups+'</div><p>Mở rương +1 thể lực. Món trùng +1 bản sao và 160 vàng.</p>');
}
function rewardUse(id){
  const w=armory[id],row=items[id],set=collections[setOf[id]];
  if(w)return 'Chiêu '+arts[w.opening].name+' · '+Math.round(100*w.power[0])+'% công đòn đầu · '+displayN(w.reach)+' m';
  if(row[1]==='pet')return pets[id]||row[3].split(' · ')[0];
  if(set)return statText(row[6])+' · Bộ '+set[0]+' (2 hoặc 4 món)';
  return row[3].split(' · ').slice(0,2).join(' · ');
}
function openChest(key='star'){
  if(mode!=='chests'||battle)return;
  const loot=treasure(key);
  if(!loot)return tell(key==='star'?'Cần 25 kim cương':'Bạn chưa có rương này');
  bar();
  const labels={gold:'vàng',gem:'kim cương',ruby:'ruby'};
  const supply=supplyKinds[loot.resource];
  const id=loot.id,row=items[id],rank=row?itemTier(id):key==='eclipse'?2:1;
  const title=row?row[0]:'+'+num(loot.amount)+' '+(supply?.name||labels[loot.resource]);
  const line=row?slots[row[1]]+' · '+ranks[rank]:'Đã nhận';
  const note=row?(loot.duplicate?'Thêm 1 bản sao để ghép bậc và 160 vàng.':rewardUse(id)):
    supply?.desc||({gold:'Dùng để rèn đồ hoặc mua trong Tiệm.',gem:'Dùng trong Tiệm hoặc đổi rương Tinh Tú.',ruby:'Đổi vũ khí, trang bị và thú cưng trong Tiệm.'})[loot.resource];
  const figure=row?seal(emblem(id),rank):gearIcon((supply?'supply-':'')+loot.resource);
  const prize='<section class="gift rank'+rank+'"><div class="medallion" aria-hidden="true"><div class="sunCuts"></div>'+figure+'</div>'+
    '<div class="giftText"><small>'+line+(row?(loot.duplicate?' · Bản sao':' · Món mới'):'')+'</small><h3>'+title+'</h3><p>'+note+'</p>'+
    (loot.energy?'<b>+'+loot.energy+' thể lực</b>':'')+'</div></section>';
  panel('loot',chestKinds[key].name,prize+'<div class="row">'+btn('chests','Rương')+
    (supply?btn('supplies','Vật phẩm','gold'):btn('gear',id?'Xem trong túi':'Túi đồ','gold'))+'</div>');
  if(id)$('#modal [data-action="gear"]').addEventListener('click',()=>{
    collectionsView.gear={filter:'all',id};
  },{once:true});
  receipt(loot.id?(loot.duplicate?{[loot.id]:1,gold:160}:{[loot.id]:1}):{[loot.resource]:loot.amount},true);
}
function supplies(){
  if(battle)return;
  if(mode!=='supplies')supplies.previous=mode;
  const available=Object.keys(items).filter(id=>s.bag[id]>0&&s.bag[id]<=forgeCap(id));
  const equip=new Set(Object.values(s.equip));
  available.sort((a,b)=>Number(equip.has(b))-Number(equip.has(a)));
  const choices=available.map(id=>'<option value="'+id+'">'+items[id][0]+' (+'+(s.bag[id]-1)+' → +'+s.bag[id]+')</option>').join('');
  const select='<select id="forgeTarget" aria-label="Chọn trang bị"'+(choices?'':' disabled')+'>'+ (choices||'<option>Không còn món để nâng</option>')+'</select>';
  const card=(key,control)=>'<section class="supplyTile"><div class="supplyName">'+gearIcon('supply-'+key)+'<h3>'+supplyKinds[key].name+' ×'+s.supplies[key]+'</h3></div><p>'+supplyKinds[key].desc+'</p>'+control+'</section>';
  const use=(id,title,enabled)=>'<button class="gold" id="'+id+'"'+(enabled?'':' disabled')+'>'+title+'</button>';
  panel('supplies','Vật phẩm','<div class="suppliesGrid">'+
    card('shard',select+use('useShard','Dùng 1 đá',s.supplies.shard&&choices))+
    card('tea','<p>Thể lực '+recover()+'/'+energyMax+'</p>'+use('useTea','Dùng 1 bùa',s.supplies.tea&&s.energy<=energyMax-2))+
    '</div>',true,btn('chests','Rương'));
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
  if(!o||battle||!collectionsView[mode]||collectionsView[mode].id!==id||!$('#preview-'+id))return;
  const previous=s.equip[o[1]];
  if(mode==='gear'&&op==='use'&&n){
    if(!storeGear({equip:{...s.equip,[o[1]]:id}}))return tell('Chưa lưu được trang bị.');
  }
  else if(mode==='shop'&&op==='buy'&&!n&&o[4]!==null){
    if(s[o[4]]<o[5])return tell('Chưa đủ tiền cho vật phẩm này');
    if(!storeGear({...directCharge(o[4],o[5]),bag:{...s.bag,[id]:1}}))return tell('Chưa lưu được. Chưa trừ tiền.');
    receipt({[id]:1},true);
  }else return;
  // Updating two rows avoids rebuilding every SVG and losing the shop's scroll position.
  const shop=mode==='shop',scroller=$('.catalog'),scroll=scroller.scrollTop;
  kit=stats(s);
  paintWallet();
  if(shop)$('#modal .wallet').outerHTML=header();
  if((shop&&collectionsView.shop.filter==='sale')||(!shop&&collectionsView.gear.filter==='worn')){
    inventory(shop);$('.catalog').scrollTop=scroll;return;
  }
  for(const key of (op==='use'&&previous!==id?[previous,id]:[id])){
    const row=$('.cards [data-item="'+key+'"]');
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
  if(paintEnergy.last!==value){$('#energy').setAttribute('aria-label','Thể lực '+value);$('#energy').innerHTML=gearIcon('energy')+'<b>'+value+'</b>';paintEnergy.last=value}
  if($('#energyValue'))$('#energyValue').textContent=value;
  if($('#refill'))$('#refill').textContent=s.energy===energyMax?'Đã đầy thể lực':'+1 sau '+clock(left);
}
function energy(){
  panel('energy','Thể lực','<div class="energyMark">'+gearIcon('energy')+'<b id="energyValue"></b></div><h3 id="refill"></h3><p>Hồi 1 điểm mỗi 5 phút, kể cả khi đóng game.</p><p>Mở rương +1 · Hạ trùm +2</p><div class="row">'+btn('supplies','Vật phẩm')+btn('chests','Mở rương','gold')+'</div>');
  paintEnergy();
}
setInterval(()=>{if(!battle)paintEnergy()},1000);
function checkpoint(){if(battle.training)return;logFindings();s.run=battle.snapshot();recordTrail(s.run);save()}
let keepOld=[];
function showLegacyDeck(){
  const old=s.run.p.deck;
  keepOld=Array.from({length:Battle.slots},(_,i)=>i);
  const rows=old.map((q,i)=>'<button id="keepOld'+i+'" aria-pressed="'+(i<Battle.slots)+'">'+skillGlyph(arts[q.id])+'<span>'+arts[q.id].name+'<small>Cấp '+q.rank+'</small></span></button>').join('');
  panel('legacyDeck','Giữ 3 chiêu trong trận cũ','<p>Bỏ chọn để đổi. Cấp chiêu, hồi chiêu và thời gian trận được giữ nguyên.</p><div class="oldSkills">'+rows+'</div>'+btn('continueOld','Tiếp tục với 3 chiêu','gold'));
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
  collectControls();
  if(intro&&s.map===3&&battle.wave===1)cue(festivalPair(battle.p));
  else if(intro)cue(battle.wave===1?'Giữ Đánh để áp sát':battle.wave===10?islands[s.map].boss:'Đợt '+battle.wave+' · '+islands[s.map].name);
  drawDeck();
}
// Small, bounded silhouettes above the icon. They never cover the cooldown number.
const stampShapes={
 storm:'M31 4 12 28h11l-6 18 20-27H26Z',
 gale:'M5 31Q11 8 45 7 24 12 5 31 M9 38Q19 17 43 13 22 23 9 38',
 mirror:'M25 4 42 11 39 30 25 45 11 30 8 11Z M25 12 16 17 18 27 25 34 32 27 34 17Z',
 ice:'M25 1 28 19 43 10 31 24 45 31 29 29 25 48 21 29 4 32 18 23 6 10 21 19Z',
 fire:'M26 3Q39 13 32 23L40 17Q48 36 25 46 2 39 11 18L18 27Q15 17 26 3',
 meteor:'M7 43 17 19 44 5 30 32Z M14 36 26 28 34 15 21 23Z',
 bloom:'M25 41Q-3 38 5 18 17 19 20 30 10 16 25 4 40 16 30 30 33 19 45 18 51 37 25 41'
};
function spellStamp(a){
 const [tint,shine]=skillColors[a.pose];
 return '<span aria-hidden="true" class="castWindow"><span class="castSeal '+a.pose+'" style="--tint:'+tint+';--spark:'+shine+'"><svg viewBox="0 0 50 50"><path fill-rule="evenodd" d="'+stampShapes[a.pose]+'"/></svg></span></span>';
}
function drawDeck(){
 const p=battle.p;
 const button=(id,iconId,name,key,kind,desc)=>{
   const ability=kind==='artKey',mark=ability?spellStamp(iconId):'';
   return '<button id="'+id+'" class="'+kind+'" data-hold="'+id+'" aria-label="'+desc+'">'+(ability?skillGlyph(iconId):gearIcon(iconId))+'<small>'+name+'</small><i></i>'+mark+'</button>';
 };
 let html='';
 for(let i=0;i<Battle.slots;i++){
  const slot=p.deck[i],a=slot&&arts[slot.id];
  html+=slot?button(i?'cast'+i:'skill',a,(i+1)+' '+skillMarks[a.key][0],i+1,'artKey',a.name+' cấp '+slot.rank+' · '+describeArt(slot.id,slot.rank)+(a.aim?' · Kéo để ngắm':'')+' · Giữ yên 5 giây để xem'):'<span class="vacant">'+(i+1)+'</span>';
 }
 const pet=equippedVisual(p,'pet'),move=battle.pet&&petSkills[pet];
 $('#actions').classList.toggle('threeOnly',!move);
 $('#actions').setAttribute('aria-label','Kỹ năng đang dùng · '+p.deck.map(q=>arts[q.id].name).join(', '));
 if(move)html+=button('petSkill',pet,'Pet','Q','petKey',items[pet][0]+' · '+move[0]+' · Q · '+move[1]+' giây');
 html+=button('dash','dash','Lướt','Space','','Lướt · Space')+button('attack',equippedVisual(p,'weapon'),'Đánh','J','','Đánh · J');
 $('#actions').innerHTML=html;
}
let artPlan=null;
function planArts(keep=false){
  if(!keep)artPlan=kit.mainArts.slice();
  const rows=artPlan.map((id,i)=>{
    const options=i?'<select id="artPlan'+i+'" aria-label="Kỹ năng '+(i+1)+'">'+techniques.filter(a=>a.key!==artPlan[0]).map(a=>'<option value="'+a.key+'"'+(a.key===id?' selected':'')+'>'+a.name+'</option>').join('')+'</select>':'<b id="openingName">'+arts[id].name+'</b>';
    return '<article class="artPlan"><button id="watch'+i+'" class="planTop"><span id="planPic'+i+'"></span><small>'+(i?'Chiêu '+(i+1):'Vũ khí')+'</small><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#116660"/><path d="M10 6.8 18 12 10 17.2Z" fill="#fff9d9"/></svg></button>'+options+'<div class="planValues" id="planValues'+i+'"></div><p id="planInfo'+i+'"></p></article>';
  }).join('');
  panel('artPlanner','Chọn chiêu','<div class="planList">'+rows+'</div>',true,
    btn('planReset','Mặc định')+btn('planSave',s.run?'Lưu cho trận mới':'Lưu','gold'));
  previewArts();
}
function previewArts(){
  artPlan.forEach((id,i)=>{
    if(i)$('#artPlan'+i).value=id;
    $('#planPic'+i).innerHTML=cardIcon(arts[id]);
    $('#watch'+i).setAttribute('aria-label','Xem thử '+arts[id].name+(i?', chiêu '+(i+1):', theo vũ khí'));
    const a=arts[id];
    const stat=(label,value)=>'<span>'+label+' <b>'+String(value).replace('.',',')+'</b></span>';
    $('#planValues'+i).innerHTML=stat('Công',Math.round(100*a.power)+'%')+stat('Tầm',a.r+' m')+stat('Ki',a.ki)+stat('Hồi',a.cd+' s');
    $('#planInfo'+i).textContent=a.note;
  });
}
function savePlan(){
  if(mode!=='artPlanner'||!artPlan||artPlan[0]!==kit.opening||new Set(artPlan).size!==3)return;
  s.mainArts=artPlan.slice(1);kit=stats(s);save();inventory();tell(s.run?'Đã lưu cho trận mới.':'Đã lưu bộ chiêu.');
}
function cardIcon(a){
  return seal(a.pose,a.index%4,skillGlyph(a));
}
function runDetails(){
  const b=battle;
  return '<div class="loadout">'+b.p.deck.map((q,i)=>'<p><b>'+(i+1)+' · '+arts[q.id].name+' · Cấp '+q.rank+'</b><br>'+describeArt(q.id,q.rank)+'</p>').join('')+'</div>'+
    (b.upgrades.length?'<p class="runBoosts">Đã nâng · '+b.upgrades.join(' · ')+'</p>':'');
}
function pause(){
  if(!battle||battle.state!=='fight')return;
  const b=battle;
  if(!b.training)checkpoint();
  if(b.collecting){
    panel('pauseMenu','Nhặt đồ','<div class="readScroll">'+pickupLog()+'</div><div class="row">'+btn('resume','Nhặt tiếp','gold')+btn('settings','Cài đặt')+btn('exit','Lưu về sảnh')+'</div>',false,'<b>'+lootSeconds(b)+' giây · Còn '+b.ground.length+' cụm</b>');
    return;
  }
  const list=b.p.deck.map(q=>'<span title="'+arts[q.id].name+'">'+cardIcon(arts[q.id])+'<b>'+q.rank+'</b></span>').join('');
  const state=b.training?'<div class="readScroll">'+resultStats()+'</div>':'<div class="runSummary">'+atlasPlate(b.map)+'<div><b>'+islands[b.map].name+'</b><small>'+b.kills+' quái · Cấp '+b.level+'</small></div><div class="runArts">'+list+'</div></div>';
  const buttons=b.training?btn('resetPause','Đặt lại')+btn('leaveRange','Về sảnh'):
    btn('settings','Cài đặt')+btn('help','Cách chơi')+btn('exit','Lưu về sảnh')+btn('abandon','Bỏ trận');
  panel('pauseMenu',b.training?'Phòng tập':'Tạm dừng',state+'<div class="pauseGrid">'+btn('resume','Tiếp tục','gold')+btn('runStats','Chỉ số')+buttons+'</div>',false,b.training?'<b>'+num(b.report.total)+' sát thương</b>':'<b>'+clock(b.time)+' / 10:00</b>');
}
// Present only the delta and the constraint that applies to the equipped item.
// All costs and ranks come from this run, including legacy tunes and discounts.
function shortUpgrade(e){
  const lines=(gain,context)=>'<span class="gain">'+gain+'</span><span class="reason">'+context+'</span>';
  if(e.type==='art'){
    const slot=battle.p.deck[e.slot],pair=synergy(e.id),pct=e.desc.split(' công gốc')[0];
    const delay=+battle.skillDelay(slot).toFixed(2);
    return lines(pct+' công',battle.skillCost(slot)+' Ki · '+String(delay).replace('.',',')+' s'+(pair?'<em class="pairHint">'+pair+'</em>':''));
  }
  if(e.bonus==='edge'){
    const trait=TamGioi.weaponTraits?.[e.id];
    return lines('Đòn thường +18%',trait?trait.name+' +15%':'Theo sát thương gốc');
  }
  switch(e.bonus){
    case 'armorPoints':return lines('+10 giáp','Giảm sát thương nhận');
    case 'hp':return lines('+32 HP tối đa','Hồi ngay 32 HP');
    case 'penetration':return lines('+5 xuyên giáp','Đòn thường và chiêu');
    case 'hasteStep':return lines('Chờ ít hơn 6%','Giữa hai đòn thường');
    case 'crit':return lines('+6 điểm %','Tỉ lệ chí mạng');
    case 'critDamage':return lines('+15 điểm %','Sát thương chí mạng');
    case 'lifeSteal':return lines('Hút 2% thành HP','Từ đòn thường');
    case 'kiSteal':return lines('Hút 2% thành Ki','Từ đòn thường');
    case 'blast':return lines('Nổ thêm 30% công','Quanh địch mỗi 2,4 s');
    case 'maxKi':return lines('+16 Ki tối đa','Hồi ngay 16 Ki');
    case 'pet':return lines('Chờ ít hơn 12%','Cả đòn tự động');
    case 'phoenix':return lines('+25 khiên','Khi được cứu nguy');
    case 'tempo':return lines('Chờ ít hơn 8%','Giữa hai đòn thường');
    case 'cool':return lines('Hồi nhanh hơn','Giảm 8% thời gian chờ');
    case 'cost':return lines('Giảm 1 Ki','Mỗi lần tung chiêu');
    default:return e.desc;
  }
}
function choice(){
  sound.play('choice');
  const cards=battle.choices.map((e,i)=>{
    const art=e.type==='art'||e.type==='tune';
    const kind=art?'Chiêu '+(e.slot+1):e.type==='pet'?'Pet':slots[e.slot]||'Trang bị';
    const icon=art?cardIcon(arts[e.id]):seal(emblem(e.id),e.rarity);
    const rank=kind+' · '+(e.type==='art'?'Cấp ':'+')+e.rank;
    return '<button data-pick="'+i+'" data-kind="'+(art?'art':e.type)+'" class="rank'+e.rarity+'" aria-keyshortcuts="'+(i+1)+'">'+
      '<span class="banner">'+icon+'<small>'+rank+'</small></span><b>'+e.name+'</b>'+shortUpgrade(e)+'<kbd>'+(i+1)+'</kbd></button>';
  }).join('');
  panel('choice','Cấp '+(battle.level-battle.pending+1),'<div id="draft">'+cards+'</div>',false,
    '<b>Chọn 1 nâng cấp'+(battle.pending>1?' · Còn '+battle.pending+' lượt':'')+'</b>');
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
  globalThis.skillTouch?.reset();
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
  const chapter=islands[battle.map],firstClear=Number(s.wins[battle.map])===1,finale=firstClear&&campaign.complete(s.wins);
  if(battle.map===3)festivalWin();
  else victoryPanel(finale,firstClear?chapter.reveal:'');
  if(received)receipt(received,true);
}
// A read-only view of the receipt. Opening a tile never replays a grant or a draw.
const spoils={
  book(b,won){
    const place=islands[b.map].name,main=b.bossLoot?'Đã lấy rương':'Bỏ lại rương';
    const summary=won?'<strong>'+b.bossTaken+'/'+b.bossTotal+' cụm</strong><span>'+main+'</span>':'<strong>'+(b.wave===10?islands[b.map].boss:'Đợt '+b.wave)+'</strong><span>Cấp '+b.level+'</span>';
    return '<div class="roundPost"><div class="print">'+atlasPlate(b.map,true)+'<b>'+place+'</b></div><div class="lootScore">'+summary+'</div></div>';
  },
  cards(b){
    const count=b.picked||{},weight=k=>k==='festival'||k===b.variant?0:items[k]?1:chestKinds[k]?2:supplyKinds[k]?3:4;
    const ids=Object.keys(count).filter(k=>Number.isSafeInteger(count[k])&&count[k]>0&&pickupInfo(k)).sort((a,z)=>weight(a)-weight(z));
    if(!ids.length)return '<div class="roundEmpty">'+chestIcon(bossChest(b.map))+'<span><b>Chưa nhặt được vật phẩm</b>'+(b.state==='won'?'Sau khi hạ trùm, chạy đến quà trong 30 giây.':'Chạy đến chấm vàng để nhặt quà.')+'</span></div>';
    return '<div class="parcelGrid'+(ids.length<=5?' few':'')+'">'+ids.map((k,j)=>{
      const [name,art]=pickupInfo(k),n=num(count[k]),tier=items[k]?itemTier(k):-1;
      return '<button data-loot="'+k+'" class="parcel" aria-label="'+name+' ×'+n+'" style="--i:'+Math.min(j,6)+'">'+
       (tier<0?art:seal(emblem(k),tier,art))+'<b>×'+n+'</b></button>';
    }).join('')+'</div>';
  },
  combat(b){
    const r=b.report,cols=Object.entries(r.skill).filter(([k,v])=>arts[k]&&v>0).sort((x,y)=>y[1]-x[1]);
    const bar=(pic,name,v)=>'<div class="strike">'+pic+'<span>'+name+'<i style="--filled:'+Math.min(100,v/Math.max(1,r.total)*100)+'%"></i></span><b>'+num(v)+'</b></div>';
    const pet=b.p.petId,notes=[r.petUses&&'Thú cưng · '+num(r.petUses)+' lượt',r.counters&&num(r.counters)+' phản công',b.relights&&num(b.relights)+' lần thắp đèn',b.detonations&&num(b.detonations)+' lần nổ dấu'].filter(Boolean);
    const other=Math.max(0,r.total-cols.reduce((a,row)=>a+row[1],r.petDamage||0));
    return '<div class="scoreList"><strong>Tổng sát thương <b>'+num(r.total)+'</b></strong>'+cols.map(([k,v])=>bar(skillGlyph(arts[k]),arts[k].name,v)).join('')+
      (r.petDamage?bar(items[pet]?gearIcon(emblem(pet)):icon('hero'),items[pet]?.[0]||'Thú cưng',r.petDamage):'')+(other?bar(icon('power'),'Đòn khác',other):'')+
      (notes.length?'<div class="feats">'+notes.map(q=>'<span>'+q+'</span>').join('')+'</div>':'')+'</div>';
  },
  open(k){
    const b=battle,[name,art]=pickupInfo(k),q=items[k],n=b.picked[k],extra=k===bossGifts[b.map]&&b.bossLoot&&b.bossLootMessage;
    const w=armory[k],ability=w?arts[w.opening]:null;
    const desc=(w?.fair?w.trait:pets[k]||q?.[3])||supplyKinds[k]?.desc||chestKinds[k]?.odds||(k==='festival'?'Mặc trong Tủ áo. Trang phục không đổi chỉ số.':variants[k]?'Đã mở vật trang trí của Dị bản.':({gold:'Dùng để mua và rèn trang bị.',gem:'Dùng trong Tiệm hoặc để mở rương.',ruby:'Dùng trong Tiệm để mua đồ hiếm.'})[k]);
    const tag=ability?ability.name+' · '+String(w.reach).replace('.',',')+' m · '+Math.round(w.power[0]*100)+'% công':pets[k]?petLabel(k):'';
    const box=$('#parcelInfo');this.origin=k;$('#resultLoot').hidden=true;box.hidden=false;
    const model=q&&['weapon','pet','armor'].includes(q[1])||k==='festival';
    box.innerHTML='<div class="parcelPic">'+(model?'<div id="displayCase"></div>':art)+'</div><div class="parcelCopy"><div><button id="parcelReturn" aria-label="Về danh sách quà">‹ Quà</button><b>'+name+' ×'+num(n)+'</b></div>'+(tag?'<strong>'+tag+'</strong>':'')+'<span>'+desc+'</span>'+(extra?'<small>'+extra+'</small>':'')+'</div>';
    if(model){
      try{
        const view=k==='festival'?{...kit,skin:'festival'}:compareGear(s,k).after;
        if(w)view.pet=null;
        studio.mount(view,'','',q?.[1]==='pet');
        if(w){studio.angle=.95;studio.paint(view,0)}
      }
      catch{box.querySelector('.parcelPic').innerHTML=art}
    }
    $('#parcelReturn').focus({preventScroll:true});
  },
  leave(focus){
    const box=$('#parcelInfo');if(!box||box.hidden)return false;
    box.hidden=true;box.replaceChildren();$('#resultLoot').hidden=false;
    if(focus)$('#resultLoot [data-loot="'+this.origin+'"]').focus({preventScroll:true});
    return true;
  },
  wire(landing){
    const d=$('.roundBook'),tabs=[...d.querySelectorAll('[role=tab]')];
    const picture=d.querySelector('.storyPrint');
    const post=$('#modal .roundPost');
    if(picture)post.querySelector('.print').append(picture);
    const prize=d.querySelector('.festPrize');
    if(prize)post.append(prize);
    const total=d.querySelector('.scoreList>strong');post.append(total);
    const feats=d.querySelector('.feats');if(feats)post.querySelector('.print').append(feats);
    const select=(tab,focus)=>{
      this.leave(false);
      $('.roundSheet').dataset.open=tab.id;
      for(const k of tabs){const on=k===tab;k.setAttribute('aria-selected',String(on));k.tabIndex=on?0:-1;$('#'+k.getAttribute('aria-controls')).hidden=!on}
      if(focus)tab.focus({preventScroll:true});
    };
    d.onclick=e=>{
      const key=e.target.closest('button');if(!key)return;
      if(tabs.includes(key))select(key,true);
      else if(key.id==='parcelReturn')this.leave(true);
      else if(key.dataset.loot)this.open(key.dataset.loot);
    };
    d.onkeydown=e=>{
      if(!tabs.includes(e.target))return;
      const i=tabs.indexOf(e.target),n=tabs.length,j=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key];
      if(Number.isInteger(j)){e.preventDefault();select(tabs[j],true)}
    };
    select(tabs[landing],true);
  }
};
function results(title,details,buttons){
  const b=battle,won=b.state==='won',tabs=[['Loot','Đã nhặt',spoils.cards(b)],['Hits','Sát thương',spoils.combat(b)]];
  if(details)tabs.push(['Tale',won?'Truyện':'Gợi ý',details]);
  const nav=tabs.map(([k,label])=>'<button role="tab" id="leaf'+k+'" aria-controls="result'+k+'">'+label+'</button>').join('');
  const panes=tabs.map(([k,,body])=>'<div role="tabpanel" tabindex="0" class="roundPane" id="result'+k+'" aria-labelledby="leaf'+k+'">'+body+'</div>').join('');
  const body='<div class="roundSheet">'+spoils.book(b,won)+'<div class="roundBook"><div role="tablist" aria-label="Kết quả trận">'+nav+'</div>'+panes+'<div id="parcelInfo" hidden></div></div></div>';
  panel(won?'won':'lost',title,body+'<div class="row">'+buttons+'</div>',false,'<b>'+clock(b.time)+' · '+num(b.kills)+' quái · '+num(b.xpTotal)+' XP</b><span class="roundPower" aria-label="Thể lực còn '+s.energy+' trên '+energyMax+'">'+gearIcon('energy')+s.energy+'/'+energyMax+'</span>');
  spoils.wire(won?0:2);
}
function victoryPanel(finale,story,prize=''){
  const b=battle;
  const chapter=story||finale?'<div class="chapterBeat"><b>'+(finale?'Bốn cổng đã đủ':islands[b.map].chapter)+'</b>'+storyPicture(b.map,finale?campaign.finale:story,finale)+'</div>':'';
  results(finale?'Hồi kết':'Chiến thắng',prize+chapter,
    btn('exit','Về sảnh',b.map===3?'gold':'')+btn('retry','Chơi lại '+cost(b.map))+(b.map===3?'':btn('advance','Ải kế '+cost((b.map+1)%islands.length),'gold')));
}
function lost(){
  sound.play('lose');
  results(battle.timedOut?'Hết giờ':'Mướp cần nghỉ','<p class="retryHint">'+(battle.timedOut?'Ưu tiên sát thương lên trùm từ phút thứ 5.':battle.wave===10?islands[battle.map].hint:'Đi vòng ngoài đám đông. Lướt qua khe hở khi lính khép vòng.')+'</p>',
    btn('exit','Về sảnh')+btn('retry','Chơi lại '+cost(s.map),battle.usedRevive?'gold':'')+(battle.usedRevive?'':btn('revive','Hồi sinh miễn phí','gold')));
}
function back(){
  if((mode==='won'||mode==='lost')&&spoils.leave(true))return true;
  if(mode==='artSample'){artShow.close();return true}
  if(rewardShow.dismiss())return true;
  if(mode==='chestGuide'){chests();return true}
  if(mode==='supplies'){if(supplies.previous==='gear')inventory();else if(supplies.previous==='energy')energy();else chests();return true}
  if(mode==='leaveLoot'){resumeFight();return true}
  if(mode==='forgeConfirm'){forgeRoom(forging.id);return true}
  if(mode==='forgeRoom'){
    const f=forging;forging=null;inventory(false,f.id);
    $('.catalog').scrollTop=f.scroll;$('#forge-'+f.id)?.focus({preventScroll:true});return true;
  }
  if(mode==='rollInfo'||mode==='rollResult'){rollShop();return true}
  if(mode==='rollShop'||mode==='offers'){inventory(true);return true}
  if(mode==='artPlanner'){artPlan=null;inventory();return true}
  if(mode==='purchaseFit'){renderStats();return true}
  if(mode==='statSheet'){exitStats();return true}
  if(mode==='home')return false;
  if(mode==='fight')pause();
  else if(mode==='pauseMenu')resumeFight();
  else if(!['choice','won','lost'].includes(mode)){
    if(battle){pause();return true}
    const origin=panel.returnId;panel.returnId=null;
    home();if(origin)document.getElementById(origin)?.focus({preventScroll:true});
  }
  return true;
}
function action(id){
  if(!id)return;
  if(mode==='choice')return;
  if(mode==='artSample')return artShow.press(id);
  if(mode==='artPlanner'&&/^watch[012]$/.test(id))return artShow.open(+id.at(-1));
  if(id==='finishLoot')return askFinish();
  if(id==='leaveLoot')return finishVictory();
  if(id==='openOwned'&&mode==='shop'){collectionsView.gear.filter='all';inventory(false,collectionsView.shop.id);return}
  if(id==='journalLooks'&&mode==='journal'){skinPanel();chooseLook('courier');return}
  if(id==='planArts'){planArts();return}
  if(mode==='artPlanner'){
    if(id==='planSave')return savePlan();
    if(id==='planReset'){artPlan=equippedArts({...s,mainArts:[]},kit.opening);previewArts();return}
  }
  sound.unlock();sound.play('click');
  if(globalThis.offerAction?.(id))return;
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
  const basic={more:moreMenu,pouch:pouchPanel,changePouch,refillPouch,festivalGuide,energy,skins:skinPanel,applySkin:applyLook,role:showRole,settings,shop:()=>inventory(true),gear:()=>inventory(),itemInfo:toggleGearInfo,chests,chestGuide,openChest,openDawn:()=>openChest('dawn'),openEclipse:()=>openChest('eclipse'),supplies,useShard:()=>useSupply('shard'),useTea:()=>useSupply('tea'),help,journal:showJournal,updates,map:showMap,start,pause,resume:()=>resumeFight(),close:back,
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
  else if(id.includes('-'))shopAction(...id.split('-'));
}
document.addEventListener('keydown',e=>{
 if(mode!=='rollResult'||!['Enter',' '].includes(e.key)||!e.target.matches?.('[data-reveal="1"]'))return;
 e.preventDefault();if(!e.repeat)e.target.click();
});
document.addEventListener('click',e=>{
  if(rewardShow.handle(e))return;
  if(e.target.matches('#skipRoll')){s.skipRoll=e.target.checked;save();return}
  const b=e.target.closest('button');
  if(!b)return;
  if(!b||b.disabled||b.dataset.hold)return;
  if(b.id==='finishLoot'&&e.detail>0){
    if(!battle?.collecting||lootPress!==battle)return;
    lootPress=null;
  }
  if(b.dataset.pick!==undefined)pick(+b.dataset.pick);
  else action(b.dataset.action||b.id);
});
