'use strict';
const slots={weapon:'Vũ khí',armor:'Áo giáp',pet:'Thú cưng',skill:'Kỹ năng'};
const ranks=['Thường','Hiếm','Sử thi','Huyền thoại','Thần thoại'];
const roles=[
  ['Kiếm khách','blade','Cân bằng công và thủ',{}],
  ['Hộ pháp','guard','+75 HP, +8% giảm sát thương, −4 công',{hp:75,def:.08,atk:-4}],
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
const {arts,techniques,petSkills,pets,armory,describeArt}=TamGioi;
Object.assign(slots,{skill:'Ấn',pants:'Quần',glove:'Găng',boot:'Giày',ring:'Nhẫn'});
const collections=[
 ['Lông Vũ',{atk:5},{ki:25,atk:6}],
 ['Mai Đá',{hp:42},{def:.07,hp:38}],
 ['Đom Đóm',{ki:30},{speed:.6,atk:6}],
 ['Đèn Giấy',{speed:.5},{atk:9,hp:24}]
];
const setHints=['Đánh nhanh 15%','Lướt né trúng nhịp phản 160%','Đòn ba đặt bẫy','Nổ Trăng thêm 100%'];
const setOf={},pic={};
function displayN(v){return String(Math.round(v*100)/100).replace('.',',')}
function statText(obj){
 const label={hp:'HP',ki:'Ki',atk:'công',def:'thủ',crit:'chí mạng',speed:'m/s',lifeSteal:'hút máu',kiSteal:'hút Ki',critDamage:'ST chí mạng',blast:'ST nổ',armorPoints:'giáp',penetration:'xuyên giáp'};
 return Object.entries(obj).map(([k,v])=>(v>0?'+':'')+displayN(k==='def'?v*100:v)+(['crit','def','lifeSteal','kiSteal','critDamage','blast'].includes(k)?'%':'')+' '+label[k]).join(' · ');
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
const classicWeaponOrder=[];
techniques.forEach((a,i)=>{
 const id=legacyArms[i]||'arm'+i;
 classicWeaponOrder.push(id);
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
for(const [id,name] of Object.entries({bat:'Dơi Chuông',turtle:'Rùa Bánh Ú',fish:'Cá Mây',ferret:'Chồn Lá',firefly:'Đom Đóm',crab:'Cua Gạch'})){
 const fly=['bat','fish','firefly'].includes(id);
 items[id]=[name,'pet',2,'','gold',120,{hp:10},fly?'owl':'fox'];pic[id]=fly?'owl':'fox';
}
items.lynx=['Linh Miêu','pet',1,'','gold',145,{ki:6},'fox'];
items.mole=['Chuột Chũi','pet',2,'','gold',150,{hp:15},'fox'];
for(const [id,note] of Object.entries(pets)){
 if(id.startsWith("fair"))continue;
 items[id][3]=note+' · '+statText(items[id][6]);
 if(!pic[id]&&!art[id]&&!['jadefox','sunowl','frostfox'].includes(id))pic[id]='fox';
}
for(const [id,o] of Object.entries(items))if(o[1]==='skill'){
 o[3]='Ấn · '+({storm:'+5 Ki',ice:'+12 HP',fire:'+1 công'}[o[7]||id])+(statText(o[6])?' · '+statText(o[6]):'');
}
const gearTone={
 tideblade:['#43f2da','#168aa9'],emberhammer:['#ffb650','#ad352a'],cometstaff:['#ffdb8b','#8554db'],
 reedplate:['#b2ee9a','#248563'],iceguard:['#c8f9ff','#527acc'],duskcarapace:['#f6acff','#6436a7'],
 frostfox:['#bffaff','#5aa9d5'],sunowl:['#ffe893','#cf6a32'],jadefox:['#c4fab4','#1f967e'],
 thunderseal:['#a9ffce','#146e98'],wildfire:['#ffe5a5','#df453f'],snowflower:['#dbf7ff','#6372d2']
};
// Màu men và khảm trên mẫu xoay, trong sảnh và trên đảo. Không ghi bảng màu vào save.
const clothTones=[
 ['#e7f2ff','#354da9'],['#ffbb54','#504155'],['#deff47','#09625f'],['#ffcd3a','#ca2038'],
 ['#ffb83d','#b51931'],['#71f8bc','#00716f'],['#ffac39','#904127'],['#dfa2ff','#6e2399'],
 ['#ff93cf','#5c3c9e'],['#fff682','#e87716']
];
for(const slot of ['armor','pants','glove','boot','ring']){
  for(let i=0;i<clothTones.length;i++)if(items[slot+i])gearTone[slot+i]=clothTones[i];
}
// Bảng màu theo họa tiết của từng hàng vũ khí. Màu thứ ba dùng cho chuôi.
const classicPatterns=[
 ['#fff0b7','#5b4a50','#c02130'],['#ffb138','#ef5729','#205299'],
 ['#fff1b8','#e7432b','#163e84'],['#caff45','#499424','#215d20'],
 ['#e0b2ff','#7437b3','#402358'],['#e9ffff','#3385f0','#1647af'],['#ff9bbe','#d61b65','#921533']
];
Object.assign(gearTone,{
 blade:['#89fff2','#099faf','#af1834'],hammer:['#ffef76','#ed801c','#a22331'],
 staff:['#f3b0ff','#9b40d6','#672388'],tideblade:['#70feee','#1882d1','#1150ab'],
 emberhammer:['#ff851b','#522c40','#b42613'],cometstaff:['#93eaff','#264adc','#e5edff'],
 arm6:['#edff8d','#4c9a39','#cd3041'],arm7:['#c4e55b','#944725','#714123'],
 arm8:['#fff5dc','#47beb9','#118487'],arm9:['#e6ffff','#3f91ed','#1e409b'],
 arm10:['#ffd359','#bf5213','#cb1727'],arm11:['#d6ff46','#45aa46','#25661f'],
 armor:['#ffbe4b','#047d82'],chain:['#ffb274','#c92454'],crown:['#ffbc42','#177e55'],
 reedplate:['#ffff95','#53751c'],iceguard:['#b7faff','#3872df'],duskcarapace:['#ffad27','#46245e'],
 fox:['#fff0b3','#f37c21'],owl:['#53e6ff','#7d43b8'],frostfox:['#dfffff','#92bafb'],
 jadefox:['#b2ffc7','#158968'],sunowl:['#ffed61','#f18b18'],lynx:['#ffe29f','#de8933'],
 bat:['#fa81b9','#503087'],fish:['#eee8ff','#3d9aef'],firefly:['#ffff52','#536a1e'],
 turtle:['#cce861','#338031'],ferret:['#fff2ca','#ae6331'],crab:['#ffaf1a','#d0281a'],mole:['#ffcc77','#623c42']
});
for(let i=12;i<50;i++)gearTone['arm'+i]=classicPatterns[Math.floor((i-9)/6)];

const fairArms=[
  ["fairDisc","Phi Luân Trăng Non","Phi luân","disc","blade","storm",6.6,430,102,{"crit":6},"Lượt đi gắn dấu Trăng 4 giây. Lượt về gây 65% sát thương. Dùng Ấn Lôi để kích nổ dấu.","#18bbad"],
  ["fairBuckler","Khiên Lò Rèn","Khiên","buckler","hammer","crush",3.3,580,176,{"atk":4},"Đòn ba đẩy lính và phá giáp 3 giây. Địa Chấn tiêu dấu phá giáp để đánh gấp đôi.","#74374a"],
  ["fairWhip","Xích Chớp Tía","Roi xích","whip","blade","fork",5.1,480,147,{"crit":5,"atk":2},"Đòn ba kéo lính về gần. Sét nảy từ địch đầu sang một địch khác trong 3 m, gây 55% sát thương.","#904cd8"],
  ["fairLamp","Đèn Mật Ong","Đèn phép","lamp","staff","bloom",8,560,107,{"ki":16},"Hai đốm lửa bám địch. Nếu cùng trúng một địch, đốm sau chỉ gây 60% sát thương. Đòn ba hồi 6 HP.","#ffb22a"],
  ["fairSaber","Kiếm Trúc Xanh","Kiếm","saber","blade","moon",3.1,310,108,{"atk":3},"Chém chéo hai nhịp rồi đâm thẳng. Đòn ba xuyên hàng và gắn dấu Trăng 4 giây.","#22aa82"],
  ["fairDuals","Song Đao Hỏa Vũ","Song đao","duals","blade","twin",2.7,270,84,{"crit":7},"Hai tay đánh luân phiên. Trúng cùng mục tiêu 4 lần liên tiếp gây thêm 90% công.","#e34b29"],
  ["fairMaul","Búa Nắng Hạ","Búa","maul","hammer","fracture",3.6,620,184,{"hp":26},"Đòn ba nện đất tạo sóng tròn bán kính 3 m, ngắt thế lấy đà của lính.","#a47638"],
  ["fairSpear","Thương Lá Ngọc","Thương","spear","blade","lance",5.2,450,139,{"atk":3,"ki":6},"Đâm xuyên một hàng. Nếu địch cách Mướp từ 4 m, đầu thương gây thêm 40% sát thương.","#45b071"],
  ["fairBow","Cung Anh Đào","Cung","bow","staff","rail",10,510,152,{"crit":6},"Mũi tên xuyên hai mục tiêu. Sau khi né, phát kế tiếp tách thành ba mũi hình quạt.","#e65f7a"],
  ["fairCrossbow","Nỏ Bánh Răng","Nỏ","crossbow","staff","ambush",8.8,390,115,{"atk":4},"Cứ ba phát lại phóng một tên móc, ghim lính đầu tiên tại chỗ trong 1 giây.","#5079a5"],
  ["fairCrystal","Trượng Thạch Anh","Trượng","crystal","staff","shard",7.6,440,129,{"ki":18},"Đòn ba tạo vùng lạnh 2 giây và gắn Sương. Vỡ Tuyết kích nổ dấu trên mục tiêu.","#9345d3"],
  ["fairFan","Quạt Đuôi Công","Quạt","fan","blade","fan",5.8,460,122,{"ki":12,"def":0.02},"Mở quạt đẩy lính ra xa. Khép quạt ở đòn ba để gom chúng vào giữa luồng gió.","#21b4bb"],
  ["fairScythe","Liềm Tím Hoàng Hôn","Liềm","scythe","hammer","crescent",4.1,540,160,{"atk":4},"Lưỡi liềm quét nửa vòng. Hạ lính bằng đòn thường hồi 5 HP, tối đa một lần mỗi 2 giây.","#8c59dd"],
  ["fairClaw","Vuốt Hổ Lửa","Quyền trảo","claw","blade","roar",2.35,250,79,{"crit":8},"Mỗi đòn trúng tích một vuốt. Đủ 5 vuốt, đòn kế tiếp xé giáp trong 3 giây.","#d14220"],
  ["fairBook","Sách Sao Đêm","Sách phép","book","staff","orbit",7,520,128,{"ki":20},"Mỗi 3 đòn trúng tạo một sao hộ thân trong 4 giây. Sao vỡ khi chạm địch và gây 95% công.","#2854b9"],
  ["fairUmbrella","Ô Đào Đỏ","Ô giấy","umbrella","hammer","mirror",3.7,470,125,{"def":0.04},"Xoay ô đánh quanh thân. Lướt xuyên đạn để hất ngược một viên đạn về phía địch. Hồi sau 3 giây.","#ee4845"],
  ["fairLute","Đàn Trăng Rằm","Đàn nguyệt","lute","staff","echo",6.2,490,113,{"ki":14,"hp":10},"Nốt thứ ba vang lại sau 0,6 giây tại nơi trúng, gây 75% công trong vòng 2,5 m.","#ed8045"],
  ["fairBamboo","Pháo Hội Xuân","Pháo trúc","bamboo","staff","mine",8.4,730,196,{"atk":5},"Đạn nổ trong vòng 2 m. Địch ngoài tâm vụ nổ nhận 55% sát thương, không trúng hai lần.","#56a860"],
  ["fairAxe","Rìu Song Nguyệt","Rìu","axe","hammer","execute",3.85,600,168,{"hp":18,"atk":2},"Đòn ba xoay đủ vòng. Lưỡi rìu gây thêm 35% sát thương lên địch dưới 35% HP.","#91a5bd"],
  ["fairBrush","Bút Mực Tím","Bút lông","brush","staff","snare",6.8,480,120,{"ki":16},"Đòn ba vẽ vệt mực 3 giây. Lính bước qua bị giữ chân 1 giây, mỗi con chỉ một lần.","#9a5abf"]
];
const fairSets=[
  ["Hổ Rừng","Chí mạng",{"crit":6},{"atk":3},"Chí mạng hồi 5 Ki, tối đa một lần mỗi giây.",[{"def":0.13},{"hp":28},{"crit":5},{"hp":14},{"crit":6},{"hp":17},{"atk":2},{"def":0.03},{"ki":8},{"crit":4}]],
  ["Mây Thêu","Phép thuật",{"ki":14},{"atk":3},"Dùng chiêu chính rút 1,5 giây chờ chiêu pet. Nếu không chờ, hồi 6 Ki. Mỗi 4 giây.",[{"def":0.12},{"hp":23},{"atk":2},{"ki":9},{"ki":12},{"ki":10},{"crit":4},{"def":0.03},{"hp":17},{"ki":10}]],
  ["Vảy Rồng","Chống chịu",{"hp":30},{"def":0.05},"Mất HP nhận khiên 24 trong 4 giây. Hồi sau 10 giây.",[{"def":0.17},{"hp":35},{"def":0.03},{"hp":20},{"hp":22},{"def":0.04},{"ki":11},{"def":0.04},{"hp":24},{"atk":2}]],
  ["Hải Yến","Đánh sau lướt",{"atk":3},{"crit":6},"Trong 2 giây sau lướt, đòn thường đầu trúng địch mạnh hơn 55%.",[{"def":0.12},{"hp":24},{"atk":3},{"ki":10},{"crit":4},{"hp":16},{"atk":2},{"crit":3},{"def":0.03},{"ki":9}]]
];
const fairSlots=['armor','pants','glove','boot','ring','helm','neck','cape','belt','charm'];
Object.assign(slots,{helm:'Mũ',neck:'Dây chuyền',cape:'Áo choàng',belt:'Thắt lưng',charm:'Bùa'});
const fairArt=Object.create(null);
const fairMoney=['gold','gem','ruby'],fairPalette=[['#ffbc29','#ab391f'],['#f5d6ff','#8a49bf'],['#ffd560','#137653'],['#cef5ff','#2d70b4']];
for(const [i,[id,name,label,family,base,opening,reach,ms,ratio,m,trait,tint]] of fairArms.entries()){
  const t=ms/1000,p=ratio/100,tier=[1,1,2,1,1,2,2,1,2,3,2,1,3,2,3,2,2,3,2,1][i];
  armory[id]={id,fair:true,family,label,reach,opening,trait,cd:[t,t*1.05,t*1.35],power:[p,p*1.12,p*1.56]};
  const info=arts[opening].name+' · '+statText(m)+' · '+displayN(reach)+' m · '+ms+' ms · '+ratio+'% công. '+trait;
  items[id]=[name,'weapon',tier,info,fairMoney[tier-1],[285,38,16][tier-1],m,base];
  gearTone[id]=['#ffe287',tint];fairArt[id]=i;
}
for(const [i,[name,role,pair,full,note,parts]] of fairSets.entries()){
 const index=collections.length;collections.push([name,pair,full]);setHints.push(note);
 for(const [j,k] of fairSlots.entries()){
  const id='fairSet'+i+'x'+j,m=parts[j],tier=[2,1,2,1,3,1,2,2,1,3][j];
  items[id]=[slots[k]+' '+name,k,tier,statText(m)+' · '+role+' · Thưởng ở 2 và 4 món',j===4||j===9?'ruby':j===3||j===6?'gem':'gold',[325,195,235,24,12,215,28,310,185,10][j],m,k==='armor'?'chain':k];
  gearTone[id]=fairPalette[i];setOf[id]=index;fairArt[id]=20+10*i+j;
 }
}
for(const [i,[id,name,job,m,cd,note,base,tint]] of TamGioi.fairPets.entries()){
  const tier=[1,2,1,2,3,1,1,3,3,1,2,1,2,2,3,1,3,2,1,3][i];
  items[id]=[name,'pet',tier,job+' · '+statText(m)+' · '+(id==='fairPhoenix'?'Một lần mỗi trận':'Hồi '+cd+' giây')+'. '+note,fairMoney[tier-1],[245,32,15][tier-1],m,base];
  gearTone[id]=['#ffe795',tint];fairArt[id]=60+i;
}
// Additional combat attributes use the same item IDs in the bag, preview and battle.
const weaponPerks={
  sword:{crit:5,critDamage:10},twin:{lifeSteal:4,crit:4},hammer:{blast:35,penetration:4},
  staff:{kiSteal:5,blast:15},spear:{penetration:12},bow:{crit:7,critDamage:12},fan:{kiSteal:5,crit:3},
  disc:{critDamage:22},buckler:{armorPoints:14},whip:{lifeSteal:5},lamp:{kiSteal:6},
  saber:{crit:7,penetration:7},duals:{lifeSteal:5,critDamage:10},maul:{blast:55},crossbow:{penetration:11,crit:4},
  crystal:{kiSteal:4,penetration:6},scythe:{lifeSteal:6},claw:{lifeSteal:4,penetration:7},book:{kiSteal:6},
  umbrella:{armorPoints:9,lifeSteal:3},lute:{kiSteal:5,critDamage:15},bamboo:{blast:65},axe:{penetration:9,blast:30},brush:{kiSteal:4,crit:6}
};
const outfitPerks={armor:'armorPoints',pants:'armorPoints',glove:'penetration',boot:'kiSteal',ring:'critDamage',helm:'critDamage',neck:'lifeSteal',cape:'kiSteal',belt:'armorPoints',charm:'blast'};
function weaponForm(id,style=armory[id]){
  return id==='blade'||id==='tideblade'?'sword':style?.family||'sword';
}
TamGioi.catalog=items;
TamGioi.weaponForm=weaponForm;
for(const [id,row] of Object.entries(items)){
  const slot=row[1],rank=row[2],attr=outfitPerks[slot];
  let more;
  if(slot==='weapon')more=weaponPerks[weaponForm(id)];
  else if(attr){
    const amount={armorPoints:(slot==='armor'?6:3)+rank*2,penetration:3+rank*2,kiSteal:1+Math.floor(rank/2),lifeSteal:2+rank,critDamage:7+rank*4,blast:20+rank*10};
    more={[attr]:amount[attr]};
  }else if(slot==='skill')more=({fire:{blast:25},storm:{penetration:4},ice:{armorPoints:5}})[row[7]||id];
  else if(slot==='pet'&&['fairPinkbat','fairBee','fairPotcrab','crab','turtle','fairPanda'].includes(id))
    more=id==='fairPinkbat'?{lifeSteal:2}:id==='fairBee'?{kiSteal:2}:id==='crab'||id==='fairPotcrab'?{penetration:4}:{armorPoints:5};
  if(!more)continue;
  row[6]={...row[6]};
  for(const [k,v] of Object.entries(more))row[6][k]=(row[6][k]||0)+v;
  row[3]+=' · '+statText(more);
}
// Similar silhouettes keep stable IDs but receive distinct stats and a real, readable proc.
const weaponStatVariants=[
  {atk:1,crit:1},{atk:2,ki:5},{atk:1,hp:16},{atk:3,penetration:2},
  {atk:2,speed:.12},{atk:1,lifeSteal:1,ki:4},{atk:3,crit:2,ki:-4},{atk:2,def:.012,hp:8},
  {atk:4,crit:3,hp:-8}
];
const weaponProcTypes=[
  {proc:'ki',name:'Mạch Linh Khí',every:3,cooldown:150,amount:4,description:'Mỗi 3 đòn thường trúng hồi 4 Ki.'},
  {proc:'ward',name:'Vành Hộ Thân',every:4,cooldown:210,amount:12,duration:2.6,description:'Mỗi 4 đòn thường trúng tạo 12 khiên trong 2,6 giây.'},
  {proc:'heal',name:'Giọt Linh Tuyền',every:5,cooldown:240,amount:.025,description:'Mỗi 5 đòn thường trúng hồi 2,5% HP tối đa.'},
  {proc:'fracture',name:'Vết Nứt Giáp',every:4,cooldown:210,amount:2.4,description:'Mỗi 4 đòn thường trúng làm mục tiêu nứt giáp 2,4 giây.'},
  {proc:'burst',name:'Tàn Lửa Nổ',every:5,cooldown:240,amount:.22,radius:1.45,description:'Mỗi 5 đòn thường trúng gây nổ lan 22% công trong 1,45 m.'},
  {proc:'tempo',name:'Nhịp Khai Chiêu',every:4,cooldown:210,amount:.42,description:'Mỗi 4 đòn thường trúng rút 0,42 giây hồi chiêu các ấn.'},
  {proc:'pet',name:'Dây Kết Đồng Hành',every:4,cooldown:210,amount:.55,description:'Mỗi 4 đòn thường trúng rút 0,55 giây hồi chiêu pet; nếu không có pet, hồi 3 Ki.'},
  {proc:'echo',name:'Âm Vang Lưỡi Võ',every:4,cooldown:210,amount:.18,description:'Mỗi 4 đòn thường trúng dội thêm 18% công lên mục tiêu.'},
  {proc:'slow',name:'Sương Hãm Mạch',every:3,cooldown:180,amount:1.1,description:'Mỗi 3 đòn thường trúng làm chậm lính 1,1 giây; trùm chậm 0,45 giây.'}
];
const weaponTraits=Object.create(null),weaponFamilyCounts=Object.create(null);
// These three newer designs share the spear, bow, and fan silhouettes with
// older weapons, so give each its own stat signature and real hit passive too.
const weaponIdentityOrder=[...classicWeaponOrder,'fairSpear','fairBow','fairFan'];
for(const id of weaponIdentityOrder){
  const form=weaponForm(id),index=weaponFamilyCounts[form]||0;
  weaponFamilyCounts[form]=index+1;
  const stat=weaponStatVariants[index%weaponStatVariants.length],trait=weaponProcTypes[index%weaponProcTypes.length],row=items[id];
  row[6]={...row[6]};
  for(const [key,value] of Object.entries(stat))row[6][key]=(row[6][key]||0)+value;
  row[3]+=' · '+statText(stat)+' · Nội tại '+trait.name+': '+trait.description;
  weaponTraits[id]={id,form,variant:index,stats:{...stat},...trait};
}
TamGioi.weaponTraits=weaponTraits;
// Slot 1 follows the equipped weapon. Slots 2 and 3 are fixed before the run.
function equippedArts(profile,first){
  const list=[first],saved=Array.isArray(profile.mainArts)?profile.mainArts:[];
  const seal=profile.equip?.skill,magic=items[seal]?.[7]||seal;
  for(const id of [...saved,magic,'moon','mirror','storm']){
    if(typeof id==='string'&&Object.hasOwn(arts,id)&&!list.includes(id))list.push(id);
    if(list.length===3)break;
  }
  return list;
}
function petLabel(id){
  const move=petSkills[id];
  return move?'Chủ động · '+move[0]+' · '+move[1]+' giây':'Bị động';
}
for(const id of Object.keys(pets)){
  const entry=items[id];
  if(id in petSkills&&id in fairArt)entry[3]=entry[3].replace(/ · Hồi \d+ giây\./,'.');
  entry[3]=petLabel(id)+' · '+entry[3];
}
function setCounts(equip){
 const counts=collections.map(()=>0);
 for(const [slot,id] of Object.entries(equip||{}))if(Object.hasOwn(setOf,id)&&items[id][1]===slot)counts[setOf[id]]++;
 return counts;
}
// Hai bảng hình dùng chung mã trang bị. Thứ tự từng hàng cố định, độc lập với thứ tự Tiệm.
// fairArt đồng thời xác định bộ lọc Mới, nên các món trong bản cũ có bảng riêng.
const classicArt=Object.create(null);
[
 'blade hammer staff tideblade emberhammer cometstaff arm6 arm7 arm8 arm9 arm10 arm11',
 'arm12 arm13 arm14 arm45 arm46 arm47 arm48 arm49 arm15 arm16 arm17 arm18',
 'arm19 arm20 arm21 arm22 arm23 arm24 arm25 arm26 arm27 arm28 arm29 arm30',
 'arm31 arm32 arm33 arm34 arm35 arm36 arm37 arm38 arm39 arm40 arm41 arm42',
 'arm43 arm44 armor chain crown reedplate iceguard armor0 pants0 glove0 boot0 ring0',
 'armor1 pants1 glove1 boot1 ring1 armor2 pants2 glove2 boot2 ring2 armor3 pants3',
 'glove3 boot3 ring3 duskcarapace pants4 glove4 boot4 ring4 pants5 glove5 boot5 ring5',
 'pants6 glove6 boot6 ring6 pants7 glove7 boot7 ring7 pants8 glove8 boot8 ring8',
 'pants9 glove9 boot9 ring9 fox owl frostfox sunowl jadefox bat turtle fish',
 'ferret firefly crab lynx mole chest-star chest-dawn chest-eclipse storm fire ice thunderseal',
 'wildfire snowflower tonic cleanse torch speedAid ward teaKi pull scent rust drum',
 'gold gem ruby supply-shard supply-tea energy'
].join(' ').split(' ').forEach((id,i)=>classicArt[id]=i);
function gearIcon(id){
  const isFair=id in fairArt, i=isFair?fairArt[id]:classicArt[id];
  if(i==null)return icon(pic[id]||id);
  const cols=isFair?10:12, src=isFair?'linh-khi.webp':'co-vat.webp';
  // Cùng hệ tọa độ 48×48 để huy hiệu cấp chiêu nằm đúng góc mọi thẻ.
  return '<svg class="fairIcon" data-relic="'+id+'" viewBox="0 0 48 48" aria-hidden="true" style="overflow:hidden"><image href="'+src+'" x="'+(-48*(i%cols))+'" y="'+(-48*Math.floor(i/cols))+'" width="'+(cols*48)+'" height="'+(isFair?384:576)+'"/>'+(relicInlay[id]||'')+'</svg>';
}
function emblem(id){return id in classicArt||id in fairArt||art[id]?id:pic[id]||'up'}
// Các trận trước bản 2.7 chỉ có gearIds cho biến thể, còn petId có thể là loài gốc.
function equippedVisual(p,slot){
  return p.kitIds?.[slot]||p.gearIds?.[slot]||(slot==='pet'&&p.petId)||p[slot];
}
// The old bag value stays 1 + forge level. Extra copies and promotions are
// optional ledgers, so reading a legacy profile never fabricates duplicates.
const topTier=4;
function itemTier(id,profile=s){
  const base=items[id][2];
  return Math.min(topTier,base+chestNumber(profile.promoted?.[id]));
}
function spareCount(id,profile=s){return chestNumber(profile.spares?.[id])}
function forgeCap(id,profile=s){return 4+2*itemTier(id,profile)}
function forgeCost(id,profile=s){return 95*(profile.bag[id]||1)}
function forgeStats(slot,n){
  if(slot==='weapon')return {atk:n+Math.min(4,n)};
  if(slot==='skill')return {ki:2*n+3*Math.min(4,n)};
  return {hp:3*n+Math.min(4,n)*(slot==='armor'?12:slot==='pet'?7:5)};
}
function rankStats(slot,n){
  if(slot==='weapon')return {atk:3*n};
  if(slot==='skill')return {ki:7*n};
  if(slot==='pet')return {hp:10*n,atk:n};
  if(slot==='glove'||slot==='ring'||slot==='charm')return {atk:n,hp:4*n};
  return {hp:10*n,armorPoints:n};
}
// Advancing a tier awakens (or strengthens) one passive. Gold never changes it.
const hiddenTraits={
  weapon:['Nhịp thứ tư',v=>'Mỗi 4 lần đánh thường trúng, cộng '+v*25+'% công lên mục tiêu. Hồi 1 giây.'],
  armor:['Vảy ngọc',v=>'Mất máu khi còn dưới 65% HP tạo khiên '+v*10+' điểm trong 4 giây. Hồi 14 giây.'],
  pants:['Bền chí',v=>'Khi dưới 40% HP, giảm thêm '+v*4+'% sát thương nhận.'],
  glove:['Truy kích',v=>'Đánh thường vào địch dưới 30% HP gây thêm '+v*5+'% sát thương.'],
  boot:['Gió về',v=>'Mỗi lần lướt hồi '+v*2+' Ki.'],
  ring:['Tiên phong',v=>'Đánh thường vào địch trên 75% HP gây thêm '+v*4+'% sát thương.'],
  helm:['Dư ảnh',v=>'Lướt qua đòn tấn công tạo khiên '+v*7+' điểm trong 3 giây.'],
  neck:['Lộc xuân',v=>'Hạ địch hồi thêm '+v*3+' HP. Hồi 4 giây.'],
  cape:['Tàng phong',v=>'Trong 2 giây sau khi lướt, giảm '+v*3+'% sát thương nhận.'],
  belt:['Vững dạ',v=>'Qua mỗi đợt hồi thêm '+v*6+' HP.'],
  charm:['Phá thành',v=>'Mướp gây thêm '+v*3+'% sát thương lên kẻ địch có giáp.'],
  skill:['Quy nguyên',v=>'Thi triển chiêu hồi lại '+v*2+' Ki, luôn tốn ít nhất 1 Ki. Hồi 4 giây.'],
  pet:['Cùng bước',v=>'Cứ 12 giây, nếu pet ở trong 5 m, hồi '+v*4+' HP.']
};
function traitText(slot,tier){
  const spec=hiddenTraits[slot];return spec[0]+' · '+spec[1](tier);
}
function storeGear(changes){
  if(!writable)return false;
  const next={...s,...changes};
  try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{return false}
  Object.assign(s,changes);return true;
}
function forgeItem(id,pay='gold'){
  if(!Object.hasOwn(items,id)||!['gold','shard'].includes(pay))return false;
  const lv=chestNumber(s.bag[id]);
  if(!lv||lv>forgeCap(id))return false;
  const cost=forgeCost(id),shard=pay==='shard';
  if(shard?!chestNumber(s.supplies.shard):chestNumber(s.gold)<cost)return false;
  const charge=shard?{supplies:{...s.supplies,shard:s.supplies.shard-1}}:{gold:s.gold-cost};
  return storeGear({...charge,bag:{...s.bag,[id]:lv+1}});
}
function fuseItem(id,expectedTier){
  if(!Object.hasOwn(items,id)||!chestNumber(s.bag[id])||spareCount(id)<2)return false;
  const t=itemTier(id);if(t===topTier||t!==expectedTier)return false;
  return storeGear({spares:{...s.spares,[id]:spareCount(id)-2},
    promoted:{...s.promoted,[id]:t+1-items[id][2]}});
}
function sparePrice(id){
  const row=items[id];
  if(!Object.hasOwn(items,id)||!chestNumber(s.bag[id])||itemTier(id)===topTier||row[4]===null)return null;
  const n=2-spareCount(id);if(n<=0)return null;
  return {key:row[4],n,cost:n*(row[5]||180)};
}
function buySpares(id,amount){
  const offer=sparePrice(id);
  if(!offer||amount!==offer.n||chestNumber(s[offer.key])<offer.cost)return false;
  return storeGear({...directCharge(offer.key,offer.cost),spares:{...s.spares,[id]:2}});
}
function stats(s){
  const out={skin:s.skin,hp:240,atk:30,ki:100,def:0,crit:0,speed:6,pet:null,lifeSteal:0,kiSteal:0,penetration:0,armorPoints:0,critDamage:150,blast:0};
  const add=o=>{for(const [k,v] of Object.entries(o))out[k]+=v};
  add(roles[s.role][3]);
  for(const [k,id] of Object.entries(s.equip)){
    if(!Object.hasOwn(items,id)||items[id][1]!==k)continue;
    const record=items[id];
    add(record[6]);out[k]=record[7]||id;
    if(record[7])(out.gearIds||={})[k]=id;
    const n=Math.min(forgeCap(id,s),Math.max(0,(s.bag[id]|0)-1));
    const tier=itemTier(id,s),up=tier-record[2];
    if(n)add(forgeStats(k,n));
    if(up){
      add(rankStats(k,up));
      (out.awake??={})[k]=tier;
    }
  }
  const count=setCounts(s.equip);
  count.forEach((n,i)=>{if(n>=2)add(collections[i][1]);if(n>=4)add(collections[i][2])});
  if(out.skill==='storm')out.ki+=5;
  if(out.skill==='fire')out.atk++;
  if(out.skill==='ice')out.hp+=12;
  out.set4=count.findIndex(n=>n>=4);
  out.setMask=count.reduce((bits,n,i)=>n>=4?bits|(1<<i):bits,0);
  for(const [k,cap] of Object.entries(TamGioi.limits))out[k]=Math.min(cap,out[k]);
  out.kitIds={...s.equip};delete out.kitIds.aid;
  out.style=armory[s.equip.weapon]||armory.blade;
  out.opening=out.skill=out.style.opening;
  out.mainArts=equippedArts(s,out.opening);
  out.petId=s.equip.pet||null;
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
    'Giảm đòn':Math.round((after.def-before.def)*10000)/100,
    'Chí mạng':after.crit-before.crit,
    'ST chí mạng':after.critDamage-before.critDamage,Giáp:after.armorPoints-before.armorPoints,
    'Xuyên giáp':after.penetration-before.penetration,'Hút máu':after.lifeSteal-before.lifeSteal,
    'Hút Ki':after.kiSteal-before.kiSteal,'ST nổ':after.blast-before.blast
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
let s={skin:'dawn',energy:20,energyAt:Date.now(),gold:380,gem:58,ruby:10,chest:1,chestStock:{dawn:0,eclipse:0},supplies:{shard:0,tea:0},wins:[0,0,0,0],role:0,map:0,fps:60,music:true,skipRoll:false,run:null,
  bag:{blade:1,armor:1,storm:1,fox:1},equip:{weapon:'blade',armor:'armor',skill:'storm',pet:'fox'}};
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
// Only the earned balance can fund random rewards. Paid gems are spent
// first on deterministic purchases. Existing saves have an earned-only wallet.
function paidGems(){return Math.min(chestNumber(s.gem),chestNumber(s.gemDirect))}
function drawBalance(key){return key==='gem'?chestNumber(s.gem)-paidGems():chestNumber(s[key])}
function directCharge(key,amount){
  const changes={[key]:s[key]-amount};
  if(key==='gem'&&paidGems())changes.gemDirect=Math.max(0,paidGems()-amount);
  return changes;
}
function journalMarks(profile=s){
  return [0,1,2,3].reduce((n,i)=>n+Number(profile.explorationTrails?.[i]===true)+Number(Number(profile.wins?.[i])>0),0);
}
function canWear(id,profile=s){
  return ['dawn','lunar','jade'].includes(id)||id==='festival'&&Number(profile.wins?.[3])>0||
    id==='courier'&&journalMarks(profile)===8||id==='pilot'&&profile.pilotOwned===true;
}
if(!canWear(s.skin))s.skin='dawn';
function save(){
  if(!writable)return;
  try{localStorage.setItem(storageKey,JSON.stringify(s))}
  catch{writable=false}
}
function grant(id){
  if(!Object.hasOwn(items,id))return '';
  if(s.bag[id]){(s.spares??={})[id]=spareCount(id)+1;s.gold+=160;return 'Bản sao để ghép bậc · +160 vàng'}
  s.bag[id]=1;
  return 'Đã thêm vào túi trang bị';
}
// The immutable 2.11 draw tables are also the source of the in-shop odds.
// Eligible equipment belongs to exactly one pool. Chest-exclusive pieces stay in chests.
const rollPools={
  gem:{label:'Kim cương',price:10,bands:[{tier:0,pct:40},{tier:1,pct:35},{tier:2,pct:20},{tier:3,pct:5}]},
  ruby:{label:'Ruby đỏ',price:5,bands:[{tier:2,pct:60},{tier:3,pct:40}]}
};
const rollSource={};
for(const [id,row] of Object.entries(items)){
  if(row[2]==null||row[4]===null)continue;
  const key=row[4]==='ruby'||row[2]>=2&&id in fairArt?'ruby':'gem';
  const band=rollPools[key].bands.find(b=>b.tier===row[2]);
  (band.ids??=[]).push(id);
  rollSource[id]=key;
}
// The whole rarity band is rolled first. A large catalogue alone must not trigger a gala.
const galaLimit=5;
function galaBand(band){return band?.pct>0&&band.pct<=galaLimit}
function rollGear(key,n,rng=Math.random){
  if(!Object.hasOwn(rollPools,key)||(n!==1&&n!==10)||!writable)return null;
  const pool=rollPools[key],cost=pool.price*n;
  if(!Number.isSafeInteger(s[key])||drawBalance(key)<cost)return null;
  const bag={...s.bag},spares={...s.spares},picks=[];
  let bonus=0;
  for(let i=0;i<n;i++){
    const chance=rng(),which=rng();
    if(!(chance>=0&&chance<1&&which>=0&&which<1))return null;
    let end=0;
    const tier=pool.bands.find(b=>chance<(end+=b.pct)/100);
    const id=tier.ids[Math.floor(which*tier.ids.length)],duplicate=!!bag[id];
    if(duplicate){bonus+=160;spares[id]=chestNumber(spares[id])+1}else bag[id]=1;
    picks.push({id,duplicate});
  }
  // Stage all rewards and the debit together. On write failure nothing is spent.
  if(!storeGear({[key]:s[key]-cost,bag,spares,gold:s.gold+bonus}))return null;
  return {picks,bonus,key,cost};
}
function chestNumber(value){return Number.isSafeInteger(value)&&value>=0?value:0}
const chestKinds={
 star:{name:'Rương Tinh Tú',tone:['#6bcfff','#3e65cb'],earn:'Đợt 5, trùm hoặc 25 kim cương.',odds:'64% Hiếm · 30% Sử thi · 6% Huyền thoại'},
 dawn:{name:'Rương Bình Minh',tone:['#ffda73','#bd5926'],earn:'Hạ trùm ải 1 hoặc 2.',odds:'55% đồ · 25% 90 vàng · 10% 3 ruby · 10% bùa',
       choices:[[55,['tideblade','emberhammer','reedplate','iceguard','frostfox','thunderseal']],[25,'gold',90],[10,'ruby',3],[10,'tea',1]]},
 eclipse:{name:'Rương Nguyệt Thực',tone:['#e4abff','#6844bd'],earn:'Hạ trùm ải 3 hoặc 4.',odds:'65% đồ · 15% 6 ruby · 10% 7 kim cương · 10% đá rèn',
       choices:[[65,['cometstaff','duskcarapace','sunowl','jadefox','wildfire','snowflower']],[15,'ruby',6],[10,'gem',7],[10,'shard',1]]}
};
function chestCount(key){return key==='star'?s.chest:s.chestStock[key]||0}
function chestTotal(){return s.chest+chestCount('dawn')+chestCount('eclipse')}
function bossChest(map){return map===0||map===1?'dawn':'eclipse'}
function grantBossChest(map){const id=bossChest(map);s.chestStock[id]++;return id}
function gearChest(id){return chestKinds.dawn.choices[0][1].includes(id)?'dawn':chestKinds.eclipse.choices[0][1].includes(id)?'eclipse':null}
function chestIcon(key){return gearIcon('chest-'+(Object.hasOwn(chestKinds,key)?key:'star'))}
function treasure(key='star',rng=Math.random){
  if(!Object.hasOwn(chestKinds,key))return null;
  if(key==='star'){
    if(s.chest>0)s.chest--;
    else if(drawBalance('gem')>=25)s.gem-=25;
    else return null;
  }else{
    if(!chestCount(key))return null;
    s.chestStock[key]--;
  }
  let pool,resource,amount;
  if(key==='star'){
    const r=rng(),tier=r<.06?3:r<.36?2:1;
    pool=Object.keys(items).filter(id=>items[id][2]===tier&&(!items[id][7]||items[id][4]!==null));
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
 shard:{name:'Tinh Thạch Rèn',icon:'up',desc:'Tăng 1 cấp rèn miễn phí.'},
 tea:{name:'Bùa Hồi Lực',icon:'energy',desc:'Hồi 2 thể lực khi còn đủ chỗ.'}
};
function forgeWithShard(id){return forgeItem(id,'shard')}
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
