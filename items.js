'use strict';
const slots={weapon:'Vũ khí',armor:'Áo giáp',pet:'Thú cưng',skill:'Kỹ năng'};
const ranks=['Thường','Hiếm','Sử thi','Huyền thoại'];
const roles=[
  ['Kiếm khách','blade','Cân bằng công và thủ',{}],
  ['Hộ pháp','guard','+75 HP, +8% đỡ đòn, −4 công',{hp:75,def:.08,atk:-4}],
  ['Thuật sư','storm','+45 Ki, +5 công, −40 HP',{ki:45,atk:5,hp:-40}]
];
const items={
 blade:['Kiếm Móng Trăng','weapon',0,'Liên kích ba nhịp','gold',0,{}],
 hammer:['Búa Hổ Phách','weapon',1,'Nện vòng rộng, +3 công','gold',240,{atk:3}],
 staff:['Trượng Tinh Tú','weapon',2,'Phóng cầu phép từ xa, +15 Ki','gem',44,{ki:15}],
 armor:['Giáp lữ hành','armor',0,'Giảm 12% sát thương','gold',0,{def:.12}],
 chain:['Giáp san hô','armor',1,'Giảm 16% sát thương, +30 HP','gold',300,{def:.16,hp:30}],
 crown:['Giáp kỳ lân','armor',3,'Giảm 21% sát thương, +60 HP','ruby',32,{def:.21,hp:60}],
 fox:['Cáo Lửa','pet',1,'Phóng lửa, +10 Ki','gem',36,{ki:10}],
 owl:['Cú Ngọc','pet',2,'Bắn đạn nổ, +15 Ki','ruby',18,{ki:15}],
 storm:['Ấn Lôi','skill',0,'Gọi sét, ngắt đòn lính ở gần','gold',0,{}],
 fire:['Hỏa Liên','skill',1,'Bùng nổ lửa, +2 công','gold',260,{atk:2}],
 ice:['Bão Tuyết','skill',2,'Làm chậm diện rộng, +10 Ki','gem',42,{ki:10}],
 tideblade:['Kiếm Sóng Lam','weapon',1,'Liên kích ba nhịp · Kiếm cân bằng','gold',310,{atk:2,hp:12},'blade'],
 emberhammer:['Búa Lõi Lửa','weapon',2,'Nện vòng rộng · Đổi Ki lấy sức đánh','gold',430,{atk:6,ki:-5},'hammer'],
 cometstaff:['Trượng Sao Băng','weapon',3,'Bắn xa · Tăng Ki, giảm HP',null,0,{ki:20,atk:1,hp:-15},'staff'],
 reedplate:['Giáp Trúc Đan','armor',1,'Nhẹ, tăng HP và giảm đòn','gold',320,{def:.18,hp:18},'chain'],
 iceguard:['Giáp Tuyết Cốt','armor',2,'Nhiều HP, giảm đòn vừa','gem',48,{def:.15,hp:47},'chain'],
 duskcarapace:['Giáp Nhật Thực','armor',3,'Chống đòn mạnh và tăng Ki',null,0,{def:.21,hp:24,ki:8},'crown'],
 frostfox:['Cáo Sương','pet',1,'Bắn một mục tiêu · HP và Ki','gem',39,{ki:14,hp:8},'fox'],
 sunowl:['Cú Mặt Trời','pet',3,'Bắn nổ diện rộng · Ki cao, giảm HP',null,0,{ki:21,hp:-8},'owl'],
 jadefox:['Cáo Ngọc Bích','pet',2,'Bắn một mục tiêu · Thiên về HP',null,0,{ki:8,hp:22},'fox'],
 thunderseal:['Lôi Phù Ngọc','skill',2,'Gọi sét ngắt đòn lính · Tăng công và Ki','gem',39,{atk:2,ki:8},'storm'],
 wildfire:['Hỏa Ấn Vũ Khúc','skill',2,'Bùng nổ lửa · Tăng công, giảm Ki',null,0,{atk:4,ki:-5},'fire'],
 snowflower:['Tuyết Liên Ấn','skill',2,'Làm chậm diện rộng · Thêm HP và Ki',null,0,{ki:13,hp:10},'ice']
};
const {arts,techniques,aides,pets,armory,describeArt}=TamGioi;
Object.assign(slots,{skill:'Ấn',pants:'Quần',glove:'Găng',boot:'Giày',ring:'Nhẫn',aid:'Phụ trợ'});
const collections=[
 ['Lông Vũ',{atk:5},{ki:25,atk:6}],
 ['Mai Đá',{hp:42},{def:.07,hp:38}],
 ['Đom Đóm',{ki:30},{speed:.6,atk:6}],
 ['Đèn Giấy',{speed:.5},{atk:9,hp:24}]
];
const setHints=['Đánh nhanh 15%','Đỡ chuẩn phản 160%','Đòn ba đặt bẫy','Nổ Trăng thêm 100%'];
const setOf={},pic={};
function statText(obj){
 const label={hp:'HP',ki:'Ki',atk:'công',def:'% thủ',speed:'m/s'};
 return Object.entries(obj).map(([k,v])=>(v>0?'+':'')+(k==='def'?Math.round(v*100):v)+' '+label[k]).join(' · ');
}
const makePaths={
 pants:'M11 5H37L40 42H27L24 21L21 42H8Z',glove:'M14 41L5 23Q4 16 10 18L14 21V9Q17 4 20 9V6Q23 1 26 6V8Q31 4 32 10V13Q38 8 38 16L34 41Z',
 boot:'M14 4H36L31 25L41 32Q45 41 36 42H9L7 33L14 26Z',ring:'M16 14L9 7L24 2L39 7L32 14A16 16 0 1 1 16 14ZM24 20A9 9 0 1 0 24.01 20Z',
 spear:'M6 38L28 16L25 12L44 4L36 23L32 20L10 43Z',fan:'M24 42L2 17Q24 -8 46 17Z',
 bow:'M7 5Q45 3 43 41L38 34Q34 12 13 10ZM6 36L27 15L32 13L30 21L10 41Z',
 twin:'M3 3L11 6L39 37L36 42L6 12ZM45 3L42 13L13 42L8 37L37 5Z'
};
for(const [id,path] of Object.entries(makePaths))art[id]='<path fill="#ffcd73" fill-rule="evenodd" d="'+path+'"/><path stroke="#eefff3" stroke-width="3" d="M16 12L25 17"/>';
const trimNames=['Sỏi Biển','Chim Sẻ','Mưa Rào','Hạ Chí','Mây Đỏ','Ngọc Lam','Phù Sa','Thạch Anh','Hồ Điệp','Mặt Trời'];
for(const [index,k] of ['armor','pants','glove','boot','ring'].entries()){
 for(let i=0;i<10;i++){
  if(!index&&i>=4)continue;
  const id=k+i,tier=1+i%3;
  const mods=[{def:.15+i*.01,hp:12+7*i},{hp:22+4*i,ki:5+i%4*4},{atk:3+i%5,def:.01*(1+Math.floor(i/3))},{speed:.2+.1*(i%6),hp:6+2*i},{ki:12+i,atk:1+i%4}][index];
  const set=collections[i],suffix=set?' · 2 món '+statText(set[1])+' · 4 món '+statText(set[2])+' · '+setHints[i]:'';
  if(set)setOf[id]=i;
  pic[id]=k==='armor'?'armor':k;
  items[id]=[slots[k]+' '+(set?.[0]||trimNames[i]),k,tier,statText(mods)+suffix,'gold',115+35*i,mods,...(index===0?['armor']:[])];
 }
}
// Mỗi vũ khí mang đúng một chiêu mở màn. Sáu món gốc giữ mã, giá và nguồn nhận.
const families=[
 ['twin','Song đao','blade',2.85,.29,1],['hammer','Búa','hammer',3.3,.55,1.8],
 ['staff','Trượng','staff',7.6,.4,1.33],['spear','Thương','blade',4.6,.43,1.45],
 ['bow','Cung','staff',10,.49,1.64],['fan','Quạt','staff',6,.47,1.24]
];
const legacyArms=['blade','hammer','staff','tideblade','emberhammer','cometstaff'];
const titles=['Sương Mai','Bạch Hổ','Cá Chép','Hải Đăng','Trúc Xanh','Tàn Nguyệt','Thanh Vân','Hồng Liên','Dạ Vũ','Ngân Sa'];
techniques.forEach((a,i)=>{
 const id=legacyArms[i]||'arm'+i;
 const familyIndex=i<6?i%3:(i-3)%6;
 const [family,name,model,reach,pace,mul]=families[familyIndex];
 const j=Math.floor((i-3)/6),tier=i%3+1;
 const cd=+(pace+(i%5-2)*.015).toFixed(3);
 const style=armory[id]={family,reach:+(reach+(i%3)*.15).toFixed(2),cd:[cd,cd*1.05,cd*1.42],power:[mul,mul*1.12,mul*1.65],opening:a.key};
 if(!items[id]){
  const mod={atk:i%7+1,ki:5*(i%4)};
  items[id]=[name+' '+titles[j],'weapon',tier,'','gold',120+tier*55+j*10,mod,model];pic[id]=family==='staff'||family==='hammer'?model:family;
 }
 const rec=items[id];
 if(i>=6&&i<=11)rec[0]=['Thương Lá Tre','Cung Hạt Dẻ','Quạt Gió','Song Đao Lông Vũ','Búa Chuông','Trượng Đom Đóm'][i-6];
 rec[3]=a.name+' · '+style.reach+' m · '+cd+'s/đòn · '+Math.round(mul*100)+'%'+(family==='bow'?' · xuyên 2':family==='fan'?' · đẩy, gom':family==='spear'?' · đâm xa +40%':model==='blade'?' · dấu Trăng':model==='hammer'?' · phá giáp, vỡ Sương':' · đòn ba làm chậm vùng');
});
for(const [id,[name,image,cd,note]] of Object.entries(aides)){
 items[id]=[name,'aid',id==='ward'?0:1,note+' · '+cd+'s','gold',id==='ward'?0:100,{}];pic[id]=image;
}
for(const [id,name] of Object.entries({bat:'Dơi Chuông',turtle:'Rùa Bánh Ú',fish:'Cá Mây',ferret:'Chồn Lá',firefly:'Đom Đóm',crab:'Cua Gạch'})){
 const fly=['bat','fish','firefly'].includes(id);
 items[id]=[name,'pet',2,'','gold',120,{hp:10},fly?'owl':'fox'];pic[id]=fly?'owl':'fox';
}
items.lynx=['Linh Miêu','pet',1,'','gold',145,{ki:6},'fox'];
items.mole=['Chuột Chũi','pet',2,'','gold',150,{hp:15},'fox'];
for(const [id,note] of Object.entries(pets)){
 items[id][3]=note+' · '+statText(items[id][6]);
 if(!pic[id]&&!art[id]&&!['jadefox','sunowl','frostfox'].includes(id))pic[id]='fox';
}
for(const [id,o] of Object.entries(items))if(o[1]==='skill'){
 o[3]='Ấn bổ trợ · '+({storm:'+5 Ki',ice:'+12 HP',fire:'+1 công'}[o[7]||id])+(statText(o[6])?' · '+statText(o[6]):'');
}
const gearTone={
 tideblade:['#43f2da','#168aa9'],emberhammer:['#ffb650','#ad352a'],cometstaff:['#ffdb8b','#8554db'],
 reedplate:['#b2ee9a','#248563'],iceguard:['#c8f9ff','#527acc'],duskcarapace:['#f6acff','#6436a7'],
 frostfox:['#bffaff','#5aa9d5'],sunowl:['#ffe893','#cf6a32'],jadefox:['#c4fab4','#1f967e'],
 thunderseal:['#a9ffce','#146e98'],wildfire:['#ffe5a5','#df453f'],snowflower:['#dbf7ff','#6372d2']
};
const relicPaths={
 tideblade:['M6 44 43 7Q38 18 35 23L17 37 13 32 36 11Z','M7 35 15 32 20 39 16 43Z','M25 27Q32 25 35 18'],
 emberhammer:['M7 42 25 18 30 24 12 46Z','M12 13 23 3 43 18 38 32 24 29Z','M17 16 24 9 32 17 25 24Z M32 20 38 16 41 20 35 27Z'],
 cometstaff:['M8 45 13 44 37 12 31 9Z','M23 10Q29 2 43 4Q46 15 36 22Q29 22 23 10Z','M34 5 36 11 43 13 36 15 34 21 31 15 26 13 31 11Z'],
 reedplate:['M24 3 42 14 36 34 24 45 12 34 6 14Z','M24 9 34 18 30 35 24 40 18 35 14 18Z','M12 23 24 28 36 23 M24 12V39'],
 iceguard:['M8 15 24 4 40 15 40 32 24 44 8 32Z','M24 10 35 18 32 31 24 37 16 31 13 18Z','M18 19 30 28 M30 19 18 28 M24 14V34'],
 duskcarapace:['M5 16 11 38 24 45 37 38 43 16 35 21 30 7 24 17 18 7 13 21Z','M13 26 24 21 35 26 30 38 24 42 18 38Z','M18 31 24 25 30 31 24 36Z'],
 frostfox:['M8 4 16 13H32L40 4 43 30 24 44 5 30Z','M6 27 24 21 42 27 24 43Z','M12 27 19 30 M29 30 36 27 M21 35H27'],
 sunowl:['M7 17 17 6 24 11 31 6 41 17 42 36 24 44 6 36Z','M12 20 21 17 24 22 27 17 36 20 32 34H16Z','M16 24 20 26 M28 26 32 24 M22 28 24 32 26 28Z'],
 jadefox:['M6 5 17 14 24 10 31 14 42 5 42 29 36 37 24 44 12 37 6 29Z','M9 24 24 19 39 24 34 34 24 42 14 34Z','M14 26 20 30 M28 30 34 26 M21 35H27'],
 thunderseal:['M24 3 41 16 39 36 24 45 9 36 7 16Z','M24 9 35 19 33 33 24 39 15 33 13 19Z','M28 12 17 26H24L20 36 32 21H25Z'],
 wildfire:['M24 4 40 14 42 31 32 43H16L6 31 8 14Z','M21 41Q8 33 16 18L23 26Q29 19 27 10Q43 25 35 37Z','M19 36Q18 30 24 27 31 30 29 36L24 39Z'],
 snowflower:['M3 24 11 17 10 10 17 11 24 3 31 11 38 10 37 17 45 24 37 31 38 38 31 37 24 45 17 37 10 38 11 31Z','M24 11 37 24 24 37 11 24Z','M15 24H33 M24 15V33 M18 18 30 30 M30 18 18 30']
};
function gearIcon(id){
  const palette=gearTone[id],shapes=relicPaths[id];
  if(!palette||!shapes)return icon(pic[id]||id);
  const [light,base]=palette,[frame,inner,mark]=shapes;
  const cut=id==='tideblade'||id==='reedplate'||id==='iceguard'||id==='frostfox'||id==='sunowl'||id==='jadefox'||id==='snowflower';
  return '<svg data-relic="'+id+'" viewBox="0 0 48 48" aria-hidden="true"><path d="'+frame+'" fill="'+base+'" stroke="#13223b" stroke-width="2.8" stroke-linejoin="round"/><path d="'+inner+'" fill="'+light+'" stroke="#19243d" stroke-width="1.5" stroke-linejoin="round"/><path d="'+mark+'" fill="'+(cut?'none':'#faffdf')+'" stroke="'+(cut?'#253355':'#faffdf')+'" stroke-width="'+(cut?'1.7':'.9')+'" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function emblem(id){return pic[id]|| (art[id]||gearTone[id]?id:'up')}
function stats(s){
  const out={skin:s.skin,hp:240,atk:30,ki:100,def:0,speed:6,pet:null};
  const add=o=>{for(const [k,v] of Object.entries(o))out[k]+=v};
  add(roles[s.role][3]);
  for(const [k,id] of Object.entries(s.equip)){
    if(!Object.hasOwn(items,id)||items[id][1]!==k)continue;
    const record=items[id];
    add(record[6]);out[k]=record[7]||id;
    if(record[7])(out.gearIds||={})[k]=id;
    const n=Math.min(4,Math.max(0,(s.bag[id]|0)-1));
    if(k==='weapon')out.atk+=2*n;
    if(k==='armor')out.hp+=15*n;
    if(k==='skill')out.ki+=5*n;
    if(['pants','boot','ring','glove','aid'].includes(k))out.hp+=n*8;
    if(k==='pet')out.hp+=10*n;
  }
  const count=[0,0,0,0];
  for(const id of Object.values(s.equip))if(id in setOf)count[setOf[id]]++;
  count.forEach((n,i)=>{if(n>=2)add(collections[i][1]);if(n>=4)add(collections[i][2])});
  if(out.skill==='storm')out.ki+=5;
  if(out.skill==='fire')out.atk++;
  if(out.skill==='ice')out.hp+=12;
  out.set4=count.findIndex(n=>n>=4);
  out.style=armory[s.equip.weapon]||armory.blade;
  out.opening=out.skill=out.style.opening;
  out.petId=s.equip.pet||null;out.aid=s.equip.aid||'ward';
  out.speed=Math.round(out.speed*100)/100;out.def=Math.min(.62,out.def);
  return out;
}
// Xem thử đúng công thức vào trận, không đổi ví, túi hay trang bị đang dùng.
function compareGear(state,id){
  const slot=items[id][1], worn=state.equip[slot], owned=!!state.bag[id];
  const before=stats(state);
  const after=stats({...state,bag:owned?state.bag:{...state.bag,[id]:1},equip:{...state.equip,[slot]:id}});
  const delta={
    HP:after.hp-before.hp,
    Ki:after.ki-before.ki,
    Công:after.atk-before.atk,
    'm/s':Math.round((after.speed-before.speed)*100)/100,
    'Giảm đòn':Math.round((after.def-before.def)*100)
  };
  return {before,after,worn,owned,delta};
}
// Profile selection and experiment data live outside the original save.
const mainKey='muop25d-v2', trialKey=mainKey+'-test', profileKey=mainKey+'-profile';
let trial=false;
try{trial=localStorage.getItem(profileKey)==='test'&&!!localStorage.getItem(trialKey)}catch{}
const storageKey=trial?trialKey:mainKey,energyMax=trial?999:20;
function stockTrial(p){
  for(const [key,n] of [['gold',999999],['gem',99999],['ruby',99999],['chest',100]])p[key]=Math.max(p[key]||0,n);
  for(const k of ['dawn','eclipse'])p.chestStock[k]=Math.max(p.chestStock[k],100);
  for(const k of ['tea','shard'])p.supplies[k]=Math.max(p.supplies[k],250);
  p.energy=999;p.energyAt=Date.now();
}
function switchPouch(){
  if(!writable)return false;
  try{
    if(!trial&&!localStorage.getItem(trialKey)){
      const test=JSON.parse(JSON.stringify({...s,run:null}));
      stockTrial(test);
      localStorage.setItem(trialKey,JSON.stringify(test));
    }
    localStorage.setItem(profileKey,trial?'main':'test');
    return true;
  }catch{return false}
}
let s={skin:'dawn',energy:20,energyAt:Date.now(),gold:380,gem:58,ruby:10,chest:1,chestStock:{dawn:0,eclipse:0},supplies:{shard:0,tea:0},wins:[0,0,0,0],role:0,map:0,fps:60,music:true,run:null,
  bag:{blade:1,armor:1,storm:1,ward:1,fox:1},equip:{weapon:'blade',armor:'armor',skill:'storm',aid:'ward',pet:'fox'}};
let writable=true;
try{
  const old=JSON.parse(localStorage.getItem(storageKey));
  if(old?.bag&&old.equip&&Array.isArray(old.wins)&&[3,4].includes(old.wins.length)){
    Object.assign(s,old);
    if(s.wins.length===3)s.wins.push(0);
    const stock=s.chestStock;
    s.chestStock={dawn:chestNumber(stock?.dawn),eclipse:chestNumber(stock?.eclipse)};
    s.chest=chestNumber(s.chest);
    const stock2=s.supplies;
    s.supplies={shard:chestNumber(stock2?.shard),tea:chestNumber(stock2?.tea)};
    if(s.skin==='festival'&&!s.wins[3])s.skin='dawn';
  }
}catch{writable=false}
function save(){
  if(!writable)return;
  try{localStorage.setItem(storageKey,JSON.stringify(s))}
  catch{writable=false}
}
function grant(id){
  if(s.bag[id]){s.gold+=160;return 'Trùng vật phẩm · Nhận 160 vàng'}
  s.bag[id]=1;
  return 'Đã thêm vào túi trang bị';
}
function chestNumber(value){return Number.isSafeInteger(value)&&value>=0?value:0}
const chestKinds={
 star:{name:'Rương Tinh Tú',tone:['#6bcfff','#3e65cb'],earn:'Qua đợt 5, thắng trùm; hoặc đổi 25 kim cương.',odds:'64% Hiếm · 30% Sử thi · 6% Huyền thoại'},
 dawn:{name:'Rương Bình Minh',tone:['#ffda73','#bd5926'],earn:'Thắng trùm ở ải 01 hoặc 02.',odds:'55% đồ · 25% 90 vàng · 10% 3 ruby · 10% bùa',
       choices:[[55,['tideblade','emberhammer','reedplate','iceguard','frostfox','thunderseal']],[25,'gold',90],[10,'ruby',3],[10,'tea',1]]},
 eclipse:{name:'Rương Nguyệt Thực',tone:['#e4abff','#6844bd'],earn:'Thắng trùm ở ải 03 hoặc 04.',odds:'65% đồ · 15% 6 ruby · 10% 7 kim cương · 10% đá rèn',
       choices:[[65,['cometstaff','duskcarapace','sunowl','jadefox','wildfire','snowflower']],[15,'ruby',6],[10,'gem',7],[10,'shard',1]]}
};
function chestCount(key){return key==='star'?s.chest:s.chestStock[key]||0}
function chestTotal(){return s.chest+chestCount('dawn')+chestCount('eclipse')}
function bossChest(map){return map===0||map===1?'dawn':'eclipse'}
function grantBossChest(map){const id=bossChest(map);s.chestStock[id]++;return id}
function gearChest(id){return chestKinds.dawn.choices[0][1].includes(id)?'dawn':chestKinds.eclipse.choices[0][1].includes(id)?'eclipse':null}
function chestIcon(key){
 const [light,dark]=(chestKinds[key]||chestKinds.star).tone;
 const core=key==='dawn'?'M24 12 27 18 34 20 27 23 24 30 21 23 14 20 21 18Z':
   key==='eclipse'?'M32 14Q19 10 17 20Q16 30 32 28Q29 32 22 32Q12 30 13 21Q14 11 24 11Z':
   'M24 13 30 20 24 27 18 20Z';
 return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 18Q6 7 17 6H32Q41 6 43 18L43 38 36 43H12L5 38Z" fill="'+dark+'" stroke="#18233e" stroke-width="3"/><path d="M7 23H41V30H7Z M11 9H16V39H11Z M32 9H37V39H32Z" fill="'+light+'" opacity=".8"/><path d="M16 16 24 10 32 16V31L24 37 16 31Z" fill="#251d3a" stroke="'+light+'" stroke-width="1.4"/><path d="'+core+'" fill="'+light+'"/></svg>';
}
function treasure(key='star',rng=Math.random){
  if(!Object.hasOwn(chestKinds,key))return null;
  if(key==='star'){
    if(s.chest>0)s.chest--;
    else if(s.gem>=25)s.gem-=25;
    else return null;
  }else{
    if(!chestCount(key))return null;
    s.chestStock[key]--;
  }
  let pool,resource,amount;
  if(key==='star'){
    const r=rng(),tier=r<.06?3:r<.36?2:1;
    pool=Object.keys(items).filter(id=>items[id][2]===tier&&(!items[id][7]||items[id][4]!==null)&&items[id][1]!=='aid');
  }else{
    let draw=rng()*100;
    for(const [weight,prize,n] of chestKinds[key].choices){
      if(draw<weight){if(Array.isArray(prize))pool=prize;else{resource=prize;amount=n}break}
      draw-=weight;
    }
  }
  const result={chest:key};
  if(pool){
    result.id=pool[Math.floor(rng()*pool.length)];
    if(s.bag[result.id])result.duplicate=true;
    result.msg=grant(result.id);
  }else if(resource){
    if(Object.hasOwn(supplyKinds,resource))s.supplies[resource]+=amount;
    else s[resource]+=amount;
    Object.assign(result,{resource,amount});
  }
  const old=s.energy;recover(1);result.energy=s.energy-old;
  save();return result;
}

const supplyKinds={
 shard:{name:'Tinh Thạch Rèn',icon:'up',desc:'Tăng 1 bậc cho món đang có, đến tối đa +4. Không mất vàng.'},
 tea:{name:'Bùa Hồi Lực',icon:'energy',desc:'Hồi 2 thể lực ngay ở sảnh. Chỉ dùng khi còn chỗ đủ cả 2 điểm.'}
};
function forgeWithShard(id){
 if(!s.supplies.shard||!Object.hasOwn(items,id)||!s.bag[id]||s.bag[id]>=5)return false;
 s.supplies.shard--;s.bag[id]++;save();return true;
}
function useEnergyCharm(){
 if(!s.supplies.tea||recover()>energyMax-2)return false;
 s.supplies.tea--;recover(2);save();return true;
}

// Đồng hồ hồ sơ. Mốc lẻ được bảo toàn khi ngoại tuyến.
const fee=[3,4,5,5],periodMs=300000;
function recover(gift=0){
  const now=Date.now();
  if(!Number.isFinite(s.energyAt)||s.energyAt>now)s.energyAt=now;
  const count=Math.floor((now-s.energyAt)/periodMs);
  if(count>0)s.energyAt+=count*periodMs;
  s.energy=Math.min(energyMax,s.energy+count+gift);
  if(s.energy===energyMax)s.energyAt=now;
  return s.energy;
}
function spend(i){
  if(recover()<fee[i])return false;
  s.energy-=fee[i];return true;
}
