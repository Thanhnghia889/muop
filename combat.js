'use strict';

(() => {
  const W=globalThis.WorldRoute||(typeof require==='function'?require('./world.js'):null);
  const dt = 1 / 60, tau = Math.PI * 2;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const distance = (a,b) => Math.hypot(b.x-a.x,b.z-a.z);
  const angle = (a,b) => Math.atan2(b.x-a.x,b.z-a.z);
  const point = (o,yaw,d) => ({x:o.x + Math.sin(yaw)*d,z:o.z + Math.cos(yaw)*d});
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const approach = (v,goal,a) => v + clamp(goal-v,-a,a);
  const origin={x:0,z:0};
  const waypoint={x:0,z:0};
  function confine(o,r=16.55,centre=origin) {
    const x=o.x-centre.x,z=o.z-centre.z,d=Math.hypot(x,z);
    if(d>r){ o.x=centre.x+x*r/d; o.z=centre.z+z*r/d }
    return o;
  }
  function previous(o) { o.px=o.x; o.pz=o.z; o.pyaw=o.yaw }
  function actor(x,z,yaw) {
    return {x,z,yaw,px:x,pz:z,pyaw:yaw,speed:0,hit:0,swing:0};
  }

  // Mỗi mẫu có máu, tốc độ, sát thương, tầm kích hoạt, thời gian báo trước và hồi đòn.
  const foes = {
    soldier:[244,2.74,8,2.05,.71,1.38],
    archer: [196,2.15,7,9.8,.86,2.12],
    slime:  [176,2.28,7,4.3,.94,1.7],
    brute:  [505,1.87,14,2.8,1.12,1.83],
    spider: [152,3.48,7,3.3,.58,1.48],
    zombie: [326,1.16,10,2.2,.97,1.94],
    skeleton:[224,2.31,9,2.35,.72,1.57],
    bat:    [148,3.25,7,7.1,.64,1.62],
    hydra:  [386,1.98,12,4.6,1.03,2.06],
    chitauri:[276,2.72,11,7.2,.84,1.68],
    ultron: [238,1.94,9,9.6,.92,1.96],
    boss:   [10400,3.15,20,9,1.24,1.34]
  };
  const weapons = {
    blade:{reach:2.75,cd:[.33,.34,.50],power:[1,1.12,1.66]},
    hammer:{reach:3.12,cd:[.54,.56,.77],power:[1.61,1.75,2.72]},
    staff:{reach:7.3,cd:[.36,.36,.47],power:[1.25,1.28,2.13]}
  };
  const guardByType={slime:0,soldier:6,archer:4,brute:14,spider:2,zombie:9,skeleton:15,bat:1,hydra:17,chitauri:12,ultron:10,boss:20};
  const xpValue={soldier:10,archer:11,slime:8,brute:15,spider:9,zombie:13,skeleton:11,bat:9,hydra:17,chitauri:14,ultron:16,boss:175};
// Hệ số theo công, mỗi cấp tăng 20% hệ số gốc. Tầm tính bằng mét.
const arts=Object.fromEntries([
 ['storm','Ấn Lôi','storm',5.5,30,5,2.9,'Vòng sét ngắt lính 1s. Nổ dấu Trăng +180%.'],
 ['ice','Bão Tuyết','ice',6,28,6,3.2,'Vòng băng làm chậm 4s, gắn Sương.'],
 ['fire','Hỏa Liên','fire',5,32,6,5,'Vòng lửa đốt thêm 3 × 40%.'],
 ['gale','Gió Cuốn','gale',6,22,5,2.4,'Kéo lính về phía Mướp.'],
 ['meteor','Thiên Thạch','meteor',10,35,7,5,'Nổ trong vòng 3 m. Chạm nhanh để chọn địch gần.'],
 ['mirror','Vòng Hổ Phách','mirror',5,30,8,2,'Khiên 45 trong 4s, phản 140%, vỡ đẩy lính.'],
 ['bloom','Sen Sớm','bloom',4,33,10,2,'Trúng ít nhất một địch hồi 28 HP.'],
 ['moon','Móng Trăng','gale',5,14,3,2,'Quét nửa vòng trước, gắn dấu Trăng 4s.'],
 ['fork','Chớp Nhánh','storm',9,24,4,3,'Nảy qua 4 địch, mỗi bước tối đa 4 m.'],
 ['rail','Tên Xuyên','meteor',13,21,4,4,'Xuyên một hàng rộng 2 m.'],
 ['nova','Vành Nhật','fire',7,23,4,5,'Chỉ đánh vành ngoài từ 3 đến 7 m.'],
 ['execute','Đoạn Mệnh','gale',7,28,6,4,'Đánh kẻ yếu nhất, x2 nếu dưới 35% HP.'],
 ['fracture','Chùy Nứt','meteor',4,25,6,3,'Phá giáp vòng gần, nhận thêm 25% trong 5s.'],
 ['shard','Vỡ Tuyết','ice',7,23,5,3,'Tiêu Sương +200%, ngắt lính có dấu 1s.'],
 ['venom','Nọc Lá','bloom',8,18,6,1.8,'Gần nhất chịu thêm 6 × 70% công.'],
 ['push','Sóng Triều','gale',5,16,4,2,'Đẩy lính ra 3 m, ngắt chiêu.'],
 ['ambush','Ám Tiễn','meteor',12,25,4,6,'Ưu tiên xạ thủ, sau đó địch xa nhất.'],
 ['veil','Màn Khói','mirror',4,24,8,1.5,'Đánh vòng tại điểm đi, lướt 2 m, miễn đòn 1,2s.'],
 ['siphon','Hút Linh','storm',5,10,7,1.6,'Mỗi địch trả 7 Ki, tối đa 28.'],
 ['snare','Rễ Cổ Thụ','bloom',8,25,6,2.8,'Trói lính 2s trong vòng 3 m tại điểm chọn.'],
 ['echo','Tiếng Vọng','storm',6,24,6,2.5,'Lặp sát thương tại chỗ sau 1s.'],
 ['fan','Quạt Lốc','gale',8,22,4,3,'Nón 90°, lính trúng giảm công 4s.'],
 ['mine','Đặt bom','fire',3,19,5,5,'Nổ sau 1,2 giây. Kéo chọn chỗ.'],
 ['lotus','Đài Sen','bloom',4,25,9,1.8,'3 nhịp tại chỗ cách 1s. Trong vùng hồi 6 HP/nhịp.'],
 ['hunt','Săn Đầu Đàn','meteor',9,28,6,4,'Địch nhiều HP nhất. X1,6 lên tinh anh hoặc trùm.'],
 ['frost','Kim Băng','ice',10,19,4,3,'Xuyên hàng 2 m, gắn Sương và làm chậm 2s.'],
 ['spark','Tàn Hỏa','fire',8,22,4,2.7,'Đốt lan từ kẻ đang cháy ra 2 m.'],
 ['crescent','Liềm Ngược','gale',5,15,3,4,'Chỉ chém phía sau lưng, hồi 5 Ki nếu trúng.'],
 ['bane','Tẩy Uế','mirror',6,18,5,2,'Xóa đạn địch trong vòng, mỗi đạn +8 khiên.'],
 ['charge','Tụ Lực','meteor',7,24,6,3,'Dồn vào địch gần nhất, +1% mỗi Ki còn lại.'],
 ['lance','Thương Dài','gale',9,20,4,3,'Xuyên hàng 2 m, x2 từ 5 m.'],
 ['orbit','Vệ Tinh','storm',3,30,8,1.6,'4 nhịp quanh thân khi di chuyển, cách 1s.'],
 ['brand','Hỏa Ấn','fire',9,20,5,2.2,'Gắn mồi lên địch gần, nổ 3 m sau 2s.'],
 ['roar','Hổ Gầm','gale',6,24,7,2.4,'Suy yếu mọi mục tiêu, giảm 30% công 5s.'],
 ['rescue','Hồi Quang','bloom',5,30,12,2,'Nếu còn dưới nửa máu, hồi 18% HP tối đa.'],
 ['twin','Song Kích','gale',6,18,4,3,'Hai đòn chia cho hai địch hoặc dồn một.'],
 ['altar','Lư Hương','mirror',4,15,9,1.5,'Đặt đài 4 nhịp. Đứng trong nhận 6 Ki/nhịp.'],
 ['crush','Địa Chấn','meteor',5,27,6,3.4,'X2 lên địch đã vỡ giáp, tiêu phá giáp.'],
 ['tide','Thủy Ngục','ice',6,25,6,2.4,'Chậm 3s. Địch đã chậm chịu thêm 250%.'],
 ['shield','Giáp Gai','mirror',4,24,8,2,'Mỗi địch trúng +12 khiên, tối đa 60 trong 5s.'],
 ['clap','Sấm Rền','storm',8,20,5,2.5,'Đánh địch lấy đà x2, ngắt chiêu lính.'],
 ['focus','Tâm Nhãn','storm',9,20,7,3,'Đánh đơn, tăng 35% công thường trong 4s.'],
 ['cross','Thập Tự','fire',7,24,5,3.5,'Hai đường vuông góc qua Mướp rộng 2 m.'],
 ['back','Phục Kích','gale',8,19,4,3,'Đánh đơn, x2 nếu ở sau lưng địch.'],
 ['beacon','Trăng Rằm','bloom',8,27,6,2,'Gắn Trăng 4s lên 3 địch gần nhất.'],
 ['bladefall','Mưa Kiếm','meteor',9,34,7,2.5,'Đánh 3 địch gần, mỗi địch nổ 2 m.'],
 ['snow','Tuyết Lở','ice',7,27,6,2.8,'Đánh vòng, +20% mỗi địch, tối đa +100%.'],
 ['oath','Thề Nguyền','mirror',5,23,6,3,'Càng mất máu càng mạnh, tới x2.'],
 ['silk','Tơ Nhện','bloom',9,19,5,3,'Kéo lính xa nhất tới cạnh Mướp, trùm chỉ nhận đòn.'],
 ['comet','Sao Chổi','fire',10,29,6,3.8,'Xuyên hàng rộng 2 m, phá giáp địch đầu 3s.']
].map(([key,name,pose,r,ki,cd,power,note],index)=>[key,{key,name,pose,r,ki,cd,power,note,index}]));
// Manual input is optional. A tap or key still uses the original automatic targeting.
const aimGroups={
  line:'rail frost lance comet',fan:'fan',sweep:'moon',rear:'crescent',cross:'cross',dash:'veil',
  ground:'meteor snare mine',target:'fork execute venom ambush hunt charge brand twin focus back beacon bladefall silk'
};
for(const [shape,list] of Object.entries(aimGroups))for(const key of list.split(' '))arts[key].aim=shape;
const aimHalf=Math.PI/6;
const aimedInput=new WeakMap(); // Drag directions are transient. They never go into a save.
const techniques=Object.values(arts);
// Có lệnh riêng mới hiện nút Pet. Chỉ ghi nhận một lần lúc nhấn, không tự thi triển.
const petSkills={
 fox:['Tam Hỏa',7,'Đến gần địch trong 10 m'],
 ferret:['Lốc Lá',6,'Cần lính cách Mướp từ 2 đến 8 m'],
 crab:['Kẹp Sắt',7,'Đến gần địch trong 10 m'],
 frostfox:['Gió Bấc',4,'Đến gần địch trong 10 m'],
 lynx:['Dấu Trăng',5,'Đến gần địch trong 10 m'],
 fairMoth:['Phấn Sương'],fairQuill:['Gai Sao',0,'Cần địch trong 6,5 m'],
 fairSprig:['Rễ Đào'],fairKoi:['Đảo Dòng',0,'Dùng một chiêu chính trước'],
 fairDragon:['Long Hỏa'],fairPinkbat:['Hồng Hấp'],
 fairSquid:['Màn Mực',0,'Cần lính bắn xa trong 10 m'],fairSeal:['Băng Ngục'],
 fairPotcrab:['Kìm Đồng'],fairRam:['Húc Mây',0,'Cần địch cách Mướp dưới 4 m'],
 fairFrog:['Trống Hội'],fairGhost:['Ảnh Khói',0,'Cần lính trong 10 m']
};
const pets={
 bat:'Dò đường tới rương mỗi 8s',turtle:'Che 20 sát thương mỗi 8s',fish:'Hồi 12 Ki mỗi 6s',
 ferret:'Kéo lính cách Mướp 2–8 m về sát vòng 2 m',firefly:'Gắn Trăng 4s mỗi 5s',crab:'Phá giáp địch gần trong 4 giây',
 fox:'Phóng 3 đốm lửa bám địch, mỗi đốm 60% công. Vẫn tự bắn mỗi giây',owl:'Đạn nổ 2,7 m mỗi 1,6s',
 frostfox:'Làm chậm địch gần trong 2 giây',sunowl:'Hồi 9 Ki mỗi 5s',
 jadefox:'Khiên 18 mỗi 8s',lynx:'Gắn dấu Trăng 4 giây. Dùng Ấn Lôi để kích nổ',mole:'Phá giáp 3s mỗi 6s'
};
const armory={};
function describeArt(id,rank=1){
 const a=arts[id];
 return Math.round(a.power*(1+.2*(rank-1))*100)+'% công · '+a.r+' m · '+a.ki+' Ki · '+a.cd+'s. '+a.note;
}
const fairPets=[
  ["fairBun","Thỏ Bông","Hồi máu",{"hp":14},8,"Hồi 12 HP khi Mướp bị thương. Nếu máu còn đầy, giữ lượt hồi cho đến khi cần.","fox","#fff6e0"],
  ["fairMoth","Bướm Sương","Gắn dấu Sương",{"ki":12},7,"Gắn Sương 4 giây và làm chậm nhóm địch 2 giây. Dùng Vỡ Tuyết để kích nổ dấu.","owl","#89cfff"],
  ["fairQuill","Nhím Sao","Bắn gai",{"crit":4},5,"Phóng 6 gai quanh người, mỗi gai gây 45% công. Một địch trúng tối đa 2 gai.","fox","#984e2e"],
  ["fairGecko","Tắc Kè Lá","Săn trùm",{"atk":2},6,"Ưu tiên trùm hoặc lính tinh nhuệ. Nọc độc gây 35% công mỗi giây trong 4 giây.","fox","#84d64a"],
  ["fairPanda","Gấu Trúc","Chắn đạn",{"def":0.03},8,"Chặn tối đa 3 viên đạn địch trong vòng 3 m quanh Mướp. Không đỡ được đòn quét.","fox","#f5e9d2"],
  ["fairSwift","Én Gió","Đánh nhanh",{"hp":12},8,"Khi địch vào tầm, tăng 25% tốc đánh thường trong 3 giây. Hợp vũ khí có đòn thứ ba mạnh.","owl","#234689"],
  ["fairSprig","Mầm Đào","Trói lính",{"ki":14},7,"Trói tối đa 3 lính trong 1,5 giây. Trùm không bị trói, thay vào đó giảm 10% công trong 2 giây.","fox","#ffb59b"],
  ["fairKoi","Cá Chép Mây","Rút hồi chiêu",{"ki":12},7,"Giảm 1,5 giây chờ cho chiêu chính còn lâu nhất.","owl","#ff702d"],
  ["fairDragon","Rồng Ngọc","Phun lửa",{"atk":2},6,"Phun lửa hình quạt. Địch cháy chịu 40% công mỗi giây trong 3 giây.","owl","#23c7ad"],
  ["fairPup","Cún Dò Đường","Tìm rương",{"hp":18},12,"Đánh hơi rương chưa mở gần nhất. Dấu chân chỉ hướng hiện trong 5 giây.","fox","#e9994a"],
  ["fairPinkbat","Dơi Hồng","Hút máu",{"crit":3},7,"Lao tới địch gần nhất, gây 80% công. Khi bay về, hồi 6 HP nếu đã đánh trúng.","owl","#f17eb0"],
  ["fairBee","Ong Mật","Hoàn Ki",{"ki":8},6,"Mang giọt mật về khi Ki dưới một nửa, hồi 10 Ki cho Mướp.","owl","#ffbf24"],
  ["fairSquid","Mực Tím","Che mắt",{"def":0.02},8,"Phun mực khiến tối đa 3 lính bắn xa ngừng ngắm trong 2 giây. Không che cảnh báo của trùm.","fox","#7d75e9"],
  ["fairSeal","Hải Cẩu Tuyết","Đóng băng",{"hp":16},9,"Đóng băng một lính trong 1,5 giây. Với trùm, gắn dấu Sương thay vì đóng băng.","fox","#f7fbff"],
  ["fairPotcrab","Cua Nồi Đồng","Phá giáp",{"atk":2},7,"Kẹp chân địch có nhiều HP nhất và phá giáp trong 3 giây. Phối với Địa Chấn.","fox","#f43f20"],
  ["fairRam","Cừu Mây","Húc lùi",{"def":0.03},6,"Húc lính đang áp sát lùi 2 m. Trùm đứng yên và chịu 110% công.","fox","#ffe6bc"],
  ["fairPhoenix","Phượng Con","Cứu nguy",{"hp":12},1,"Khi HP lần đầu xuống dưới 20%, tạo khiên 45 điểm trong 5 giây. Không hồi sinh.","owl","#ff7526"],
  ["fairOtter","Rái Cá Ngọc","Sát cánh",{"ki":10},4,"Khi Mướp đến gần đồ rơi, tăng tầm nhặt từ 0,9 lên 1,35 m cho một cụm. Hồi 4 giây.","fox","#a76941"],
  ["fairFrog","Ếch Trống","Cổ vũ",{"atk":2},9,"Gõ 3 nhịp. Trong 3 giây, mỗi giây đòn thường đầu tiên trúng địch gây thêm 30% công.","fox","#88c935"],
  ["fairGhost","Miu Khói","Đánh lạc hướng",{"crit":3},10,"Tạo một bóng giả trong 2 giây để dụ tối đa 4 lính. Trùm vẫn nhắm vào Mướp.","owl","#bd76fa"]
];
const fairPetIndex=Object.fromEntries(fairPets.map((p,i)=>[p[0],i]));
for(const [id,name,job,m,cd,text] of fairPets){
  pets[id]=text;
  if(petSkills[id])petSkills[id][1]=cd;
}
for(const a of Object.values(petSkills))a[2]||='Đến gần địch trong 10 m';
Object.assign(globalThis,{TamGioi:{arts,techniques,petSkills,pets,armory,describeArt,fairPets,fairPetIndex}});
  const cards = [
    ['storm','Ấn Lôi','Chủ động',1,'Đổi chiêu. Gọi sét đánh vòng rộng, ngắt đòn lính.'],
    ['ice','Bão Tuyết','Chủ động',2,'Đổi chiêu. Làm chậm địch trong vùng 4 giây.'],
    ['fire','Hỏa Liên','Chủ động',3,'Đổi chiêu. Bùng lửa tầm gần, gây 500% công.'],
    ['gale','Phong Vũ','Chủ động',1,'Đổi chiêu. Quạt gió về phía mục tiêu, đẩy lùi lính và làm chậm 2 giây.'],
    ['bloom','Xuân Sinh','Chủ động',1,'Đổi chiêu. Hoa nổ quanh người, hồi 13–25 máu nếu đánh trúng.'],
    ['meteor','Thiên Thạch','Chủ động',3,'Đổi chiêu. Nện thiên thạch vào mục tiêu gần nhất trong 9 m, gây 465% công trong vùng.'],
    ['mirror','Lưu Ly Hộ Thân','Chủ động',2,'Đổi chiêu. Nổ quanh người, nhận khiên 30 điểm trong 5 giây.'],
    ['power','Hổ Gầm','Bị động',1,'Tăng 15% công cho mọi đòn và thú cưng.'],
    ['hp','Trường Sinh','Bị động',0,'Thêm 65 máu tối đa và hồi ngay 65 máu.'],
    ['armor','Hộ Thể','Bị động',2,'Giảm thêm 8 điểm phần trăm sát thương nhận.'],
    ['haste','Tốc Kích','Bị động',2,'Giảm 12% thời gian giữa các đòn đánh thường.'],
    ['focus','Tâm Băng','Bị động',1,'Thêm 25 Ki tối đa, giảm 15% hồi kỹ năng.'],
    ['soul','Hồn Phượng','Bị động',3,'Hồi thêm 5 máu mỗi khi hạ một kẻ địch.'],
    ['dash','Bước Chân Mây','Bị động',0,'Giảm 18% hồi né, lướt liên tiếp nhanh hơn.'],
    ['arcane','Ấn Sao Rơi','Bị động',2,'Tăng 40% sát thương kỹ năng.'],
    ['rush','Vân Hành','Bị động',0,'Tăng 0,55 m/s tốc độ di chuyển. Cộng dồn 2 lần.'],
    ['ripple','Dư Chấn','Bị động',2,'Khi kết thúc lướt, gây 105% công lên địch trong bán kính 2,8 m.'],
    ['reprisal','Phản Ảnh','Bị động',2,'Lướt qua đòn đánh phản kích địch gần với 130% công.'],
    ['kiweave','Dẫn Khí','Bị động',1,'Mỗi đòn đánh thường có mục tiêu hồi thêm 3 Ki.'],
    ['pounce','Tam Trảo','Bị động',1,'Đòn đánh thường thứ ba trong liên kích gây thêm 28% sát thương.'],
    ['resolve','Ý Chí Sắt','Bị động',1,'Dưới 45% máu, giảm thêm 14% sát thương sau giáp.']
  ].map(([key,name,kind,rarity,desc])=>({key,name,kind,rarity,desc}));

  const talentCaps={rush:2,ripple:1,reprisal:1,kiweave:1,pounce:1,resolve:1};
  const skillNames=new Map(cards.map(c=>[c.key,c.name]));
  const hasSet=(p,i)=>p.setMask==null?p.set4===i:!!(p.setMask&(1<<i));
  const limits={lifeSteal:12,kiSteal:10,crit:55,critDamage:240,penetration:40,armorPoints:90,blast:180};
  const kitBonuses={
    armor:['armorPoints',10,'+10 giáp, giảm sát thương nhận vào.'],
    pants:['hp',32,'+32 HP tối đa, hồi 32 HP.'],
    glove:['penetration',5,'Đòn đánh và chiêu xuyên thêm 5 giáp.'],
    boot:['hasteStep',1,'Đòn thường rút 6% thời gian chờ.'],
    ring:['crit',6,'+6 điểm % tỉ lệ chí mạng.'],
    helm:['critDamage',15,'+15 điểm % sát thương chí mạng.'],
    neck:['lifeSteal',2,'Hút thêm 2% sát thương đòn thường thành HP.'],
    cape:['kiSteal',2,'Hút thêm 2% sát thương đòn thường thành Ki.'],
    belt:['hp',32,'+32 HP tối đa, hồi 32 HP.'],
    charm:['blast',30,'Nổ thêm 30% công quanh mục tiêu, mỗi 2,4 giây.'],
    skill:['maxKi',16,'+16 Ki tối đa, hồi 16 Ki.']
  };
  Object.assign(TamGioi,{limits,kitBonuses});
  class Battle {
    static slots=3;
    // Only migrate a deep copy of a saved run. Retain full ranks and cooldowns
    // for skills not chosen when resuming a 2.19 run with more than three.
    static fitDeck(run,keep){
      const p=run.p,old=p.deck;
      if(!Array.isArray(old))return;
      if(old.length>Battle.slots){
        const ix=keep||[0,1,2];
        if(ix.length!==Battle.slots||new Set(ix).size!==ix.length||ix.some(i=>!Number.isInteger(i)||!old[i]))throw Error('Chọn 3 chiêu khác nhau');
        p.reserveArts=old.filter((_,i)=>!ix.includes(i));
        p.deck=ix.map(i=>old[i]);
        run.queued=0;run.skillBuffer=0;
      }else if(Array.isArray(p.skillPlan)){
        // 2.19 may have unlocked only the first button. Use the original
        // plan, never the lobby loadout a player might have changed since.
        for(const id of p.skillPlan){
          if(p.deck.length>=Battle.slots)break;
          if(Object.hasOwn(arts,id)&&!p.deck.some(q=>q.id===id))p.deck.push({id,rank:1,cd:0});
        }
      }
      if(p.skillPlan)p.skillPlan=p.deck.map(q=>q.id);
      if(p.openSlots!=null)p.openSlots=p.deck.length;
    }
    static skillName(key){return arts[key]?.name||skillNames.get(key)||''}
    constructor(map,loadout,seed=Date.now()) {
      this.map=map;
      this.seed=(seed>>>0)||1;
      const {hp=240,ki=100,atk=30,def=.12,speed=6,
             weapon='blade',skill='storm',pet=null}=loadout||{};
      this.p={...actor(0,2,Math.PI),hp,maxHp:hp,ki,maxKi:ki,
        atk,def,weapon,skill,pet,armor:loadout?.armor||'armor',move:speed,combo:0,skillCd:0,dashCd:0,attackCd:0,
        skillDelay:5.5,dashDelay:.94,haste:1,bonus:1,heal:0,cast:0,invuln:0,
        dashing:false,dashTime:0,vx:0,vz:0};
      if(loadout?.gearIds)this.p.gearIds={...loadout.gearIds};
      this.kills=this.time=this.id=0;
      this.level=1;
      this.xp=this.xpTotal=this.earned=this.pending=this.bossXP=0;
      this.xpNext=160;
      this.wave=1;
      this.routeVersion=W?1:0;this.routeZone=0;this.routeVisited=1;this.rally=false;
      this.usedRevive=false;
      this.upgrades=[];
      if(map===3){
        this.lamps=[-4,4].map(x=>({x,z:0,lit:true}));
        this.dark=false;
        this.nearLamp=this.chargingLamp=-1;
        this.lightHold=this.counter=this.relights=this.detonations=0;
        this.sweep=null;
      }
    this.prepare(loadout);
      this.startWave();
      this.initVariant(loadout?.variant);
    }
    rand(){
      let x=this.seed;
      x^=x<<13; x^=x>>>17; x^=x<<5;
      this.seed=x>>>0;
      return this.seed/4294967296;
    }
    // Ghi đúng bước hiện tại, kể cả đạn đang bay, chiêu sắp trúng và thẻ đang chờ.
    snapshot(){
      const state=clone(this);
      // A pending button release is an input, not a future action to replay on load.
      state.skillBuffer=0;
      return state;
    }
    static restore(data,keep){
      const restored=Object.assign(Object.create(Battle.prototype),clone(data));
      if(!restored.report)restored.initVariant(null);
      // Legacy arenas all used origin; expand in place so existing enemies, lamps,
      // hazards and the player do not teleport or restart the current wave.
      if(W&&restored.routeVersion!==1){
        restored.routeVersion=1;restored.routeZone=0;restored.routeVisited=1;restored.rally=false;
      }
      if(!restored.p.deck){
        // Match the old phase without erasing player stats, pending cards or boss HP.
        restored.prepare();
        restored.ticks=restored.wave===10?Math.max(18000,Math.min(33000,Math.round(restored.time*60))):2000*(restored.wave-1);
        restored.time=restored.ticks/60;
        restored.rally=false;
        if(!restored.enemies.length&&!restored.finished){restored.left=restored.wave===10?1:500;restored.squad()}
      }
      // Dữ liệu cũ có thể chỉ ghi loài gốc trong petId. Giữ nguyên bản lưu đầu vào.
      const p=restored.p;
      // A held button from an older client is never an input on resume.
      if(p.guarding||p.guardTime){p.guarding=false;p.guardTime=0}
      p.petId=p.kitIds?.pet||p.gearIds?.pet||p.petId||p.pet||null;
      Battle.fitDeck(restored,keep);
      restored.skillBuffer=0;
      p.critDamage??=150;
      restored.repairChoices();
      return restored;
    }
    town(){return this.routeVersion===1?W.maps[this.map].zones[this.routeZone]:origin}
    arenaLimit(point,r){return confine(point,r,this.town())}
    foeLimit(e,r){
      if(this.routeVersion===1&&!this.training)return W.ground(this,e,e.type==='boss'?1:.53);
      return this.arenaLimit(e,r);
    }
    endRush(a){
      const end=point(a,a.yaw,a.length);
      return this.routeVersion===1&&!this.training?W.trim(this,a,end,1):this.arenaLimit(end,15.5);
    }
    startWave(carry=false){
      const p=this.p,prior=this.routeVersion===1?this.routeZone:0;
      if(W&&carry&&this.routeVersion!==1){this.routeVersion=1;this.routeVisited=1}
      if(this.routeVersion===1){
        this.routeZone=W.zoneFor(this.wave);
        this.rally=carry&&(this.routeZone!==prior||!W.inside(this.town(),p.x,p.z,3));
        if(!carry||!this.rally)this.routeVisited|=1<<this.routeZone;
      }
      this.state='fight';
      this.choices=[]; this.enemies=[]; this.effects=[]; this.shots=[];
      this.progress=0;
      this.group=0;
      this.hazard=6;
      this.adds=19;
      this.skillBuffer=this.dashBuffer=0;
      this.count=this.wave===10?1:500;
      this.left=this.count;
      const q=this.town(), moving=carry&&this.routeVersion===1;
      const x=moving?p.x:q.x,z=moving?p.z:q.z+2,yaw=moving?p.yaw:Math.PI;
      Object.assign(p,actor(x,z,yaw),{vx:0,vz:0,combo:0,
        skillCd:0,dashCd:0,dashing:false,dashTime:0,attackCd:0,cast:0,invuln:1});
      if(p.ward){p.ward=0;p.wardTime=0}
      this.pet=p.pet?{...actor(x-1.1,z+1,yaw),type:p.pet,cd:petSkills[p.petId]&&p.petId!=='fox'?0:.4}:null;
      if(this.map===3&&this.wave===10&&this.routeVersion===1)this.lamps=[-4,4].map(x=>({x:q.x+x,z:q.z,lit:true}));
      if(!this.rally)this.squad();
    }
    effect(type,at,r,life,opts={}) {
      const fx={type,x:at.x,z:at.z,r,yaw:at.yaw||0,life,maxLife:life,...opts};
      this.effects.push(fx);
      return fx;
    }
    squad(summoner=null){
      const boss=this.wave===10 && this.left===1;
      const size=boss?1:this.wave===10?3:Math.min(this.left,5+Math.floor(this.wave/3)+this.group%2);
      const a=this.rand()*tau,q=this.town();
      const spawnNear=distance(this.p,q)<15.2?this.p:q;
      for(let j=0;j<size;j++){
        // Vây quanh, dàn ngang rồi chia thành hai cánh.
        const y=a+j*(this.group%3===0 ? tau/size : this.group%3===1 ? .39 : Math.PI+.35);
        let loc=point(spawnNear,y,8+this.rand()*3.8);
        if(distance(loc,q)>16) loc=point(q,y,13);
        if(distance(loc,this.p)<5) loc=point(spawnNear,angle(spawnNear,q)+j*.17,8);
        if(boss) loc={x:q.x,z:q.z-7};
        if(summoner&&this.routeVersion===1){
          loc=W.trim(this,summoner,point(summoner,y,3.8),.55);
        }else this.arenaLimit(loc,15.5);
         const phase=(j+this.group*2+this.wave+this.map)%9;
         const roster=['slime','soldier','archer','brute','spider','skeleton','zombie','bat','hydra','chitauri','ultron'];
         let type=phase<3?'slime':phase<6?'soldier':phase===6?'archer':'brute';
         if(this.wave>=2)type=roster[(this.group*3+j*2+this.wave+this.map*2)%roster.length];
         if(this.group===0 && this.wave===1) type=j<3?'slime':'soldier';
         if(this.wave===10) type=boss?'boss':summoner?['spider','skeleton','bat','hydra','zombie','chitauri','ultron'][(this.group+j+this.map)%7]:['soldier','brute','slime','soldier'][this.map];
        const elite=!boss && this.wave>=3 && j===0 && this.group%2===0;
        const [hp,pace,damage,reach,tell,cool]=foes[type];
        const maxHp=Math.round(hp*(1+this.map*.08)*(boss?1.75:1+.047*(this.wave-1))*(elite?1.42:1));
        const e={...actor(loc.x,loc.z,angle(loc,this.p)),type,id:++this.id,elite,
          hp:maxHp,maxHp,guardPoints:guardByType[type]+(elite?6:0),damage:damage*(1+.09*this.map+.017*(this.wave-1))*(elite?1.2:1),
          pace:pace*(elite?1.22:1)*(1+this.map*.035),reach,tell,cool,wind:0,cd:.7+this.rand(),
          moveId:0,slow:0,stun:0,plan:null};
         if(type==='skeleton')e.weapon='Kiếm Xương';
         if(type==='hydra')e.heads=3;
         if(type==='chitauri')e.weapon='Thương mặt đồng';
         if(type==='ultron')e.weapon='Pháo Mắt bay';
        if(this.map===3){e.mark=null;e.markTime=0}
        this.enemies.push(e);
        if(this.left>0)this.left--;
      }
      this.group++;
    }
    closest(from=this.p){
      let found=null,d=Infinity;
      for(const e of this.enemies){
        const t=distance(e,from);
        if(e.hp>0&&t<d){found=e;d=t}
      }
      return found;
    }
    interrupt(e){
      if(!e.plan)return;
      for(const fx of this.effects)if(fx.owner===e.id)fx.life=0;
      e.plan=null; e.wind=0;
    }
    harm(e,amount,crit=false){
      if(!e||e.hp<=0)return;
      if(this.variant==='kiln'&&e.type==='boss'&&this.counter>0)amount*=1.65;
      if(e.fracture>0)amount*=1.25;
      if(this.map===3 && e.type==='boss' && this.counter>0)amount*=1.65;
      if(this.p.awake?.charm&&this.origin!=='pet'&&e.guardPoints>0)amount*=1+.03*this.p.awake.charm;
      const armor=Math.max(0,(e.guardPoints||0)-(this.origin==='pet'?0:this.p.penetration||0));
      const n=Math.round(amount*100/(100+armor));
      const report=this.report,actual=Math.min(e.hp,n);
      report.total+=actual;
      if(this.origin==='pet')report.petDamage+=actual;
      else if(arts[this.origin])report.skill[this.origin]=(report.skill[this.origin]||0)+actual;
      if(e.type==='boss'&&this.counter>0&&!this.counted&&this.origin!=='pet'&&actual){
        this.counted=true;report.counters++;
      }
      e.hp=Math.max(0,e.hp-n);e.hit=.18;
      this.effect('hit',e,.76,.36,crit?{amount:n,hostile:false,crit:true}:{amount:n,hostile:false});
      if(e.dummy){e.hp=e.maxHp;return}
      if(e.hp>0)return;
      this.interrupt(e);
      this.effect('death',e,e.type==='boss'?3:1,.48);
      this.lastFallen={x:e.x,z:e.z,wave:this.wave};
      if(e.type==='boss')this.bossFallen=this.lastFallen;
      if(this.p.awake?.neck&&this.ticks>=(this.p.neckReady||0)){
        this.p.neckReady=this.ticks+240;
        this.p.hp=Math.min(this.p.maxHp,this.p.hp+3*this.p.awake.neck);
      }
      this.kills++;
      if(e.type==='boss')this.bossXP=xpValue.boss;
      this.earned+=xpValue[e.type]+(e.elite?5:0);
      this.p.hp=Math.min(this.p.maxHp,this.p.hp+this.p.heal+2.35);
    }
    hurt(amount){
      const p=this.p;
      if(p.hp<=0)return;
      if(p.invuln>0){
        // A dash through an incoming hit can trigger each counter only once.
        // Idle invulnerability (spawn, revive, skill) never grants the bonus.
        if(p.dashing&&!p.dashCounter){
          p.dashCounter=true;
          if(p.awake?.helm)this.ward(p.awake.helm*7,3);
          if(p.talents?.reprisal)this.pulse('reprisal',p,3.1,p.atk*1.30);
          if(hasSet(p,1))this.pulse('reprisal',p,5,p.atk*1.6);
        }
        return;
      }
      if(p.reflect>0){this.origin='mirror';this.pulse('reprisal',p,5,p.atk*1.4);this.origin=null}
      if(p.talents?.resolve&&p.hp<p.maxHp*.45)amount*=.86;
      if(p.awake?.pants&&p.hp<p.maxHp*.4)amount*=1-.04*p.awake.pants;
      if(p.awake?.cape&&p.capeUntil>this.ticks)amount*=1-.03*p.awake.cape;
      let n=Math.max(1,Math.round(amount*(1-p.def)*100/(100+(p.armorPoints||0))));
      if(p.ward>0&&p.wardTime>0){
        const blocked=Math.min(p.ward,n);
        p.ward-=blocked;n-=blocked;
        if(!p.ward&&p.reflect>0){for(const e of this.enemies)if(distance(p,e)<5)this.pushFoe(e,2.5);p.reflect=0}
        this.effect('mirror',p,1.35,.27);
        if(!n){p.invuln=.34;return}
      }
      p.hp=Math.max(0,p.hp-n);
      p.hit=.18;p.invuln=.55;
      if(p.awake?.armor&&p.hp>0&&p.hp<p.maxHp*.65&&this.ticks>=(p.scaleReady||0)){
        this.ward(10*p.awake.armor,4);p.scaleReady=this.ticks+840;
        this.effect('mirror',p,1.2,.34);
      }
      if(p.hp>0&&hasSet(p,6)&&this.ticks>=(p.dragonReady||0)){
        this.ward(24,4);p.dragonReady=this.ticks+600;this.effect('mirror',p,1.35,.34);
      }
      if(p.hp>0&&p.petId==='fairPhoenix'&&p.hp<p.maxHp*.2&&!p.phoenixUsed&&this.pet){
        this.pet.cd=0;this.fairCompanion(p.petId);if(p.phoenixUsed)this.report.petUses++;
      }
      this.effect('hit',p,1.1,.37,{amount:n,hostile:true});
      if(!p.hp)this.state='lost';
    }
    shoot(from,yaw,speed,amount,opts={}){
      this.shots.push({...actor(from.x,from.z,yaw),id:++this.id,r:.27,speed,amount,life:1.8,
        origin:from===this.pet?"pet":this.origin,friendly:false,passed:[],...opts});
    }
    detonate(e,mark){
      if(e.mark!==mark||e.markTime<=0)return 0;
      e.mark=null;e.markTime=0;
      this.detonations++;
      const moon=mark==='moon';
      this.effect(moon?'storm':'ice',e,1.8,.42,{pair:true});
      return this.p.atk*(moon?(hasSet(this.p,3)?2.8:1.8):2);
    }
    pulse(type,from,r,amount,skill=null){
      const start=this.effects.length;
      const visual=this.effect(type,from,r,.46,skill?{skill,phase:'impact'}:{});
      for(const e of this.enemies)if(distance(from,e)<=r)this.harm(e,amount);
      if(skill)visual.hits=this.skillHits(start);
    }
    skillHits(start){
      const hits=[];
      for(let i=start;i<this.effects.length;i++){
        const f=this.effects[i];
        if(f.type==='hit'&&!f.hostile)hits.push({x:f.x,z:f.z,yaw:f.yaw});
      }
      return hits;
    }
    // A roll belongs to a swing (including its returning disc), never to the world RNG.
    rollBasic(){
      const p=this.p;
      if(!p.crit)return false;
      let x=p.critSeed;
      x^=x<<13;x^=x>>>17;x^=x<<5;p.critSeed=x>>>0;
      return p.critSeed/4294967296<p.crit/100;
    }
    weaponProc(e){
      const p=this.p,id=p.kitIds?.weapon||p.gearIds?.weapon;
      const trait=globalThis.TamGioi?.weaponTraits?.[id];
      if(!trait||!e||e.hp<=0)return;
      p.weaponTraitHits=(p.weaponTraitHits||0)+1;
      if(p.weaponTraitHits%trait.every||this.ticks<(p.weaponTraitReady||0))return;
      p.weaponTraitReady=this.ticks+trait.cooldown;
      const scale=1+.15*Math.min(5,p.weaponTraitRank||0),amount=trait.amount*scale;
      if(trait.proc==='ki')p.ki=Math.min(p.maxKi,p.ki+amount);
      else if(trait.proc==='ward'){this.ward(amount,trait.duration);this.effect('mirror',p,1.1,.28)}
      else if(trait.proc==='heal'){const healed=Math.min(p.maxHp-p.hp,p.maxHp*amount);p.hp+=healed;this.effect('heal',p,.72,.3,{amount:Math.round(healed)})}
      else if(trait.proc==='fracture'){e.fracture=Math.max(e.fracture||0,amount);this.effect('meteor',e,.95,.25)}
      else if(trait.proc==='burst')this.pulse('fire',e,trait.radius,p.atk*amount);
      else if(trait.proc==='tempo')for(const q of p.deck)q.cd=Math.max(0,q.cd-amount);
      else if(trait.proc==='pet'&&this.pet){this.pet.cd=Math.max(0,this.pet.cd-amount);if(this.pet.burstCd)this.pet.burstCd=Math.max(0,this.pet.burstCd-amount);this.effect('bloom',this.pet,.72,.25)}
      else if(trait.proc==='pet')p.ki=Math.min(p.maxKi,p.ki+3);
      else if(trait.proc==='echo'){this.harm(e,p.atk*amount);this.effect('echo',e,.9,.24)}
      else if(trait.proc==='slow'){e.slow=Math.max(e.slow||0,e.type==='boss'?.45:amount);this.effect('ice',e,.84,.24)}
    }
    normalHit(e,damage,crit=false,extra=0,weaponProc=false){
      if(!e||e.hp<=0)return;
      const p=this.p,now=this.ticks;
      if(p.awake){
        if(p.awake.ring&&e.hp>.75*e.maxHp)damage*=1+.04*p.awake.ring;
        if(p.awake.glove&&e.hp<.3*e.maxHp)damage*=1+.05*p.awake.glove;
        if(p.awake.weapon&&now>=(p.fourthReady||0)){
          p.fourthCount=(p.fourthCount||0)+1;
          if(p.fourthCount===4){
            p.fourthCount=0;p.fourthReady=now+60;
            extra+=.25*p.awake.weapon*p.atk;this.effect('moon',e,.84,.2);
          }
        }
      }
      if(p.sailUntil>now){damage*=1.55;p.sailUntil=0;this.effect('gale',e,1.3,.25)}
      if(p.cheerUntil>now&&now>=(p.cheerNext||0)){
        extra+=p.atk*.3;p.cheerNext=now+60;this.effect('bloom',e,.8,.24);
      }
      if(crit){
        damage*=(p.critDamage||150)/100;
        this.report.critHits=(this.report.critHits||0)+1;
        if(hasSet(p,4)&&now>=(p.tigerReady||0)){p.ki=Math.min(p.maxKi,p.ki+5);p.tigerReady=now+60}
      }
      const before=this.report.total;
      this.harm(e,damage+extra,crit);
      const actual=this.report.total-before;
      if(actual<=0)return;
      // Drain applies only to the actual basic hit, never to overkill, pet hits or the splash.
      if(p.lifeSteal||p.kiSteal){
        if(now>=(p.drainUntil||0)){
          p.drainUntil=now+60;p.hpBudget=.04*p.maxHp;p.kiBudget=10;
        }
        const life=Math.min(p.maxHp-p.hp,p.hpBudget,actual*(p.lifeSteal||0)/100);
        const ki=Math.min(p.maxKi-p.ki,p.kiBudget,actual*(p.kiSteal||0)/100);
        p.hp+=life;p.ki+=ki;p.hpBudget-=life;p.kiBudget-=ki;
        this.report.lifeStolen=(this.report.lifeStolen||0)+life;
        this.report.kiStolen=(this.report.kiStolen||0)+ki;
        if(life>=1&&now>=(p.drainFx||0)){this.effect('heal',p,.43,.25,{amount:Math.round(life)});p.drainFx=now+24}
      }
      if(weaponProc)this.weaponProc(e);
      if(p.blast&&now>=(p.blastReady||0)){
        p.blastReady=now+144;
        const start=this.report.total;
        this.pulse('fire',e,2.4,p.atk*p.blast/100);
        this.report.blastDamage=(this.report.blastDamage||0)+this.report.total-start;
        this.report.blasts=(this.report.blasts||0)+1;
      }
    }
    fairAttack(w,target,n,dmg,crit){
      const p=this.p,kind=w.family,third=n===2,reach=w.reach;
      const mark=(e)=>{if(e.hp>0){e.mark='moon';e.markTime=4}};
      const fire=(yaw,speed,opts={},factor=1)=>this.shoot(p,yaw,speed,dmg*factor,{friendly:true,basic:true,kind,crit,third,life:reach/speed,...opts});
      const arc=(rad=.22)=>this.effect('slash',p,Math.min(reach,4.2),rad,{combo:n+1});
      const line=(length,width)=>this.effect('thread',p,width,.21,{length,kind});
      const near=(at,r,except)=>{let best,dist=r;for(const e of this.enemies)if(e!==except&&e.hp>0){
        const d=distance(at,e);if(d<=dist){best=e;dist=d}
      }return best};
      switch(kind){
        case 'disc':
          fire(p.yaw,17,{pierce:99,r:.38,travel:reach});return;
        case 'lamp':{
          const other=near(p,reach,target);
          if(!target){fire(p.yaw,13);return}
          fire(p.yaw-.18,13,{track:target.id,life:1.12,primary:true});
          fire(p.yaw+.18,13,{track:(other||target).id,life:1.12},other?1:.6);return;
        }
        case 'bow':
          fire(p.yaw,26,{pierce:2});
          if(p.splitArrow){p.splitArrow=false;for(const side of [-1,1])fire(p.yaw+side*.29,26,{pierce:2},.64)}
          return;
        case 'crossbow':
          p.bolts=((p.bolts||0)+1)%3;
          fire(p.yaw,24,{pin:!p.bolts});return;
        case 'crystal':case 'book':case 'bamboo':case 'lute':
          fire(p.yaw,kind==='bamboo'?15:19,{r:kind==='bamboo'?.39:.29});return;
        case 'brush':
          fire(p.yaw,20,{pierce:2});
          if(third){
            const f={ink:true,x:p.x,z:p.z,yaw:p.yaw,length:reach,r:.75,life:180,seen:[]};
            this.fields.push(f);this.effect('inkPath',f,f.r,3,{length:reach});
          }
          return;
        case 'whip':case 'spear':line(reach,.9);break;
        case 'fan':this.effect('gale',p,reach,.33,{fan:true,fold:third});break;
        case 'umbrella':this.effect('parasol',p,reach,.28);break;
        case 'maul':if(third)this.effect('meteor',target||point(p,p.yaw,reach*.6),3,.33);else arc();break;
        case 'saber':if(third)line(reach,.84);else arc();break;
        case 'duals':p.dualLeft=!p.dualLeft;arc(.16);break;
        default:arc();
      }
      const sx=Math.sin(p.yaw),sz=Math.cos(p.yaw);
      const impact=kind==='maul'&&third?(target?{x:target.x,z:target.z}:point(p,p.yaw,reach*.6)):null;
      let chain=false;
      for(const e of this.enemies){
        if(e.hp<=0)continue;
        const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);
        const front=dx*sx+dz*sz,side=Math.abs(dx*sz-dz*sx),pad=e.type==='boss'?.85:0;
        if(impact){if(distance(impact,e)>3+pad)continue}
        else{
          if(d>reach+pad)continue;
          if(kind==='whip'||kind==='spear'||kind==='saber'&&third){
            if(front<0||side>.9+pad)continue;
          }else if(kind==='claw'||kind==='duals'){
            if(e!==target)continue;
          }else if(kind!=='umbrella'&&!(kind==='axe'&&third)&&front<(kind==='scythe'?0:kind==='buckler'?.17:.38)*d)continue;
        }
        let hit=dmg,extra=0;
        if(kind==='spear'&&d>=4)hit*=1.4;
        if(kind==='axe'&&e.hp<e.maxHp*.35)hit*=1.35;
        if(kind==='duals'){
          p.dualHits=p.dualTarget===e.id?(p.dualHits||0)+1:1;p.dualTarget=e.id;
          if(p.dualHits===4){p.dualHits=0;extra+=p.atk*.9;this.effect('fire',e,1,.25)}
        }
        this.normalHit(e,hit,crit,extra,true);
        if(kind==='maul'&&third&&e.type!=='boss'&&e.hp>0){this.interrupt(e);e.stun=Math.max(e.stun,.3)}
        if(kind==='buckler'&&third&&e.hp>0){e.fracture=3;this.pushFoe(e,1.6)}
        if(kind==='saber'&&third)mark(e);
        if(kind==='whip'){
          if(!chain&&e===target){
            const other=near(e,3,e);chain=true;
            if(other){this.normalHit(other,dmg*.55,crit);this.effect('thread',{x:e.x,z:e.z,yaw:angle(e,other)},.2,.18,{length:distance(e,other),kind})}
          }
          if(third&&e.hp>0)this.pushFoe(e,-Math.max(0,d-1.5));
        }
        if(kind==='fan'&&e.hp>0)this.pushFoe(e,third?-Math.max(0,d-1.75):1.45);
        if(kind==='scythe'&&e.hp<=0&&e.type!=='boss'&&this.ticks>=(p.reapReady||0)){
          p.hp=Math.min(p.maxHp,p.hp+5);p.reapReady=this.ticks+120;this.effect('heal',p,.66,.3,{amount:5});
        }
        if(kind==='claw'){
          p.clawHits=(p.clawHits||0)+1;
          if(p.clawHits>=6){p.clawHits=0;e.fracture=3;this.effect('reprisal',e,1,.28)}
        }
      }
    }
    fairImpact(s,e){
      const p=this.p,kind=s.kind;
      this.normalHit(e,s.amount,s.crit,0,true);
      if(kind==='disc'&&!s.returning&&e.hp>0){e.mark='moon';e.markTime=4}
      if(kind==='lamp'&&s.primary&&s.third){
        p.hp=Math.min(p.maxHp,p.hp+6);this.effect('heal',p,.6,.3,{amount:6});
      }
      if(kind==='crossbow'&&s.pin&&e.type!=='boss')e.root=Math.max(e.root||0,1);
      if(kind==='crystal'&&s.third){
        this.effect('ice',e,2.8,.5);
        for(const q of this.enemies)if(q.hp>0&&distance(e,q)<=2.8){q.mark='frost';q.markTime=4;q.slow=2}
        this.fields.push({chillZone:true,x:e.x,z:e.z,r:2.8,life:120});
      }
      if(kind==='book'){
        p.pageHits=((p.pageHits||0)+1)%3;
        if(!p.pageHits)this.fields.push({star:true,x:p.x,z:p.z,life:240,phase:this.ticks*.07,dmg:p.atk*.95});
      }
      if(kind==='lute'&&s.third){
        this.fields.push({x:e.x,z:e.z,r:2.5,dmg:p.atk*.75,wait:36,count:1,pose:'echo'});
        this.effect('echo',e,2.5,.38);
      }
      if(kind==='bamboo'){
        this.effect('fire',e,2,.32);
        for(const q of this.enemies)if(q!==e&&q.hp>0&&distance(e,q)<=2)this.normalHit(q,s.amount*.55,s.crit);
      }
    }
    fairField(f){
      if(f.star){
        const a=f.phase+(240-f.life)*.085;
        f.x=this.p.x+1.35*Math.cos(a);f.z=this.p.z+1.35*Math.sin(a);
        for(const e of this.enemies)if(e.hp>0&&distance(f,e)<(e.type==='boss'?1.72:.97)){
          this.harm(e,f.dmg);this.effect('storm',f,1,.2);return false
        }
      }else if(f.ink){
        for(const e of this.enemies)if(e.type!=='boss'&&e.hp>0&&!f.seen.includes(e.id)&&this.lineHit(f,e,.22)){
          f.seen.push(e.id);e.root=Math.max(e.root||0,1);
        }
      }else if(f.chillZone){
        for(const e of this.enemies)if(e.hp>0&&distance(e,f)<=f.r)e.slow=Math.max(e.slow,.12);
      }
      return --f.life>0;
    }
    attack(target){
      const p=this.p, w=p.style||weapons[p.weapon];
      const n=p.attackCd<-.68?0:p.combo%3;
      p.combo=n+1; p.swing=1; p.attackCd=w.cd[n]*p.haste*(hasSet(p,0)?.85:1)*(p.drum>0?.65:1)/(p.swiftUntil>this.ticks?1.25:1);
      const crit=this.rollBasic();
      if(target)p.yaw=angle(p,target);
      const damage=p.atk*(1+.18*(p.edge||0))*(p.focus>0?1.35:1)*w.power[n]*(n===2&&p.talents?.pounce?1.28:1);
      const family=w.family;
      if(n===2&&hasSet(p,2))this.fields.push({x:p.x,z:p.z,r:4,pose:'fire',mine:true,life:420,dmg:p.atk*2,count:1});
      if(w.fair)this.fairAttack(w,target,n,damage,crit);
      else if(family==='fan'){
        this.effect('gale',p,w.reach,.35,{fan:true,fold:n!==2});
        for(const e of this.enemies)if(distance(p,e)<=w.reach&&Math.cos(angle(p,e)-p.yaw)>.35){
        this.normalHit(e,damage*.92,crit,0,true);this.pushFoe(e,n===2?2:-1);
        }
      }else if(p.weapon==='staff'){
        if(n===2&&family==='staff'&&target){
          this.effect('ice',target,3,.5);
          for(const e of this.enemies)if(distance(target,e)<=3)e.slow=2;
        }
        this.shoot(p,p.yaw,19,damage,{friendly:true,ordinary:true,weaponProc:true,crit,pierce:w.family==='bow'?2:n===2?3:1,splash:w.family==='fan'?2:0,life:.57});
      }else{
        this.effect('slash',p,w.reach,Math.min(.29,p.attackCd*.96),{combo:n+1});
        const hammer=p.weapon==='hammer';
        for(const e of this.enemies){
          if(e.hp<=0 || distance(p,e)>w.reach+(e.type==='boss' ? .85 : 0))continue;
          if(n!==2 && Math.cos(angle(p,e)-p.yaw)<(hammer?-.23:.18))continue;
          const extra=hammer ? this.detonate(e,'frost') : 0;
          this.normalHit(e,damage*(family==="spear"&&distance(p,e)>2.4?1.4:1)*(target===e ? 1 : hammer ? .74 : .57),crit,extra,true);
          if(!hammer&&family!=="spear" && e.hp>0){e.mark='moon';e.markTime=4}
          if(hammer && n===2 && e.type!=='boss')e.stun=Math.max(e.stun,.23);
          if(hammer&&n===2)e.fracture=3;
        }
      }
      if(target)p.ki=Math.min(p.maxKi,p.ki+(p.weapon==='hammer'?3:1.9)+(p.talents?.kiweave?3:0));
    }
ward(n,t=5){
      this.p.ward=Math.max(this.p.ward||0,n);
      this.p.wardTime=Math.max(this.p.wardTime||0,t);
    }
    pushFoe(e,meters){
      if(e.type==='boss')return;
      const loc=point(e,angle(this.p,e),meters);
      if(this.routeVersion===1)W.trim(this,e,loc,.53);
      e.x=loc.x;e.z=loc.z;this.foeLimit(e,15.7);
    }
    petCooldown(){
      return this.p.petId==='fox'?this.pet?.burstCd||0:this.pet?.cd||0;
    }
    // One record per pet. Its point of contact stays in world space while the pet follows.
    signalPet(at,mode='cast'){
      const h=this.pet;
      h.swing=1;
      h.signal={tick:this.ticks,x:at.x,z:at.z,yaw:h.yaw,mode};
    }
    tickArts(){
      const p=this.p;
      for(const slot of p.deck)slot.cd=Math.max(0,slot.cd-dt);
      for(const id of ['boost','scout','chill','focus','drum','reflect'])if(p[id]>0)p[id]=Math.max(0,p[id]-dt);
      for(const e of this.enemies){
        for(const id of ['fracture','weak','root'])if(e[id]>0)e[id]-=dt;
        if(e.markTime>0&&(e.markTime-=dt)<=1e-9){e.markTime=0;e.mark=null}
      }
      for(let i=this.fields.length-1;i>=0;i--){
        const f=this.fields[i],e=f.target?this.enemies.find(q=>q.id===f.target):null;
        if(f.star||f.ink||f.chillZone){if(!this.fairField(f))this.fields.splice(i,1);continue}
        const at=f.follow?p:e||f;
        if(f.target&&!e&&f.single){this.fields.splice(i,1);continue}
        if(e){f.x=e.x;f.z=e.z}
        if(f.mine){
          if(--f.life<=0){this.fields.splice(i,1);continue}
          if(!this.enemies.some(q=>distance(f,q)<=f.r))continue;
        }else if(--f.wait>0)continue;
        this.origin=f.source;
        if(f.single)this.harm(e,f.dmg);
        else this.pulse(f.pose,at,f.r,f.dmg,arts[f.skill||f.source]?(f.skill||f.source):null);
        this.origin=null;
        if(f.heal&&distance(p,at)<=f.r)p.hp=Math.min(p.maxHp,p.hp+6);
        if(f.ki&&distance(p,at)<=f.r)p.ki=Math.min(p.maxKi,p.ki+6);
        f.wait=60;
        if(--f.count<=0)this.fields.splice(i,1);
      }
    }
    skillCost(slot){
      const p=this.p,discount=p.awake?.skill&&this.ticks>=(p.refundReady||0)?p.awake.skill*2:0;
      return Math.max(1,arts[slot.id].ki-(slot.cheaper||0)-discount);
    }
    skillDelay(slot){return arts[slot.id].cd*.92**(slot.faster||0)}
    clearSkillInput(){this.skillBuffer=0;aimedInput.delete(this)}
    // Use the same unobstructed length for the sight and release, even on a narrow bridge.
    bombReach(at,aim,r){
      if(!Number.isFinite(aim?.yaw))return 0;
      const d=r*clamp(Number.isFinite(aim.power)?aim.power:1,0,1);
      if(!d||!W||this.routeVersion!==1)return d;
      return distance(at,W.trim(this,at,point(at,aim.yaw,d),.27));
    }
    // Preview and release resolve the same world-space radius, line or target cone.
    skillPlan(a,aim){
      const p=this.p,k=a.key,manual=a.aim&&Number.isFinite(aim?.yaw);
      if(k==='mine'){
        const yaw=manual?aim.yaw:p.yaw;
        return {pool:[],all:[],first:manual?point(p,yaw,this.bombReach(p,aim,a.r)):p,yaw,rotation:yaw,half:aimHalf};
      }
      const all=this.enemies.filter(e=>e.hp>0&&distance(p,e)<=a.r).sort((e,f)=>distance(p,e)-distance(p,f));
      const pool=manual&&a.aim==='target'?all.filter(e=>Math.cos(angle(p,e)-aim.yaw)>=Math.cos(aimHalf)):all;
      let first=pool[0];
      if(first){
        if(k==='ambush')first=pool.find(e=>e.type==='archer')||pool.at(-1);
        if(k==='silk')first=pool.at(-1);
        if(k==='execute')first=pool.reduce((x,y)=>x.hp<y.hp?x:y);
        if(k==='hunt')first=pool.reduce((x,y)=>x.hp>y.hp?x:y);
      }
      let yaw=manual?aim.yaw:p.yaw;
      if(manual&&a.aim==='rear')yaw+=Math.PI;
      if(first&&k!=='crescent'&&(!manual||a.aim==='target'))yaw=angle(p,manual?first:pool[0]);
      if(manual&&a.aim==='ground')first=point(p,yaw,a.r*clamp(Number.isFinite(aim.power)?aim.power:1,0,1));
      const rotation=a.aim==='cross'&&!manual?0:yaw;
      return {pool,all,first,yaw,rotation,half:aimHalf};
    }
    cast(slot=this.p.deck[0],aim=null){
      const p=this.p,a=arts[slot.id],k=a.key;
      const {pool,all,first,yaw,rotation}=this.skillPlan(a,aim);
      if(!first&&(a.aim==='ground'||a.aim==='target'&&(k!=='focus'||aim))){
        this.effect('noTarget',p,0,.05);return false;
      }
      this.origin=k;
      p.skill=k;p.cast=1;
      const cost=this.skillCost(slot);
      if(cost<Math.max(1,a.ki-(slot.cheaper||0)))p.refundReady=this.ticks+240;
      p.ki-=cost;slot.cd=this.skillDelay(slot);p.skillCd=slot.cd;
      p.invuln=Math.max(.15,p.invuln);
      if(hasSet(p,5)&&this.ticks>=(p.cloudReady||0)){
        if(this.pet&&petSkills[p.petId]&&this.petCooldown()>0){
          const key=p.petId==='fox'?'burstCd':'cd';
          this.pet[key]=Math.max(0,this.pet[key]-1.5);
        }else p.ki=Math.min(p.maxKi,p.ki+6);
        p.cloudReady=this.ticks+240;this.effect('bloom',p,1,.24);
      }
      const dmg=p.atk*p.bonus*a.power*(1+.2*(slot.rank-1));
      p.yaw=yaw;
      const launch={x:p.x,z:p.z,yaw},visualStart=this.effects.length;
      const hit=(e,n=1,extra=0)=>this.harm(e,dmg*n+extra*p.atk);
      const dot=(e,count,factor)=>this.fields.push({source:k,target:e.id,single:true,burn:k==='fire',wait:60,dmg:p.atk*factor,count});
      const area=(at,r,opts)=>this.fields.push({source:k,skill:k,x:at.x,z:at.z,r,pose:a.pose,dmg,wait:60,count:1,...opts});
      const mark=(e,id)=>{e.mark=id;e.markTime=4};
      const stop=e=>{if(e.type!=='boss'){this.interrupt(e);e.stun=1}};
      const line=e=>Math.abs(Math.sin(angle(p,e)-p.yaw)*distance(p,e))<=1&&Math.cos(angle(p,e)-p.yaw)>=0;
      switch(k){
        case 'meteor':case 'snare':
          if(first){
            this.pulse(a.pose,first,3,dmg,k);
            if(k==='snare')for(const e of this.enemies)if(e.type!=='boss'&&distance(e,first)<=3)e.root=2;
          }break;
        case 'fork':{
          let e=first;
          for(let j=0;e&&j<4;j++){
            hit(e);this.effect('storm',e,.85,.3);
            // Only the first bolt is aimed. Secondary arcs may jump outside the cone.
            all.splice(all.indexOf(e),1);
            e=all.find(q=>distance(q,e)<=4);
          }break;
        }
        case 'execute':hit(first,first.hp<first.maxHp*.35?2:1);break;
        case 'venom':if(first){hit(first);dot(first,6,.7)}break;
        case 'ambush':hit(first);break;
        case 'mine':{
          // A timed charge uses the ordinary one-shot field clock. Old mines
          // and the gear proc keep their original proximity trigger and expiry.
          const fuse=72;
          area(first,a.r,{fuse,wait:fuse});
          this.effect('fire',first,a.r,.31,{skill:k,phase:'place'});
          break;
        }
        case 'lotus':case 'altar':case 'orbit':
          area(p,a.r,{count:k==='lotus'?3:4,heal:k==='lotus',ki:k==='altar',follow:k==='orbit',wait:1});
          this.effect(a.pose,p,a.r,.35,{skill:k,phase:'place'});break;
        case 'hunt':hit(first,first.elite||first.type==='boss'?1.6:1);break;
        case 'charge':if(first)hit(first,1+.01*p.ki);break;
        case 'brand':if(first){hit(first);area(first,3,{target:first.id,wait:120})}break;
        case 'twin':if(first){hit(first);hit(pool[1]||first)}break;
        case 'focus':if(first)hit(first);p.focus=4;break;
        case 'back':if(first)hit(first,Math.cos(angle(first,p)-first.yaw)<0?2:1);break;
        case 'beacon':for(const e of pool.slice(0,3)){hit(e);mark(e,'moon')}break;
        case 'bladefall':for(const e of pool.slice(0,3))this.pulse(a.pose,e,2,dmg,k);break;
        case 'silk':hit(first);this.pushFoe(first,1.5-distance(p,first));break;
        default:
          if(k==='mirror'){this.ward(45,4);p.reflect=4}
          if(k==='shield'&&pool.length)this.ward(Math.min(60,pool.length*12));
          if(k==='bane'){
            let n=0;
            this.shots=this.shots.filter(q=>{if(q.friendly||distance(q,p)>a.r)return true;n++;return false});
            if(n)this.ward(8*n);
          }
          if(k==='rescue'&&p.hp<p.maxHp*.5)p.hp+=p.maxHp*.18;
          if(k==='veil'){
            p.invuln=1.2;
            const dest=point(p,p.yaw,2);
            if(W)W.keep(this.map,dest);else this.arenaLimit(dest);
            p.x=dest.x;p.z=dest.z;
          }
          if(k==='siphon')p.ki=Math.min(p.maxKi,p.ki+Math.min(28,pool.length*7));
          if(k==='echo')area(p,a.r,{});
          if(k==='bloom'&&first)p.hp=Math.min(p.maxHp,p.hp+28);
          let refunded=false,cometHit=false;
          for(const e of pool){
            const d=distance(p,e),c=Math.cos(angle(p,e)-p.yaw);
            if(['rail','lance','frost','comet'].includes(k)&&!line(e))continue;
            if(k==='fan'&&c<Math.SQRT1_2||k==='moon'&&c<0||k==='crescent'&&c>=0||k==='nova'&&d<3)continue;
            if(k==='cross'){
              const x=e.x-p.x,z=e.z-p.z,u=Math.sin(rotation),v=Math.cos(rotation);
              if(Math.min(Math.abs(x*v-z*u),Math.abs(x*u+z*v))>1)continue;
            }
            const pair=k==='storm'?this.detonate(e,'moon'):k==='shard'?this.detonate(e,'frost'):0;
            const mult=k==='oath'?2-p.hp/p.maxHp:k==='snow'?1+Math.min(5,pool.length)*.2:
              (k==='crush'&&e.fracture>0||k==='clap'&&e.plan||k==='lance'&&d>=5)?2:1;
            if(k==='spark'&&this.fields.some(f=>f.burn&&f.target===e.id)){
              for(const q of this.enemies)if(q!==e&&distance(e,q)<=2)dot(q,3,.4);
            }
            hit(e,mult,(pair/p.atk)+(k==='tide'&&e.slow>0?2.5:0));
            if(k==='crescent'&&!refunded){p.ki=Math.min(p.maxKi,p.ki+5);refunded=true}
            if(k==='storm'||k==='clap'&&e.plan||k==='shard'&&pair)stop(e);
            if(k==='fracture')e.fracture=5;
            if(k==='crush')e.fracture=0;
            if(k==='comet'&&!cometHit){e.fracture=3;cometHit=true}
            if(k==='ice'||k==='frost'){mark(e,'frost');e.slow=k==='ice'?4:2}
            if(k==='moon')mark(e,'moon');
            if(k==='fire')dot(e,3,.4);
            if(k==='tide')e.slow=3;
            if(k==='fan'||k==='roar')e.weak=k==='roar'?5:4;
            if(k==='push'&&e.type!=='boss'){this.interrupt(e);this.pushFoe(e,3)}
            if(k==='gale')this.pushFoe(e,-Math.max(0,d-1.5));
          }
      }
      if(!['meteor','snare','bladefall','mine','altar','lotus','orbit'].includes(k)){
        const visual=this.effect(a.pose,launch,a.r,.42,{skill:k,phase:'cast',hits:this.skillHits(visualStart)});
        if(k==='cross'&&aim)visual.aimed=true;
        if(k==='veil'){visual.endX=p.x;visual.endZ=p.z}
      }
      this.origin=null;
    }

    control(input){
      const p=this.p;
      previous(p);
      if(p.wardTime>0){p.wardTime=Math.max(0,p.wardTime-dt);if(!p.wardTime)p.ward=0}
      let dashFinished=false;
      for(const key of ['skillCd','dashCd','hit','invuln'])p[key]=Math.max(0,p[key]-dt);
      p.swing=Math.max(0,p.swing-dt/.33);
      p.cast=Math.max(0,p.cast-dt/.49);
      p.attackCd-=dt;
      if(p.attackCd<-.68)p.combo=0;
      const target=this.closest(),d=target?distance(p,target):Infinity;
      const reach=(p.style||weapons[p.weapon]).reach+(target?.type==='boss' ? .85 : 0);
      let dx=input.x||0,dz=input.z||0;
      const norm=Math.hypot(dx,dz);
      if(norm>1){dx/=norm;dz/=norm}
      this.skillBuffer=input.skill ? .22 : Math.max(0,this.skillBuffer-dt);
      if(input.skill){
        this.queued=input.slot??0;
        if(Number.isFinite(input.aim?.yaw))aimedInput.set(this,{yaw:input.aim.yaw,power:input.aim.power});
        else aimedInput.delete(this);
      }else if(!this.skillBuffer)aimedInput.delete(this);
      const slot=(this.queued||0)<p.deck.length?p.deck[this.queued||0]:null;
      this.dashBuffer=input.dash ? .16 : Math.max(0,this.dashBuffer-dt);
      if(this.dashBuffer>0 && !p.dashCd){
        this.dashBuffer=0;
        if(norm>.1)p.yaw=Math.atan2(dx,dz);
        p.dashCd=p.dashDelay;p.dashTime=.24;p.invuln=.38;p.dashCounter=false;
        if(p.awake?.boot)p.ki=Math.min(p.maxKi,p.ki+p.awake.boot*2);
        if(p.awake?.cape)p.capeUntil=this.ticks+120;
        if(hasSet(p,7))p.sailUntil=this.ticks+120;
        if(p.style?.fair&&p.style.family==='bow')p.splitArrow=true;
        this.effect('dash',p,1.1,.28);
      }
      p.dashing=p.dashTime>0;
      if(p.dashing){
        p.vx=17*Math.sin(p.yaw);p.vz=17*Math.cos(p.yaw);
        p.dashTime-=dt;
        if(p.dashTime<=0){p.vx*=.21;p.vz*=.21;dashFinished=true}
      }else{
        const fighting=!!input.attack;
        const autoClose=fighting && norm<.1 && !input.steering;
        if(autoClose && this.routeVersion===1 &&
           (this.rally||W.nearZone(this.map,p.x,p.z)!==this.routeZone&&
            (!(this.routeVisited&(1<<this.routeZone))||!target||d>reach+1.5||!W.reachable(this,p,target)))){
          const q=globalThis.SecretTrail?.leave(this,waypoint)?waypoint:W.guide(this.map,p,this.routeZone,waypoint,false);
          const length=distance(p,q),v=clamp(length*1.4,0,1)/Math.max(.01,length);
          dx=(q.x-p.x)*v;dz=(q.z-p.z)*v;
        }else if(autoClose && target){
          // Giữ đánh để tự áp sát. Di chuyển tay luôn được ưu tiên.
          const v=clamp((d-reach*.73)*1.7,0,1)/Math.max(d,.01);
          dx=(target.x-p.x)*v;dz=(target.z-p.z)*v;
        }
        if(fighting&&d<=reach)p.yaw=angle(p,target);
        else if(norm>.1 || Math.abs(dx)+Math.abs(dz)>.1)p.yaw=Math.atan2(dx,dz);
        const speed=p.move*(p.boost>0?1.4:1)*(p.chill>0?.65:1);
        // Pivot off the planted foot. Lose only sideways/backward momentum,
        // without changing forward acceleration, top speed or attack timing.
        if(norm>.1 && (fighting || p.swing>0)){
          const inv=1/Math.min(1,norm),ux=dx*inv,uz=dz*inv;
          const forward=Math.max(0,p.vx*ux+p.vz*uz);
          p.vx+=(ux*forward-p.vx)*.52;
          p.vz+=(uz*forward-p.vz)*.52;
        }
        p.vx=approach(p.vx,dx*speed,dt*36);
        p.vz=approach(p.vz,dz*speed,dt*36);
        if(this.skillBuffer>0 && slot && slot.cd<=0 && p.ki>=this.skillCost(slot) && p.cast<.65){
          const aim=aimedInput.get(this);
          this.clearSkillInput();this.cast(slot,aim);

        }else if(fighting && !this.rally && p.attackCd<=0 && (d<=reach || norm>.1 || !target))this.attack(d<=reach?target:null);
      }
      p.speed=clamp(Math.hypot(p.vx,p.vz)/p.move,0,1);
      p.x+=p.vx*dt;p.z+=p.vz*dt;
      if(this.routeVersion===1){if(!globalThis.SecretTrail?.keep(this,p))W.keep(this.map,p)}
      else this.arenaLimit(p,16.55);
      if(dashFinished&&p.talents?.ripple)this.pulse('ripple',p,2.8,p.atk*1.05);
      p.ki=Math.min(p.maxKi,p.ki+dt*1.8);
    }
    // Conditional helpers keep their charge until the player can benefit.
    fairCompanion(id){
      const p=this.p,pet=this.pet,now=this.ticks;
      if(pet.cd>0||this.state!=='fight'||p.hp<=0)return;
      const target=this.closest(pet),inReach=target&&distance(pet,target)<=10;
      if(target)pet.yaw=angle(pet,target);
      const cool=fairPets[fairPetIndex[id]][4];
      let at=pet,fx='bloom',r=1.12;
      const valid=e=>e.hp>0&&distance(pet,e)<=10;
      const victim=rank=>{
        let best=null;
        for(const e of this.enemies)if(valid(e)&&(!best||rank(e)>rank(best)))best=e;
        return best;
      };
      switch(id){
        case 'fairBun':
          if(p.hp>=p.maxHp)return;
          r=Math.min(12,p.maxHp-p.hp);p.hp+=r;
          this.effect('heal',p,.55,.32,{amount:Math.ceil(r)});r=1.2;break;
        case 'fairMoth':
          if(!inReach)return;at=target;fx='ice';r=2.8;
          for(const e of this.enemies)if(e.hp>0&&distance(e,at)<=r){e.mark='frost';e.markTime=4;e.slow=Math.max(2,e.slow)}
          break;
        case 'fairQuill':{
          if(!inReach||distance(pet,target)>6.5)return;
          const volley=++this.id;
          for(let i=0;i<6;i++)this.shoot(pet,pet.yaw+i*tau/6,14,p.atk*.45,{friendly:true,volley,life:.48,quill:true});
          fx='reprisal';break;
        }
        case 'fairGecko':{
          const e=victim(q=>(q.type==='boss'?100:q.elite?50:0)-distance(q,pet));
          if(!e)return;
          this.fields.push({target:e.id,source:'pet',single:true,dmg:p.atk*.35,wait:60,count:4});
          at=e;fx='venom';break;
        }
        case 'fairPanda':{
          let blocked=0;
          for(const shot of this.shots)if(!shot.friendly&&shot.life>0&&distance(p,shot)<=3&&blocked<3){shot.life=0;blocked++}
          if(!blocked)return;
          this.report.blocked=(this.report.blocked||0)+blocked;
          at=p;r=3;fx='mirror';break;
        }
        case 'fairSwift':
          if(!target||distance(p,target)>(p.style||weapons[p.weapon]).reach+(target.type==='boss'?.85:0))return;
          p.swiftUntil=now+180;fx='gale';break;
        case 'fairSprig':{
          if(!inReach)return;
          let n=0;
          for(const e of this.enemies)if(valid(e)){
            if(e.type==='boss')e.sapUntil=now+120;
            else if(n<3){e.root=Math.max(1.5,e.root||0);n++}
            else continue;
            this.effect('bloom',e,.74,.36,{petSeal:id});
          }
          break;
        }
        case 'fairKoi':{
          const slot=p.deck.reduce((a,c)=>c.cd>a.cd?c:a);
          if(slot.cd<=0)return;slot.cd=Math.max(0,slot.cd-1.5);p.skillCd=p.deck[0].cd;fx='ice';break;
        }
        case 'fairDragon':
          if(!inReach)return;
          for(const e of this.enemies)if(valid(e)&&Math.cos(angle(pet,e)-pet.yaw)>.56){
            this.fields.push({burn:true,target:e.id,source:'pet',single:true,dmg:p.atk*.4,wait:60,count:3});
            this.effect('fire',e,.72,.44,{petSeal:id,breath:true,fromX:pet.x,fromZ:pet.z});
          }
          fx='fire';break;
        case 'fairPup':
          if(this.secretTrail?.claimed||this.training)return;
          p.scout=5;fx='ripple';break;
        case 'fairPinkbat':
          if(!inReach)return;
          this.shoot(pet,pet.yaw,18,p.atk*.8,{friendly:true,track:target.id,kind:'pinkbat',life:1.15});fx='moon';break;
        case 'fairBee':
          if(p.ki>=p.maxKi*.5)return;
          p.ki=Math.min(p.maxKi,p.ki+10);fx='storm';break;
        case 'fairSquid':{
          let n=0;
          for(const e of this.enemies)if(e.type==='archer'&&valid(e)&&n++<3){
            this.interrupt(e);e.stun=Math.max(e.stun,2);this.effect('venom',e,.87,.35,{petSeal:id})
          }
          if(!n)return;fx='venom';break;
        }
        case 'fairSeal':
          if(!inReach)return;
          if(target.type==='boss'){target.mark='frost';target.markTime=4}
          else{this.interrupt(target);target.stun=Math.max(target.stun,1.5)}
          at=target;fx='ice';break;
        case 'fairPotcrab':
          at=victim(e=>e.hp);
          if(!at)return;
          at.fracture=Math.max(at.fracture||0,3);fx='meteor';break;
        case 'fairRam':
          if(!target||distance(p,target)>4)return;
          if(target.type==='boss'){this.origin='pet';this.harm(target,p.atk*1.1);this.origin=null}
          else this.pushFoe(target,2);
          at=target;fx='gale';break;
        case 'fairPhoenix':
          if(p.phoenixUsed||p.hp>=p.maxHp*.2)return;
          p.phoenixUsed=true;this.ward(45+(p.phoenixPower||0),5);fx='fire';at=p;r=1.6;break;
        case 'fairOtter':return; // triggered by the world drops, including secret-trail rewards
        case 'fairFrog':
          if(!inReach)return;
          p.cheerUntil=now+180;p.cheerNext=now;fx='echo';break;
        case 'fairGhost':{
          const decoy=point(p,p.yaw+Math.PI/2,2.7);
          if(this.routeVersion===1)W.keep(this.map,decoy);else this.arenaLimit(decoy,15);
          let n=0;
          for(const e of this.enemies)if(e.type!=='boss'&&valid(e)&&n<4){
            e.lureUntil=now+120;n++;
          }
          if(!n)return;
          this.decoy={x:decoy.x,z:decoy.z,until:now+120};fx='veil';at=decoy;break;
        }
        default:return;
      }
      pet.cd=id==='fairPhoenix'?601:cool;this.signalPet(at);
      if(id!=='fairDragon')this.effect(fx,at,r,.42,{petSeal:id});
    }
    gatherDrop(at,count){
      const h=this.pet;
      if(!h||this.p.petId!=='fairOtter'||h.cd>0||!count||distance(this.p,at)>1.35)return 0;
      const n=Math.min(count,5);
      h.cd=4*.88**(this.p.petRank||0);h.yaw=angle(h,at);this.signalPet(at);
      this.report.petUses++;
      this.report.fetched=(this.report.fetched||0)+n;
      this.effect('ripple',at,.96,.36,{petSeal:'fairOtter'});
      return n;
    }
    followPet(pet){
      previous(pet);
      const loc=point(this.p,this.p.yaw+2.34,1.65);
      pet.x+=(loc.x-pet.x)*.096; pet.z+=(loc.z-pet.z)*.096;
      if(this.routeVersion===1){if(!globalThis.SecretTrail?.keep(this,pet,.25))W.keep(this.map,pet,.25)}else confine(pet,16.8);
      pet.cd=Math.max(0,pet.cd-dt);pet.swing=Math.max(0,pet.swing-dt/.32);
    }
    // Players can still walk and collect after a win. Keep the fight clock,
    // cooldowns, damage and spawn schedule frozen at the winning tick.
    walkLoot(dx,dz){
      if(!this.collecting)return;
      this.lootTicks++;
      const p=this.p;
      previous(p);
      if(Math.hypot(dx,dz)>.1)p.yaw=Math.atan2(dx,dz);
      p.vx=approach(p.vx,dx*p.move,dt*36);p.vz=approach(p.vz,dz*p.move,dt*36);
      p.speed=clamp(Math.hypot(p.vx,p.vz)/p.move,0,1);
      p.x+=p.vx*dt;p.z+=p.vz*dt;
      if(!globalThis.SecretTrail?.keep(this,p))W.keep(this.map,p);
      p.swing=Math.max(0,p.swing-dt/.33);p.cast=Math.max(0,p.cast-dt/.49);p.hit=Math.max(0,p.hit-dt);
      if(this.pet)this.followPet(this.pet);
      for(const fx of this.effects)fx.life-=dt;
      if(this.effects.length)this.effects=this.effects.filter(fx=>fx.life>0);
    }
    companion(pressed=false){
      const pet=this.pet;if(!pet)return;
      this.followPet(pet);
      const id=this.p.petId||pet.type;
      if(pet.burstCd>0)pet.burstCd=Math.max(0,pet.burstCd-dt);
      if(pet.cd<1e-8)pet.cd=0;
      if(pet.burstCd<1e-8)pet.burstCd=0;
      if(petSkills[id]&&id!=='fox'&&!pressed)return;
      if(Object.hasOwn(fairPetIndex,id)){this.fairCompanion(id);return}
      if(pet.cd<=0&&['bat','turtle','fish'].includes(id)){
        pet.cd=id==='fish'?6:8;
        if(id==='bat')this.p.scout=7;
        if(id==='fish')this.p.ki=Math.min(this.p.maxKi,this.p.ki+12);
        if(id==='turtle')this.ward(20);
        this.signalPet(this.p);this.effect(id==='turtle'?'mirror':'bloom',this.p,1,.41,{petSeal:id});return;
      }
      if(pet.cd<=0&&(id==='sunowl'||id==='jadefox')){
        if(id==='sunowl')this.p.ki=Math.min(this.p.maxKi,this.p.ki+9);else this.ward(18);
        pet.cd=id==='sunowl'?5:8;this.signalPet(this.p);this.effect('bloom',this.p,1,.41,{petSeal:id});return;
      }
      const e=this.closest(pet);
      if(!e)return;
      pet.yaw=angle(pet,e);
      if(id==='fox'&&pressed&&!pet.burstCd&&distance(pet,e)<=10){
        for(let i=-1;i<=1;i++)this.shoot(pet,pet.yaw+i*.84,16,this.p.atk*.6,{friendly:true,track:e.id,ember:i,life:1.05});
        pet.burstCd=petSkills.fox[1];this.report.petUses++;
        this.signalPet(e);
      }
      if(pet.cd<=0 && distance(pet,e)<=10){
        if(['ferret','firefly','crab'].includes(id)){
          if(id==='ferret'){
            let pulled=false;
            for(const q of this.enemies){
              const d=distance(q,this.p);
              if(q.hp>0&&q.type!=='boss'&&d>2&&d<=8){this.pushFoe(q,2-d);pulled=true}
            }
            if(!pulled)return;
          }
          if(id==='firefly'){e.mark='moon';e.markTime=4}
          if(id==='crab')e.fracture=4;
          this.signalPet(id==='ferret'?this.p:e);pet.cd=petSkills[id]?.[1]||5;
          this.effect(id==='ferret'?'gale':id==='crab'?'meteor':'storm',id==='ferret'?this.p:e,1,.4,{petSeal:id});return;
        }
        if(id==='frostfox'||id==='mole'||id==='lynx'){
          if(id==='frostfox')e.slow=2;
          if(id==='mole')e.fracture=3;
          if(id==='lynx'){e.mark='moon';e.markTime=4}
          this.signalPet(e);pet.cd=petSkills[id]?.[1]||6;
          this.effect(id==='frostfox'?'ice':id==='lynx'?'storm':'meteor',e,1,.37,{petSeal:id});return;
        }
        const owl=pet.type==='owl';
        if(pet.signal?.mode!=='cast'||this.ticks-pet.signal.tick>30)this.signalPet(e,'shot');
        pet.cd=owl?1.6:1;
        this.shoot(pet,pet.yaw,14,this.p.atk*(owl ? .58 : .75),{friendly:true,splash:owl?2.7:0,life:.92});
      }
    }
    projectiles(){
      const p=this.p;
      for(const s of this.shots){
        if(s.life<=0)continue;
        previous(s);
        if(s.track){
          const prey=this.enemies.find(e=>e.id===s.track&&e.hp>0);
          if(prey)s.yaw=angle(s,prey)+(s.ember||0)*.84*clamp((s.life-.87)/.18,0,1)*Math.min(1,distance(s,prey)/3);
        }
        if(s.returning){
          if(distance(s,p)<.53){
            if(s.kind==='pinkbat'&&p.hp>0){p.hp=Math.min(p.maxHp,p.hp+6);this.effect('heal',p,.7,.3,{amount:6})}
            s.life=0;continue;
          }
          s.yaw=angle(s,p);
        }
        const stride=Math.min(s.travel??Infinity,dt*s.speed);
        s.x+=stride*Math.sin(s.yaw);s.z+=stride*Math.cos(s.yaw);s.life-=dt;
        if(s.kind==='disc'&&!s.returning)s.travel=Math.max(0,s.travel-stride);
        if(!s.friendly){
          if(distance(p,s)<s.r+.47){
            if(p.style?.family==='umbrella'&&p.dashing&&this.ticks>=(p.reflectReady||0)){
              const e=this.closest();
              s.yaw=e?angle(s,e):s.yaw+Math.PI;s.speed=16;s.life=1.05;s.friendly=true;s.kind='reflected';
              p.reflectReady=this.ticks+180;
              this.effect('parasol',p,1.2,.22);this.hurt(0);
            }else{this.hurt(s.amount);s.life=0}
          }
          continue;
        }
        if(s.kind==='pinkbat'&&s.returning)continue;
        for(const e of this.enemies){
          if(e.hp<=0||s.passed.includes(e.id)||distance(e,s)>s.r+(e.type==='boss'?1.45:.69))continue;
          if(s.quill){
            if(e.volley!==s.volley){e.volley=s.volley;e.quills=0}
            if(e.quills>=2)continue;
            e.quills++;
          }
          this.origin=s.origin;
          if(s.basic)this.fairImpact(s,e);
          else if(s.ordinary)this.normalHit(e,s.amount,s.crit,0,!!s.weaponProc);
          else this.harm(e,s.amount);
          s.passed.push(e.id);
          if(s.splash){
            this.effect('ice',e,s.splash,.29,s.origin==='pet'?{petSeal:p.petId}:{});
            for(const other of this.enemies)if(other!==e&&distance(e,other)<s.splash){
              if(s.ordinary)this.normalHit(other,s.amount*.7,s.crit);
              else this.harm(other,s.amount*.7);
            }
          }
          this.origin=null;
          if(s.kind==='pinkbat'){s.returning=true;s.track=0;s.life=1.25;break}
          if(s.passed.length>=(s.pierce||1)){s.life=0;break}
        }
        if(s.kind==='disc'&&!s.returning&&(s.travel<1e-6||s.life<=0||this.routeVersion===1&&!W.onFloor(this,s))){
          s.returning=true;delete s.travel;s.passed.length=0;s.amount*=.65;s.speed=21;s.life=1.15;
        }
      }
      this.shots=this.shots.filter(s=>s.life>0&&(s.returning||(this.routeVersion===1?
        W.onFloor(this,s):Math.hypot(s.x,s.z)<18)));
    }
    lightGround(){
      if(this.routeVersion!==1)return this.town();
      const z=W.nearZone(this.map,this.p.x,this.p.z);
      return z<0?W.ground(this,{x:this.p.x,z:this.p.z},1):W.maps[this.map].zones[z];
    }
    placeLights(){
      if(this.routeVersion!==1||!this.lamps?.length)return;
      const q=this.lightGround();
      for(let i=0;i<this.lamps.length;i++){
        const loc=W.trim(this,q,{x:q.x+(i===0?-4:i===1?4:0),z:q.z+(i===2?5:0)},.65);
        Object.assign(this.lamps[i],loc);
      }
    }
    telegraph(e,target=this.p){
      const boss=e.type==='boss',angry=boss&&e.hp<e.maxHp*.5;
      if(boss&&this.variant)return this.planVariant(e);
      const patterns=[
        ['forked','dash','ring','nova','rain','summon'],
        ['furnace','summon','dash','rain','nova','ring'],
        ['cage','ring','dash','nova','dash','rain','summon'],
        ['blackout','dash','ring','nova','rain','summon']
      ][this.map];
      const name=boss?patterns[e.moveId++%patterns.length]:e.type;
      if(name==='blackout')this.placeLights();
      const tell=name==='blackout'?1.6:e.tell*(angry ? .84 : 1);
      const plan={name,tell,remaining:tell,areas:[]};
      function circle(o,r){plan.areas.push({x:o.x,z:o.z,r})}
      switch(name){
        case 'forked':
          for(const yaw of [e.yaw-.42,e.yaw+.42])plan.areas.push({x:e.x,z:e.z,r:1,yaw,length:12});
          break;
        case 'furnace':circle(e,6.4);break;
        case 'cage':
          for(let i=0;i<8;i++)circle(point(this.p,i*tau/8,3.4),1.7);
          break;
        case 'summon':circle(e,2.5);break;
        case 'archer':
        case 'dash':
          plan.areas.push({x:e.x,z:e.z,r:boss?1.64:.78,yaw:e.yaw,length:boss?10.5:12});
          break;
        case 'spider':circle(target,1.78);break;
        case 'zombie':circle(point(e,e.yaw,1.05),1.71);break;
        case 'skeleton':plan.areas.push({x:e.x,z:e.z,r:1.03,yaw:e.yaw,length:2.85});break;
        case 'bat':plan.areas.push({x:e.x,z:e.z,r:1.12,yaw:e.yaw,length:7.2});break;
        case 'chitauri':plan.areas.push({x:e.x,z:e.z,r:.86,yaw:e.yaw,length:7.4});break;
        case 'ultron':plan.areas.push({x:e.x,z:e.z,r:1.08,yaw:e.yaw,length:9.6});break;
        case 'hydra':
          for(const offset of [-.47,0,.47])plan.areas.push({x:e.x,z:e.z,r:.76,yaw:e.yaw+offset,length:5.3});
          break;
        case 'ring':circle(e,2.4);break;
        case 'nova':circle(e,angry?5.9:5);break;
        case 'rain':
          circle(this.p,2.1);
          for(let j=0;j<(angry?5:3);j++)circle(point(this.p,j*tau/(angry?5:3)+e.yaw,4.6),1.85);
          break;
        case 'soldier':circle(point(e,e.yaw,1.12),1.56);break;
        case 'slime':circle(target,1.68);break;
        case 'brute':circle(e,3.2);break;
      }
      if(name==='dash'&&this.routeVersion===1){
        const lane=plan.areas[0];lane.length=distance(lane,this.endRush(lane));
      }
      e.plan=plan;
      for(const a of plan.areas){
        this.effect(a.length?'lane':'warn',a,a.r,tell,{owner:e.id,length:a.length});
      }
    }
    foeDamage(e){return e.damage*(e.weak>0?.7:1)*(e.sapUntil>this.ticks?.9:1)}
    release(e){
      if(e.type==='boss'&&this.variant)return this.releaseVariant(e);
      const damage=this.foeDamage(e);
      const {name,areas}=e.plan;
      const main=areas[0],p=this.p;
      e.plan=null;e.wind=0;e.swing=1;
      e.cd=e.cool*(e.type==='boss'&&e.hp<e.maxHp*.5 ? .73 : 1)+this.rand()*.34;
      if(name==='summon'&&this.enemies.length<5)this.squad(e);
      if(name==='forked'){
        const d=distance(p,e),y=angle(e,p);
        if(areas.some(q=>Math.abs(d*Math.sin(y-q.yaw))<=q.r && d*Math.cos(y-q.yaw)>=0&&d*Math.cos(y-q.yaw)<=q.length))this.hurt(damage);
        else e.stun=1.6;
        return;
      }
      if(name==='furnace'&&p.dashing&&distance(e,p)<6.48){e.fracture=5;e.stun=2}
      if(name==='cage'&&distance(p,point(areas[0],Math.PI,3.4))<1.65)e.fracture=4;
      if(name==='blackout'){
        this.dark=true;
        for(const lamp of this.lamps)lamp.lit=false;
        const q=this.lightGround();
        this.sweep={index:0,wait:0,direction:e.moveId%2?1:-1,center:{x:q.x,z:q.z}};
        this.sweepLane();
        return;
      }
      if(name==='archer'){
        this.shoot(e,main.yaw,8.6,damage,{life:12/8.6});
        return;
      }
      if(name==='bat'){
        this.shoot(e,main.yaw,7.5,damage*.86,{life:11/7.5,r:.48});
        return;
      }
      if(name==='chitauri'){
        const hit=this.lineHit(main,p,.12);
        this.effect('thread',main,main.r,.28,{length:main.length,weapon:'spear'});
        if(hit){this.hurt(damage*1.12);p.chill=Math.max(p.chill||0,.3)}
        else e.stun=.18;
        return;
      }
      if(name==='ultron'){
        for(const spread of [-.17,0,.17])this.shoot(e,main.yaw+spread,7.8,damage*.54,{life:1.8,r:.31,foeType:'ultron'});
        this.effect('storm',e,1.15,.4,{enemyType:'ultron'});
        return;
      }
      if(name==='dash'){
        const dx=p.x-main.x,dz=p.z-main.z,ux=Math.sin(main.yaw),uz=Math.cos(main.yaw);
        const depth=dx*ux+dz*uz;
        if(depth>=-.35 && depth<=main.length+.35 && Math.abs(dx*uz-dz*ux)<main.r+.18)this.hurt(damage);
        this.effect('dash',e,main.r,.35);
        const end=this.endRush(main);
        e.x=end.x;e.z=end.z;
        this.effect('blast',e,main.r,.32);
        return;
      }
      if(name==='slime'){
        e.x=main.x;e.z=main.z;this.foeLimit(e);
      }
      if(['spider','zombie','skeleton','hydra'].includes(name)){
        const hit=areas.some(a=>distance(p,a)<a.r+.08||a.length&&this.lineHit(a,p,.08));
        if(hit){
          this.hurt(damage);
          if(name==='spider')p.chill=Math.max(p.chill||0,1.35);
          if(name==='hydra')p.chill=Math.max(p.chill||0,.75);
          if(name==='zombie')e.hp=Math.min(e.maxHp,e.hp+Math.ceil(e.maxHp*.055));
        }
        for(const a of areas)this.effect(a.length?'lane':'blast',a,a.r,.34,{owner:e.id,length:a.length});
        return;
      }
      if(name==='ring'){
        const n=e.hp<e.maxHp*.5?16:11;
        for(let i=0;i<n;i++)this.shoot(e,e.yaw+i*tau/n,6.6,damage*.58,{r:.38,life:2.4});
      }
      for(const a of areas){
        this.effect('blast',a,a.r,.28);
        if(distance(p,a)<a.r+.08){this.hurt(damage);if(name==='cage')p.chill=3}
      }
    }
    enemyTurn(e){
      previous(e);
      e.hit=Math.max(0,e.hit-dt);e.swing=Math.max(0,e.swing-dt/.38);
      e.slow=Math.max(0,e.slow-dt);e.stun=Math.max(0,e.stun-dt);
      e.speed=0;
      if(e.dummy)return;
      if(e.type==='zombie'&&e.hp<e.maxHp&&!e.plan&&e.hit<=0)e.hp=Math.min(e.maxHp,e.hp+dt*2.15);
      if(e.plan){
        e.plan.remaining-=dt;e.wind=clamp(1-e.plan.remaining/e.plan.tell,0,1);
        if(e.plan.remaining<=0)this.release(e);
        return;
      }
      e.wind=0;
      if(e.stun>0)return;
      e.cd-=dt*(e.slow ? .58 : 1);
      const target=e.lureUntil>this.ticks&&this.decoy?.until>this.ticks?this.decoy:this.p;
      const goal=this.routeVersion===1?W.pursue(this,e,target):target;
      e.yaw=angle(e,goal);
      const d=distance(e,target);
      // Meet a player holding the bridge on its deck before a long lunge.
      // At the very lip a close target is already in melee range.
      const board=e.type==='boss'&&this.routeVersion===1&&d>1.85&&d<=e.reach&&
        W.nearZone(this.map,target.x,target.z)<0&&W.nearZone(this.map,e.x,e.z)>=0;
      if(goal===target&&!board&&e.cd<=0&&d<=e.reach){
        this.telegraph(e,target);return;
      }
      const ideal=e.type==='archer'||e.type==='bat'||e.type==='ultron'?6.3:e.type==='boss'?2.34:e.type==='slime'||e.type==='spider'?2.7:e.type==='hydra'?3.15:1.46;
      let scale=d>ideal?1:d<ideal-.45?-.48:0;
      if((e.type==='archer'||e.type==='bat'||e.type==='ultron') && d<3.2)scale=-.24;
      if(board||goal!==target)scale=1;
      // A waiting melee unit can be pinned behind another attacker. Slide
      // around that ally on a stable side, never off the deck or mid-swing.
      if(goal===target&&scale>0&&e.type!=='boss'&&e.reach<5&&e.cd< -1.5&&
         d>e.reach&&d<e.reach+2.6&&e.swing<=0&&!e.root&&
         (this.routeVersion!==1||W.nearZone(this.map,e.x,e.z)>=0)){
        const ux=(target.x-e.x)/d,uz=(target.z-e.z)/d;
        for(const ally of this.enemies){
          if(ally===e||ally.hp<=0)continue;
          const x=ally.x-e.x,z=ally.z-e.z,forward=x*ux+z*uz;
          if(forward>.15&&forward<1.6&&Math.abs(x*uz-z*ux)<1.02){
            e.yaw+=(e.id%2?1:-1)*1.10;
            break;
          }
        }
      }
      if(e.swing>.28)scale=0;
      // Slow walkers rejoin a distant fight a little sooner. Fade out the
      // march bonus well before attack range. No change to control effects.
      const march=this.routeVersion===1&&e.type!=='boss'&&!e.slow&&d>18&&e.pace<1.4
        ? Math.min(.23,1.4-e.pace)*Math.min(1,(d-18)/6) : 0;
      const pace=e.root>0?0:(e.pace+march)*(e.slow ? .44 : 1);
      e.x+=Math.sin(e.yaw)*dt*pace*scale;
      e.z+=Math.cos(e.yaw)*dt*pace*scale;
      e.speed=e.root>0?0:Math.abs(scale)*(e.slow ? .44 : 1);
    }
    separate(){
      for(let i=0;i<this.enemies.length;i++){
        const a=this.enemies[i];
        for(let j=i+1;j<this.enemies.length;j++){
          const b=this.enemies[j];
          const min=a.type==='boss'||b.type==='boss'?2.1:1.19;
          const d=distance(a,b);
          if(d>=min)continue;
          const gap=Math.min(.045,(min-d)*.5),yaw=angle(a,b);
          const dx=gap*Math.sin(yaw),dz=gap*Math.cos(yaw);
          if(!a.plan){a.x-=dx;a.z-=dz}
          if(!b.plan){b.x+=dx;b.z+=dz}
        }
        this.foeLimit(a,a.type==='boss'?15.5:16.55);
      }
    }
    dangers(){
      if(this.map===0||this.wave<2)return;
      this.hazard-=dt;
      if(this.hazard<=0){
        this.hazard=10+this.rand()*3;
        this.effect('warn',this.p,2.05,1.6,{hazard:true});
      }
      for(const fx of this.effects){
        if(!fx.hazard||fx.life>0)continue;
        this.effect('blast',fx,fx.r,.3);
        if(distance(this.p,fx)<fx.r)this.hurt(this.map===1?11:14);
      }
    }
    // Các dải quét xuất hiện nối tiếp nhau. Vùng sáng báo trúng khớp với hình chữ nhật gây sát thương.
    sweepLane(){
      const s=this.sweep,q=s.center||this.town();
      const x=q.x+(s.index-3)*4*s.direction;
      this.effect('lane',{x,z:q.z-16.5},2,1.6,{sweep:true,length:33});
      s.wait=.52;
      if(++s.index===7)this.sweep=null;
    }
    lanterns(input){
      const boss=this.enemies.find(e=>e.type==='boss'&&e.hp>0);
      this.counter=Math.max(0,this.counter-dt);
      this.nearLamp=this.dark && boss ? this.lamps.findIndex(o=>distance(o,this.p)<=2.35) : -1;
      if(this.nearLamp!==this.chargingLamp || !input.light)this.lightHold=0;
      this.chargingLamp=this.nearLamp;
      if(!boss||!this.dark)return;
      if(this.nearLamp>=0 && input.light){
        this.lightHold+=dt;
        if(this.lightHold>=.45-1e-9){
          this.effect('heal',this.lamps[this.nearLamp],2.35,.62);
          this.relights++;
          this.dark=false;
          this.nearLamp=this.chargingLamp=-1;
          this.sweep=null;this.lightHold=0;
          for(const lamp of this.lamps)lamp.lit=true;
          this.effects=this.effects.filter(f=>!f.sweep);
          this.interrupt(boss);
          boss.stun=this.counter=4.5;
          this.counted=false;
          return;
        }
      }
      if(this.sweep && (this.sweep.wait-=dt)<=0)this.sweepLane();
      for(const f of this.effects){
        if(!f.sweep || f.life>1e-9)continue;
        f.life=0;
        this.effect('blast',{x:f.x,z:this.p.z},f.r,.28);
        if(Math.abs(this.p.x-f.x)<=f.r && this.p.z>=f.z && this.p.z<=f.z+f.length)this.hurt(this.foeDamage(boss));
      }
    }
    step(input={}){
      if(this.state!=='fight'||this.collecting)return;
      this.ticks++;this.time=this.ticks/60;
      if(!this.training)this.phase();
      for(const fx of this.effects)fx.life-=dt;
      this.tickArts();
      if(this.dark&&input.light)input={x:input.x,z:input.z,light:true};

      if(this.variant&&this.ticks<18000)this.objectivesStep(input);
      this.control(input);
      const beforeCD=this.pet?.cd,beforeBurst=this.pet?.burstCd||0;
      this.companion(input.petSkill===true);
      if(this.pet&&this.p.awake?.pet&&this.ticks%720===0&&distance(this.p,this.pet)<=5){
        this.p.hp=Math.min(this.p.maxHp,this.p.hp+this.p.awake.pet*4);
        this.effect('heal',this.p,.67,.27,{amount:this.p.awake.pet*4});
      }
      if(this.pet&&this.pet.cd>beforeCD){
        this.report.petUses++;
        if(this.p.petRank)this.pet.cd*=.88**this.p.petRank;
      }
      if(this.p.petRank&&this.pet?.burstCd>beforeBurst)this.pet.burstCd*=.88**this.p.petRank;
      if(this.routeVersion===1){
        const at=W.nearZone(this.map,this.p.x,this.p.z);
        if(at>=0)this.routeVisited|=1<<at;

      }
      if(this.variant&&this.wave===10)this.variantStep(input);
      else if(this.map===3&&this.wave===10)this.lanterns(input);
      this.projectiles();this.dangers();
      this.enemies=this.enemies.filter(e=>e.hp>0);
      for(const e of this.enemies)if(e.hp>0)this.enemyTurn(e);
      this.separate();
      this.effects=this.effects.filter(f=>f.life>0);
      if(this.training)return;
      if(this.wave===10){
        const boss=this.enemies.find(e=>e.type==='boss'&&e.hp>0);
        this.progress=boss?1-boss.hp/boss.maxHp:1;
        if(!boss){this.finished=true;this.state='fight'}
        else if(this.ticks>=36000){this.timedOut=true;this.usedRevive=true;this.state='lost';return}
      }else{
        this.progress=this.ticks/18000;
        if(this.enemies.length<=1)this.squad();
      }
      if(this.state!=='fight')return;

      const earned=this.earned;this.earned=0;
      if(this.finished){this.xpTotal+=earned;this.state='won';return}this.gainXP(earned);
      if(this.finished&&!this.pending)this.state="won";
    }
    // Gộp mọi đòn trúng trong cùng bước rồi mới tạm dừng để không bỏ sót XP.
    gainXP(n){
      if(!Number.isSafeInteger(n)||n<=0||this.state==='won')return;
      this.xp+=n;this.xpTotal+=n;
      while(this.xp>=this.xpNext){
        this.xp-=this.xpNext;
        this.level++;
        this.xpNext+=65;
        this.pending++;
      }
      if(this.pending&&this.state==='fight')this.draft();
    }
initVariant(id){
      this.report={skill:{},petDamage:0,petUses:0,counters:0,total:0};
      this.lessons={};
      if(!((id==='kiln'&&this.map===1)||(id==='lantern'&&this.map===3)))return;
      this.variant=id;this.counter=0;this.hotLines=[];this.objectives=[];
      for(let i=0;i<2;i++){
        const q=W.maps[this.map].zones[i];
        this.objectives.push({x:q.x+(i?-3:3),z:q.z+3,hold:0,done:false});
      }
    }
    practice(count){
      this.training=count===1?1:5;
      this.wave=1;this.left=0;this.pet && (this.pet.cd=petSkills[this.p.petId]&&this.p.petId!=='fox'?0:.4);
      this.enemies.length=this.training;
      this.enemies.forEach((e,i)=>{
        const x=[0,-2,2,-1,1][i],z=i<3?-2:-4;
        Object.assign(e,actor(x,z,Math.PI),{type:'soldier',hp:9999999,maxHp:9999999,anchor:{x,z},dummy:true,cd:1,plan:null});
      });
    }
    opening(boss,seconds,lesson){
      this.counter=seconds;this.counted=false;
      this.interrupt(boss);boss.stun=seconds;boss.cd=1.1;
      this.lessons[lesson]=true;
      this.effect('mirror',boss,2,.45);
    }
    objectivesStep(input){
      for(const q of this.objectives){
        if(q.done)continue;
        const close=distance(q,this.p)<=3.3;
        const holding=input.light;
        q.hold=close&&holding?q.hold+1:0;
        if(q.hold>=36){
          q.done=true;this.effect('heal',q,2.3,.65);
          this.lessons.quest=true;
        }
      }
    }
    variantStep(input){
      if(this.wave!==10){this.objectivesStep(input);return}
      const boss=this.enemies.find(q=>q.type==='boss'&&q.hp>0);
      if(!boss)return;
      if(this.reserved){
        // Completing both objectives reserves the full counter window. Let
        // the guardian travel to Mướp first, even on a different island.
        if(boss.hp===boss.maxHp&&(distance(boss,this.p)>13||this.routeVersion===1&&!W.reachable(this,boss,this.p))){
          boss.stun=0;boss.cd=Math.max(.25,boss.cd);return;
        }
        boss.stun=this.counter;this.reserved=false;
      }
      this.counter=Math.max(0,this.counter-dt);
      if(this.variant==='kiln'){
        for(let i=this.hotLines.length-1;i>=0;i--){
          const f=this.hotLines[i];
          if(--f.life<=0){this.hotLines.splice(i,1);continue}
          if(this.ticks%30===0&&this.lineHit(f,this.p))this.hurt(9);
        }
        return;
      }
      if(!this.dark)return;
      this.nearLamp=this.lamps.findIndex(q=>!q.lit&&distance(q,this.p)<=2.35);
      if(this.chargingLamp!==this.nearLamp||!input.light)this.lightHold=0;
      this.chargingLamp=this.nearLamp;
      if(input.light&&this.nearLamp>=0&&(this.lightHold+=dt)>=.45-1e-9){
        this.relights++;this.finishLights(boss,'lit');
      }
    }
    finishLights(e,why){
      this.dark=false;this.nearLamp=this.chargingLamp=-1;this.lightHold=0;
      for(const lamp of this.lamps)lamp.lit=true;
      this.opening(e,4.5,why);
    }
    lineHit(a,p,pad=0){
      const dx=p.x-a.x,dz=p.z-a.z,s=Math.sin(a.yaw),c=Math.cos(a.yaw),depth=dx*s+dz*c;
      return depth>=-pad&&depth<=a.length+pad&&Math.abs(dx*c-dz*s)<=a.r+pad;
    }
    planVariant(e){
      const phase=e.hp<=e.maxHp*.5;
      const kiln=this.variant==='kiln';
      const name=kiln?'splitFire':this.dark?'litDash':'dim';
      const tell=kiln?(phase?1.06:1.42):(name==='dim'?(phase?1.12:1.45):phase?.93:1.32);
      const plan=e.plan={name,tell,remaining:tell,areas:[]};
      this.lessons[name]=true;
      e.moveId++;
      if(phase)this.lessons.phase=true;
      const lane=(yaw,r,length)=>plan.areas.push({x:e.x,z:e.z,r,yaw,length});
      if(kiln){
        plan.areas.push({x:e.x,z:e.z,r:3.35});
        lane(e.yaw,1.12,12);
        if(phase)lane(e.yaw+(e.moveId%2?1:-1)*1.13,1,11);
      }else if(name==='dim'){
        this.placeLights();
        const safe=e.moveId%this.lamps.length;
        plan.safe=safe;
        this.lamps.forEach((q,i)=>{
          if(i!==safe&&(phase||i===(safe+1)%3))plan.areas.push({x:q.x,z:q.z,r:3.5,index:i});
        });
      }else{
        lane(e.yaw,1.34,phase?14:11);
        if(this.routeVersion===1){
          const main=plan.areas[0];main.length=distance(main,this.endRush(main));
        }
        if(phase){
          const q=point(e,e.yaw,Math.min(7,plan.areas[0].length));
          plan.areas.push({x:q.x,z:q.z,r:2.9});
        }
      }
      for(const a of plan.areas)this.effect(a.length?'lane':'warn',a,a.r,tell,{owner:e.id,length:a.length,variant:name});
    }
    releaseVariant(e){
      const {name,areas}=e.plan,p=this.p;
      const phase=e.hp<=e.maxHp*.5;
      e.plan=null;e.swing=1;e.wind=0;e.cd=phase?1.15:1.75;
      const hit=areas.some(a=>a.length?this.lineHit(a,p):distance(a,p)<=a.r);
      if(name==='splitFire'){
        for(const a of areas)if(a.length)this.hotLines.push({...a,life:phase?162:126});
        const parry=hit&&p.dashing;
        if(hit)this.hurt(this.foeDamage(e));
        if(parry){e.fracture=5;this.opening(e,3.6,'parry')}
        else this.opening(e,1.45,'core');
      }else if(name==='dim'){
        this.dark=true;
        for(const q of this.lamps)q.lit=true;
        for(const a of areas)this.lamps[a.index].lit=false;
        if(hit)this.hurt(this.foeDamage(e)*.7);
      }else{
        const a=areas[0],end=this.endRush(a);
        const traveled={...a,length:distance(a,end),yaw:angle(a,end)};
        const lit=this.lamps.some(q=>q.lit&&this.lineHit(traveled,q,1.25));
        if(lit)this.finishLights(e,'lure');
        else if(hit)this.hurt(this.foeDamage(e));
        e.x=end.x;e.z=end.z;
        this.effect('dash',e,1.6,.26);
      }
    }
prepare(loadout={}){
      const p=this.p;
      this.fields=[];this.ticks=0;this.detonations=0;
      p.set4=loadout.set4??-1;p.style=loadout.style||null;
      if(loadout.kitIds)p.kitIds={...loadout.kitIds};
      if(loadout.awake)p.awake={...loadout.awake};
      if(loadout.setMask!=null)p.setMask=loadout.setMask;
      if(loadout.crit){p.crit=Math.min(55,loadout.crit);p.critSeed=((this.seed^0xa8743eb9)>>>0)||1}
      for(const k of Object.keys(limits))p[k]=clamp(loadout[k]??p[k]??(k==='critDamage'?150:0),0,limits[k]);
      const key=loadout.opening||p.skill;
      p.deck=[{id:arts[key]?key:'storm',rank:1,cd:p.skillCd||0}];
      for(const id of loadout.mainArts||[]){
        if(p.deck.length<Battle.slots&&Object.hasOwn(arts,id)&&!p.deck.some(q=>q.id===id))p.deck.push({id,rank:1,cd:0});
      }
      p.skill=p.deck[0].id;
      p.petId=loadout.petId||p.pet;
    }
    phase(){
      const wave=Math.min(10,1+Math.floor(this.ticks/2000));
      if(this.wave===wave)return;
      const old=this.routeZone;
      this.wave=wave;
      this.routeZone=this.routeVersion===1?W.zoneFor(wave):0;
      this.left=wave===10?1:500;
      this.group=0;this.rally=false;
      if(this.routeZone!==old||wave===10){
        this.enemies=[];this.shots=[];this.effects=[];this.fields=[];delete this.decoy;
        if(this.map===3&&wave===10)this.lamps=[-4,4].map(x=>({x:this.town().x+x,z:this.town().z,lit:true}));
        this.squad();
        if(wave===10&&this.variant){
          const boss=this.enemies[0];boss.variant=this.variant;
          if(this.variant==='lantern')this.lamps.push({x:this.town().x,z:this.town().z+5,lit:true});
          if(this.objectives.every(o=>o.done)){
            this.opening(boss,4.5,'earned');this.reserved=true;
          }
        }
      }
      this.p.hp=Math.min(this.p.maxHp,this.p.hp+this.p.maxHp*.18+6*(this.p.awake?.belt||0));
      this.p.ki=Math.min(this.p.maxKi,this.p.ki+20);
    }
    // Cards are a projection of the equipped IDs frozen at entry. Never read the lobby here.
    upgradePool(){
      const p=this.p,kit=p.kitIds,gear=kit||p.gearIds||{},catalog=TamGioi.catalog;
      const out=[],ranks=p.boostRanks||{};
      const offer=(type,slot,id,bonus,desc)=>{
        const item=catalog?.[id];
        if(!id||catalog&&(!Object.hasOwn(catalog,id)||item[1]!==slot))return;
        const key=slot+':'+id+(bonus==='tempo'?':tempo':'');
        out.push({key,type,slot,id,bonus,name:item?.[0]||id,rank:(ranks[key]||0)+1,rarity:p.awake?.[slot]||item?.[2]||0,desc});
      };
      for(const [i,q] of p.deck.entries()){
        const a=arts[q.id];if(!a)continue;
        const pct=n=>Math.round(100*a.power*(1+.2*(n-1)));
        out.push({key:q.id,type:'art',slot:i,id:q.id,name:a.name,rank:q.rank+1,rarity:a.index%4,
          desc:pct(q.rank)+'% → '+pct(q.rank+1)+'% công gốc · '+a.ki+' Ki · '+a.cd+'s'});
      }
      const weapon=gear.weapon||p.weapon;
          const trait=globalThis.TamGioi?.weaponTraits?.[weapon];
          offer('weapon','weapon',weapon,'edge','Đòn thường thêm 18% sát thương gốc.'+(trait?' Nội tại '+trait.name+' mạnh thêm 15% mỗi cấp.':''));
      for(const [slot,bonus] of Object.entries(kitBonuses)){
        const id=gear[slot]||(!kit&&slot==='armor'?p.armor:null);
        if(!id)continue;
        const [field,amount,label]=bonus;
        if(field in limits&&(p[field]||0)+amount>limits[field]){
          offer('gear',slot,id,'hp','+32 HP tối đa, hồi 32 HP.');continue;
        }
        offer('gear',slot,id,field,label);
      }
      if(this.pet&&p.petId&&p.petId!=='fairPhoenix'&&!((p.petId==='fairPup'||p.petId==='bat')&&this.secretTrail?.claimed)&&(p.petRank||0)<5)
        offer('pet','pet',p.petId,'pet','Rút 12% thời gian chờ của pet, kể cả đòn tự động.');
      if(this.pet&&p.petId==='fairPhoenix'&&!p.phoenixUsed)
        offer('pet','pet',p.petId,'phoenix','Khiên cứu nguy của Phượng Con thêm 25 điểm.');
      // Even a historic run with one art and no armour has three real upgrades.
      if(out.length<3)offer('weapon','weapon',weapon,'tempo','Đòn thường rút 8% thời gian chờ.');
      if(out.length<3){
        for(const q of p.deck){
          if(!arts[q.id])continue;
          for(const [tag,label] of [['cool','Rút 8% hồi chiêu.'],['cost','Giảm 1 Ki mỗi lần thi triển.']]){
            if(out.length>=3)break;
            const key=tag+':'+q.id;
            out.push({key,type:'tune',slot:p.deck.indexOf(q),id:q.id,bonus:tag,name:arts[q.id].name,rank:(ranks[key]||0)+1,rarity:1,desc:label});
          }
        }
      }
      return out;
    }
    draft(){
      this.state='choice';
      const set=this.upgradePool(),level=this.level-this.pending+1;
      // Independent selection stream: upgrading cannot move or reroll enemies.
      let seed=(this.seed^Math.imul(level,0x9e3779b9))>>>0;
      const draw=a=>a[(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%a.length];
      const moves=set.filter(c=>c.type==='art'),pool=set.filter(c=>c.type!=='art');
      const result=[draw(moves)];
      const groups=['weapon','gear','pet'].filter(k=>pool.some(c=>c.type===k));
      if(groups.length===3)groups.splice(level%3,1);
      for(const group of groups)result.push(draw(pool.filter(c=>c.type===group)));
      while(result.length<3&&result.length<set.length)result.push(draw(set.filter(c=>!result.includes(c))));
      this.choices=result.slice(0,3);
    }
    repairChoices(){
      if(this.state!=='choice'||!this.pending)return;
      const pool=this.upgradePool(),old=this.choices||[];
      const kept=old.map(c=>pool.find(v=>v.key===c.key&&v.type===c.type&&v.id===c.id&&v.slot===c.slot&&v.rank===c.rank));
      if(kept.length===3&&kept.every(Boolean)&&new Set(kept).size===3)this.choices=kept;
      else this.draft();
    }
    pick(i){
      if(this.state!=='choice'||this.pending<1||!Number.isInteger(i)||i<0||i>2)return false;
      const card=this.choices[i];
      if(!card)return false;
      const c=this.upgradePool().find(v=>v.key===card.key&&v.slot===card.slot&&v.id===card.id&&v.type===card.type&&v.rank===card.rank);
      if(!c)return false;
      const p=this.p;
      if(c.type==='art')p.deck[c.slot].rank++;
      else{
        (p.boostRanks??={})[c.key]=c.rank;
        if(c.bonus==='cool')p.deck[c.slot].faster=c.rank;
        else if(c.bonus==='cost')p.deck[c.slot].cheaper=c.rank;
        else if(c.bonus==='edge'){p.edge=(p.edge||0)+1;p.weaponTraitRank=c.rank}
        else if(c.bonus==='tempo')p.haste*=.92;
        else if(c.bonus==='hasteStep')p.haste*=.94;
        else if(c.bonus==='pet'){
          p.petRank=(p.petRank||0)+1;
          this.pet.cd*=.88;
          if(this.pet.burstCd)this.pet.burstCd*=.88;
        }
        else if(c.bonus==='phoenix')p.phoenixPower=(p.phoenixPower||0)+25;
        else if(c.bonus==='hp'){p.maxHp+=32;p.hp=Math.min(p.maxHp,p.hp+32)}
        else{
          const [field,n]=kitBonuses[c.slot];
          p[field]=(p[field]||0)+n;
          if(field==='crit'&&!p.critSeed)p.critSeed=((this.seed^0xa8743eb9)>>>0)||1;
          if(field==='maxKi')p.ki=Math.min(p.maxKi,p.ki+n);
        }
      }
      this.state='fight';this.choices=[];this.upgrades.push(c.name);
      if(--this.pending>0)this.draft();
      else if(this.finished)this.state='won';
      return true;
    }
    revive(){
      if(this.timedOut||this.usedRevive||this.state!=='lost')return false;
      const p=this.p;
      this.usedRevive=true;this.state='fight';
      Object.assign(p,{hp:p.maxHp,ki:p.maxKi,hit:0,invuln:3,skillCd:0,dashCd:0});
      this.effect('heal',p,3,.58);
      if(this.pending)this.draft();
      return true;
    }
  }
  globalThis.Battle=Battle;
})();
