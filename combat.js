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
    boss:   [10400,3.15,20,9,1.24,1.34]
  };
  const weapons = {
    blade:{reach:2.75,cd:[.33,.34,.50],power:[1,1.12,1.66]},
    hammer:{reach:3.12,cd:[.54,.56,.77],power:[1.61,1.75,2.72]},
    staff:{reach:7.3,cd:[.36,.36,.47],power:[1.25,1.28,2.13]}
  };
  const xpValue={soldier:10,archer:11,slime:8,brute:15,boss:175};
// Hệ số theo công, mỗi cấp tăng 20% hệ số gốc. Tầm tính bằng mét.
const arts=Object.fromEntries([
 ['storm','Ấn Lôi','storm',5.5,30,5,2.9,'Vòng sét ngắt lính 1s. Nổ dấu Trăng +180%.'],
 ['ice','Bão Tuyết','ice',6,28,6,3.2,'Vòng băng làm chậm 4s, gắn Sương.'],
 ['fire','Hỏa Liên','fire',5,32,6,5,'Vòng lửa đốt thêm 3 × 40%.'],
 ['gale','Gió Cuốn','gale',6,22,5,2.4,'Kéo lính về phía Mướp.'],
 ['meteor','Thiên Thạch','meteor',10,35,7,5,'Nổ bán kính 3 m quanh địch gần.'],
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
 ['veil','Màn Khói','mirror',4,24,8,1.5,'Lướt 2 m, miễn đòn 1,2s.'],
 ['siphon','Hút Linh','storm',5,10,7,1.6,'Mỗi địch trả 7 Ki, tối đa 28.'],
 ['snare','Rễ Cổ Thụ','bloom',8,25,6,2.8,'Trói lính 2s quanh mục tiêu, bán kính 3 m.'],
 ['echo','Tiếng Vọng','storm',6,24,6,2.5,'Lặp sát thương tại chỗ sau 1s.'],
 ['fan','Quạt Lốc','gale',8,22,4,3,'Nón 90°, lính trúng giảm công 4s.'],
 ['mine','Bẫy Pháo','fire',3,19,5,5,'Gài bẫy 7s, nổ khi địch vào 3 m.'],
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
 ['comet','Sao Chổi','fire',10,29,6,3.8,'Xuyên hàng 2 m, gây phá giáp 3s lên địch đầu.']
].map(([key,name,pose,r,ki,cd,power,note],index)=>[key,{key,name,pose,r,ki,cd,power,note,index}]));
const techniques=Object.values(arts);
const aides={
 tonic:['Hồi Sức','bloom',24,'Hồi 40 HP'],
 cleanse:['Giải Hiệu Ứng','ice',14,'Gỡ chậm và miễn đòn 1s'],
 torch:['Đèn Dò Rương','fire',14,'Chỉ hướng rương bí mật 10s'],
 speedAid:['Bùa Tăng Tốc','gale',16,'Tăng tốc chạy 40% trong 6s'],
 ward:['Khiên Khẩn Cấp','mirror',16,'Khiên 65 trong 5s'],
 teaKi:['Hồi Ki','bloom',15,'Hồi 48 Ki'],
 pull:['Chuông Gọi','gale',12,'Gom lính trong 9 m'],
 scent:['Phấn Nguyệt','storm',12,'Gắn Trăng 4s trong 9 m'],
 rust:['Cát Sắt','meteor',15,'Phá giáp 6s trong 8 m'],
 drum:['Trống Trận','fire',18,'Tăng tốc đánh 35% trong 6s']
};
const pets={
 bat:'Dò đường tới rương mỗi 8s',turtle:'Che 20 sát thương mỗi 8s',fish:'Hồi 12 Ki mỗi 6s',
 ferret:'Gom lính gần mỗi 6s',firefly:'Gắn Trăng 4s mỗi 5s',crab:'Phá giáp 4s mỗi 7s',
 fox:'Đạn lửa đơn mỗi giây',owl:'Đạn nổ 2,7 m mỗi 1,6s',
 frostfox:'Làm chậm địch 2s mỗi 4s',sunowl:'Hồi 9 Ki mỗi 5s',
 jadefox:'Khiên 18 mỗi 8s',lynx:'Gắn Trăng 4s mỗi 5s',mole:'Phá giáp 3s mỗi 6s'
};
const armory={};
function describeArt(id,rank=1){
 const a=arts[id];
 return Math.round(a.power*(1+.2*(rank-1))*100)+'% công · '+a.r+' m · '+a.ki+' Ki · '+a.cd+'s. '+a.note;
}
Object.assign(globalThis,{TamGioi:{arts,techniques,aides,pets,armory,describeArt}});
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
    ['reprisal','Phản Ảnh','Bị động',2,'Đỡ chuẩn phản kích địch gần với 130% công.'],
    ['kiweave','Dẫn Khí','Bị động',1,'Mỗi đòn đánh thường có mục tiêu hồi thêm 3 Ki.'],
    ['pounce','Tam Trảo','Bị động',1,'Đòn đánh thường thứ ba trong liên kích gây thêm 28% sát thương.'],
    ['resolve','Ý Chí Sắt','Bị động',1,'Dưới 45% máu, giảm thêm 14% sát thương sau giáp.']
  ].map(([key,name,kind,rarity,desc])=>({key,name,kind,rarity,desc}));

  const talentCaps={rush:2,ripple:1,reprisal:1,kiweave:1,pounce:1,resolve:1};
  const skillNames=new Map(cards.map(c=>[c.key,c.name]));
  class Battle {
    static slots=3;
    // Migration is performed on the restored copy. Never trim the saved deck in the lobby.
    static fitDeck(run,keep){
      const p=run.p, old=p.deck;
      if(old.length<Battle.slots)return;
      if(old.length>Battle.slots){
      const ix=keep||[0,1,2];
      if(ix.length!==Battle.slots||new Set(ix).size!==ix.length||ix.some(i=>!Number.isInteger(i)||!old[i]))throw Error('Chọn 3 chiêu khác nhau');
      p.deck=ix.map(i=>old[i]);
      run.queued=0;run.skillBuffer=0;
      }else if(!run.choices?.some(c=>c.active&&!c.replace&&!old.some(q=>q.id===c.key)))return;
      // A previously rolled card may now be an upgrade or require a replacement.
      // Keep card IDs, RNG, pending XP, ongoing casts and cooldowns intact.
      for(const c of run.choices||[]){
        if(!arts[c.key]||(!c.active&&c.kind!=='Chủ động'))continue;
        const owned=p.deck.find(x=>x.id===c.key);
        c.replace=!owned;
        c.kind=owned?'Nâng cấp '+(owned.rank+1):'Thay một ô';
        c.desc=describeArt(c.key,owned?owned.rank+1:1);
        c.active=true;
      }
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
        guarding:false,guardTime:0,dashing:false,dashTime:0,vx:0,vz:0};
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
    snapshot(){return clone(this)}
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
      Battle.fitDeck(restored,keep);
      return restored;
    }
    town(){return this.routeVersion===1?W.maps[this.map].zones[this.routeZone]:origin}
    arenaLimit(point,r){return confine(point,r,this.town())}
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
      Object.assign(p,actor(x,z,yaw),{vx:0,vz:0,combo:0,guarding:false,guardTime:0,
        skillCd:0,dashCd:0,dashing:false,dashTime:0,attackCd:0,cast:0,invuln:1});
      if(p.ward){p.ward=0;p.wardTime=0}
      this.pet=p.pet?{...actor(x-1.1,z+1,yaw),type:p.pet,cd:.4}:null;
      if(this.map===3&&this.wave===10&&this.routeVersion===1)this.lamps=[-4,4].map(x=>({x:q.x+x,z:q.z,lit:true}));
      if(!this.rally)this.squad();
    }
    effect(type,at,r,life,opts={}) {
      const fx={type,x:at.x,z:at.z,r,yaw:at.yaw||0,life,maxLife:life,...opts};
      this.effects.push(fx);
      return fx;
    }
    squad(){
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
        this.arenaLimit(loc,15.5);
        const phase=(j+this.group*2+this.wave+this.map)%9;
        let type=phase<3?'slime':phase<6?'soldier':phase===6?'archer':'brute';
        if(this.group===0 && this.wave===1) type=j<3?'slime':'soldier';
        if(this.wave===10) type=boss?'boss':['soldier','brute','slime','soldier'][this.map];
        const elite=!boss && this.wave>=3 && j===0 && this.group%2===0;
        const [hp,pace,damage,reach,tell,cool]=foes[type];
        const maxHp=Math.round(hp*(1+this.map*.08)*(boss?1.75:1+.047*(this.wave-1))*(elite?1.42:1));
        const e={...actor(loc.x,loc.z,angle(loc,this.p)),type,id:++this.id,elite,
          hp:maxHp,maxHp,damage:damage*(1+.09*this.map+.017*(this.wave-1))*(elite?1.2:1),
          pace:pace*(elite?1.22:1)*(1+this.map*.035),reach,tell,cool,wind:0,cd:.7+this.rand(),
          moveId:0,slow:0,stun:0,plan:null};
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
    harm(e,amount){
      if(!e||e.hp<=0)return;
      if(this.variant==='kiln'&&e.type==='boss'&&this.counter>0)amount*=1.65;
      if(e.fracture>0)amount*=1.25;
      if(this.map===3 && e.type==='boss' && this.counter>0)amount*=1.65;
      const n=Math.round(amount);
      const report=this.report,actual=Math.min(e.hp,n);
      report.total+=actual;
      if(this.origin==='pet')report.petDamage+=actual;
      else if(arts[this.origin])report.skill[this.origin]=(report.skill[this.origin]||0)+actual;
      if(e.type==='boss'&&this.counter>0&&!this.counted&&this.origin!=='pet'&&actual){
        this.counted=true;report.counters++;
      }
      e.hp=Math.max(0,e.hp-n);e.hit=.18;
      this.effect('hit',e,.76,.36,{amount:n,hostile:false});
      if(e.dummy){e.hp=e.maxHp;return}
      if(e.hp>0)return;
      this.interrupt(e);
      this.effect('death',e,e.type==='boss'?3:1,.48);
      this.kills++;
      if(e.type==='boss')this.bossXP=xpValue.boss;
      this.earned+=xpValue[e.type]+(e.elite?5:0);
      this.p.hp=Math.min(this.p.maxHp,this.p.hp+this.p.heal+2.35);
    }
    hurt(amount){
      const p=this.p;
      if(p.invuln>0||p.hp<=0)return;
      if(p.reflect>0){this.origin='mirror';this.pulse('reprisal',p,5,p.atk*1.4);this.origin=null}
      if(p.guarding){
        const perfect=p.guardTime<.23;
        this.effect('block',p,1.65,.28);
        p.ki=Math.min(p.maxKi,p.ki+(perfect?14:5));
        if(perfect){
          p.invuln=.46;
          if(p.talents?.reprisal)this.pulse('reprisal',p,3.1,p.atk*1.30);
          if(p.set4===1)this.pulse('reprisal',p,5,p.atk*1.6);
          return
        }
        amount*=p.guardTime>1.5 ? .55 : .25;
      }
      if(p.talents?.resolve&&p.hp<p.maxHp*.45)amount*=.86;
      let n=Math.max(1,Math.round(amount*(1-p.def)));
      if(p.ward>0&&p.wardTime>0){
        const blocked=Math.min(p.ward,n);
        p.ward-=blocked;n-=blocked;
        if(!p.ward&&p.reflect>0){for(const e of this.enemies)if(distance(p,e)<5)this.pushFoe(e,2.5);p.reflect=0}
        this.effect('mirror',p,1.35,.27);
        if(!n){p.invuln=.34;return}
      }
      p.hp=Math.max(0,p.hp-n);
      p.hit=.18;p.invuln=.55;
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
      return this.p.atk*(moon?(this.p.set4===3?2.8:1.8):2);
    }
    pulse(type,from,r,amount){
      this.effect(type,from,r,.46);
      for(const e of this.enemies)if(distance(from,e)<=r)this.harm(e,amount);
    }
    attack(target){
      const p=this.p, w=p.style||weapons[p.weapon];
      const n=p.attackCd<-.68?0:p.combo%3;
      p.combo=n+1; p.swing=1; p.attackCd=w.cd[n]*p.haste*(p.set4===0?.85:1)*(p.drum>0?.65:1);
      if(target)p.yaw=angle(p,target);
      const damage=p.atk*(p.focus>0?1.35:1)*w.power[n]*(n===2&&p.talents?.pounce?1.28:1);
      const family=w.family;
      if(n===2&&p.set4===2)this.fields.push({x:p.x,z:p.z,r:4,pose:'fire',mine:true,life:420,dmg:p.atk*2,count:1});
      if(family==='fan'){
        this.effect('gale',p,w.reach,.35);
        for(const e of this.enemies)if(distance(p,e)<=w.reach&&Math.cos(angle(p,e)-p.yaw)>.35){
          this.harm(e,damage*.92);this.pushFoe(e,n===2?2:-1);
        }
      }else if(p.weapon==='staff'){
        if(n===2&&family==='staff'&&target){
          this.effect('ice',target,3,.5);
          for(const e of this.enemies)if(distance(target,e)<=3)e.slow=2;
        }
        this.shoot(p,p.yaw,19,damage,{friendly:true,pierce:w.family==='bow'?2:n===2?3:1,splash:w.family==='fan'?2:0,life:.57});
      }else{
        this.effect('slash',p,w.reach,.23,{combo:n+1});
        const hammer=p.weapon==='hammer';
        for(const e of this.enemies){
          if(e.hp<=0 || distance(p,e)>w.reach+(e.type==='boss' ? .85 : 0))continue;
          if(n!==2 && Math.cos(angle(p,e)-p.yaw)<(hammer?-.23:.18))continue;
          const extra=hammer ? this.detonate(e,'frost') : 0;
          this.harm(e,damage*(family==="spear"&&distance(p,e)>2.4?1.4:1)*(target===e ? 1 : hammer ? .74 : .57)+extra);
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
      e.x=loc.x;e.z=loc.z;this.arenaLimit(e,15.7);
    }
    assist(){
      const p=this.p,id=p.aid,a=aides[id];
      if(p.aidCd>0||!a)return;
      p.aidCd=a[2];
      if(id==='tonic')p.hp=Math.min(p.maxHp,p.hp+40);
      if(id==='cleanse'){p.chill=0;p.invuln=1}
      if(id==='torch')p.scout=10;
      if(id==='speedAid')p.boost=6;
      if(id==='ward')this.ward(65);
      if(id==='teaKi')p.ki=Math.min(p.maxKi,p.ki+48);
      if(id==='drum')p.drum=6;
      for(const e of this.enemies)if(distance(e,p)<=(id==='rust'?8:9)){
        if(id==='rust')e.fracture=6;
        if(id==='scent'){e.mark='moon';e.markTime=4}
        if(id==='pull')this.pushFoe(e,-Math.max(0,distance(e,p)-1.6));
      }
      this.effect(a[1],p,id==='rust'?8:['pull','scent'].includes(id)?9:1.8,.44);
    }
    tickArts(){
      const p=this.p;
      for(const slot of p.deck)slot.cd=Math.max(0,slot.cd-dt);
      for(const id of ['boost','scout','chill','aidCd','focus','drum','reflect'])if(p[id]>0)p[id]=Math.max(0,p[id]-dt);
      for(const e of this.enemies){
        for(const id of ['fracture','weak','root'])if(e[id]>0)e[id]-=dt;
        if(e.markTime>0&&(e.markTime-=dt)<=1e-9){e.markTime=0;e.mark=null}
      }
      for(let i=this.fields.length-1;i>=0;i--){
        const f=this.fields[i],e=f.target?this.enemies.find(q=>q.id===f.target):null;
        const at=f.follow?p:e||f;
        if(f.target&&!e&&f.single){this.fields.splice(i,1);continue}
        if(e){f.x=e.x;f.z=e.z}
        if(f.mine){
          if(--f.life<=0){this.fields.splice(i,1);continue}
          if(!this.enemies.some(q=>distance(f,q)<=f.r))continue;
        }else if(--f.wait>0)continue;
        this.origin=f.source;
        if(f.single)this.harm(e,f.dmg);
        else this.pulse(f.pose,at,f.r,f.dmg);
        this.origin=null;
        if(f.heal&&distance(p,at)<=f.r)p.hp=Math.min(p.maxHp,p.hp+6);
        if(f.ki&&distance(p,at)<=f.r)p.ki=Math.min(p.maxKi,p.ki+6);
        f.wait=60;
        if(--f.count<=0)this.fields.splice(i,1);
      }
    }
    cast(slot=this.p.deck[0]){
      const p=this.p,a=arts[slot.id],k=a.key;
      this.origin=k;
      p.skill=k;p.cast=1;p.ki-=a.ki;slot.cd=a.cd;p.skillCd=slot.cd;
      p.invuln=Math.max(.15,p.invuln);
      const dmg=p.atk*p.bonus*a.power*(1+.2*(slot.rank-1));
      const pool=this.enemies.filter(e=>e.hp>0&&distance(p,e)<=a.r).sort((e,f)=>distance(p,e)-distance(p,f));
      const first=pool[0],far=pool.at(-1);
      if(first&&k!=='crescent')p.yaw=angle(p,first);
      const hit=(e,n=1,extra=0)=>this.harm(e,dmg*n+extra*p.atk);
      const dot=(e,count,factor)=>this.fields.push({source:k,target:e.id,single:true,burn:k==='fire',wait:60,dmg:p.atk*factor,count});
      const area=(at,r,opts)=>this.fields.push({source:k,x:at.x,z:at.z,r,pose:a.pose,dmg,wait:60,count:1,...opts});
      const mark=(e,id)=>{e.mark=id;e.markTime=4};
      const stop=e=>{if(e.type!=='boss'){this.interrupt(e);e.stun=1}};
      const line=e=>Math.abs(Math.sin(angle(p,e)-p.yaw)*distance(p,e))<=1&&Math.cos(angle(p,e)-p.yaw)>=0;
      const local=['ambush','focus','charge','back','silk','execute','hunt','venom','brand','fork','twin','beacon','rail','lance','frost','comet'].includes(k);
      if(!['meteor','snare','bladefall','mine','altar','lotus','orbit'].includes(k))this.effect(a.pose,local?(first||p):p,local?1.25:a.r,.42);
      switch(k){
        case 'meteor':case 'snare':
          if(first){
            this.pulse(a.pose,first,3,dmg);
            if(k==='snare')for(const e of this.enemies)if(e.type!=='boss'&&distance(e,first)<=3)e.root=2;
          }break;
        case 'fork':{
          let e=first;
          for(let j=0;e&&j<4;j++){
            hit(e);this.effect('storm',e,.85,.3);
            pool.splice(pool.indexOf(e),1);
            e=pool.find(q=>distance(q,e)<=4);
          }break;
        }
        case 'execute':if(first){const e=pool.reduce((x,y)=>x.hp<y.hp?x:y);hit(e,e.hp<e.maxHp*.35?2:1)}break;
        case 'venom':if(first){hit(first);dot(first,6,.7)}break;
        case 'ambush':if(first)hit(pool.find(e=>e.type==='archer')||far);break;
        case 'mine':area(p,a.r,{mine:true,life:420});this.effect('fire',p,a.r,.35);break;
        case 'lotus':case 'altar':case 'orbit':
          area(p,a.r,{count:k==='lotus'?3:4,heal:k==='lotus',ki:k==='altar',follow:k==='orbit',wait:1});break;
        case 'hunt':if(first){const e=pool.reduce((x,y)=>x.hp>y.hp?x:y);hit(e,e.elite||e.type==='boss'?1.6:1)}break;
        case 'charge':if(first)hit(first,1+.01*p.ki);break;
        case 'brand':if(first){hit(first);area(first,3,{target:first.id,wait:120})}break;
        case 'twin':if(first){hit(first);hit(pool[1]||first)}break;
        case 'focus':if(first)hit(first);p.focus=4;break;
        case 'back':if(first)hit(first,Math.cos(angle(first,p)-first.yaw)<0?2:1);break;
        case 'beacon':for(const e of pool.slice(0,3)){hit(e);mark(e,'moon')}break;
        case 'bladefall':for(const e of pool.slice(0,3))this.pulse(a.pose,e,2,dmg);break;
        case 'silk':if(far){hit(far);this.pushFoe(far,1.5-distance(p,far))}break;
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
          let refunded=false;
          for(const e of pool){
            const d=distance(p,e),c=Math.cos(angle(p,e)-p.yaw);
            if(['rail','lance','frost','comet'].includes(k)&&!line(e))continue;
            if(k==='fan'&&c<Math.SQRT1_2||k==='moon'&&c<0||k==='crescent'&&c>=0||k==='nova'&&d<3)continue;
            if(k==='cross'&&Math.min(Math.abs(e.x-p.x),Math.abs(e.z-p.z))>1)continue;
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
            if(k==='comet'&&e===first)e.fracture=3;
            if(k==='ice'||k==='frost'){mark(e,'frost');e.slow=k==='ice'?4:2}
            if(k==='moon')mark(e,'moon');
            if(k==='fire')dot(e,3,.4);
            if(k==='tide')e.slow=3;
            if(k==='fan'||k==='roar')e.weak=k==='roar'?5:4;
            if(k==='push'&&e.type!=='boss'){this.interrupt(e);this.pushFoe(e,3)}
            if(k==='gale')this.pushFoe(e,-Math.max(0,d-1.5));
          }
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
      if(input.skill)this.queued=input.slot??0;
      const slot=(this.queued||0)<Battle.slots?p.deck[this.queued||0]:null;
      this.dashBuffer=input.dash ? .16 : Math.max(0,this.dashBuffer-dt);
      if(this.dashBuffer>0 && !p.dashCd){
        this.dashBuffer=0;
        if(norm>.1)p.yaw=Math.atan2(dx,dz);
        p.dashCd=p.dashDelay;p.dashTime=.24;p.invuln=.38;
        this.effect('dash',p,1.1,.28);
      }
      p.dashing=p.dashTime>0;
      p.guarding=!!input.guard && !p.dashing;
      p.guardTime=p.guarding?p.guardTime+dt:0;
      if(p.dashing){
        p.vx=17*Math.sin(p.yaw);p.vz=17*Math.cos(p.yaw);
        p.dashTime-=dt;
        if(p.dashTime<=0){p.vx*=.21;p.vz*=.21;dashFinished=true}
      }else{
        const fighting=input.attack&&!p.guarding;
        const autoClose=fighting && norm<.1 && !input.steering;
        if(autoClose && this.routeVersion===1 &&
           (this.rally||W.nearZone(this.map,p.x,p.z)!==this.routeZone)){
          const q=globalThis.SecretTrail?.leave(this,waypoint)?waypoint:W.guide(this.map,p,this.routeZone,waypoint,false);
          const length=distance(p,q),v=clamp(length*1.4,0,1)/Math.max(.01,length);
          dx=(q.x-p.x)*v;dz=(q.z-p.z)*v;
        }else if(autoClose && target){
          // Giữ đánh để tự áp sát. Di chuyển tay luôn được ưu tiên.
          const v=clamp((d-reach*.73)*1.7,0,1)/Math.max(d,.01);
          dx=(target.x-p.x)*v;dz=(target.z-p.z)*v;
        }
        if((fighting && d<=reach)||p.guarding&&target)p.yaw=angle(p,target);
        else if(norm>.1 || Math.abs(dx)+Math.abs(dz)>.1)p.yaw=Math.atan2(dx,dz);
        const speed=p.move*(p.boost>0?1.4:1)*(p.chill>0?.65:1)*(p.guarding ? .48 : 1);
        // Pivot off the planted foot. Lose only sideways/backward momentum,
        // without changing forward acceleration, top speed or attack timing.
        if(norm>.1 && !p.guarding && (fighting || p.swing>0)){
          const inv=1/Math.min(1,norm),ux=dx*inv,uz=dz*inv;
          const forward=Math.max(0,p.vx*ux+p.vz*uz);
          p.vx+=(ux*forward-p.vx)*.52;
          p.vz+=(uz*forward-p.vz)*.52;
        }
        p.vx=approach(p.vx,dx*speed,dt*36);
        p.vz=approach(p.vz,dz*speed,dt*36);
        if(this.skillBuffer>0 && slot && slot.cd<=0 && p.ki>=arts[slot.id].ki && p.cast<.65 && !p.guarding){
          this.skillBuffer=0;this.cast(slot);

        }else if(fighting && !this.rally && p.attackCd<=0 && (d<=reach || norm>.1 || !target))this.attack(d<=reach?target:null);
      }
      p.speed=clamp(Math.hypot(p.vx,p.vz)/p.move,0,1);
      p.x+=p.vx*dt;p.z+=p.vz*dt;
      if(this.routeVersion===1){if(!globalThis.SecretTrail?.keep(this,p))W.keep(this.map,p)}
      else this.arenaLimit(p,16.55);
      if(dashFinished&&p.talents?.ripple)this.pulse('ripple',p,2.8,p.atk*1.05);
      p.ki=Math.min(p.maxKi,p.ki+dt*1.8);
    }
    companion(){
      const pet=this.pet;
      if(!pet)return;
      previous(pet);
      const loc=point(this.p,this.p.yaw+2.34,1.65);
      pet.x+=(loc.x-pet.x)*.096; pet.z+=(loc.z-pet.z)*.096;
      if(this.routeVersion===1){if(!globalThis.SecretTrail?.keep(this,pet,.25))W.keep(this.map,pet,.25)}else confine(pet,16.8);
      pet.cd-=dt;pet.swing=Math.max(0,pet.swing-dt/.32);
      const id=this.p.petId;
      if(pet.cd<=0&&['bat','turtle','fish'].includes(id)){
        pet.cd=id==='fish'?6:8;
        if(id==='bat')this.p.scout=7;
        if(id==='fish')this.p.ki=Math.min(this.p.maxKi,this.p.ki+12);
        if(id==='turtle')this.ward(20);
        this.effect(id==='turtle'?'mirror':'bloom',pet,1,.34);return;
      }
      if(pet.cd<=0&&(id==='sunowl'||id==='jadefox')){
        if(id==='sunowl')this.p.ki=Math.min(this.p.maxKi,this.p.ki+9);else this.ward(18);
        pet.cd=id==='sunowl'?5:8;this.effect('bloom',pet,1,.32);return;
      }
      const e=this.closest(pet);
      if(!e)return;
      pet.yaw=angle(pet,e);
      if(pet.cd<=0 && distance(pet,e)<10){
        if(['ferret','firefly','crab'].includes(id)){
          if(id==='ferret')for(const q of this.enemies)if(distance(q,this.p)<8)this.pushFoe(q,-Math.max(0,distance(q,this.p)-2));
          if(id==='firefly'){e.mark='moon';e.markTime=4}
          if(id==='crab')e.fracture=4;
          pet.swing=1;pet.cd=id==='ferret'?6:id==='firefly'?5:7;
          this.effect(id==='ferret'?'gale':id==='crab'?'meteor':'storm',e,1,.4);return;
        }
        if(id==='frostfox'||id==='mole'||id==='lynx'){
          if(id==='frostfox')e.slow=2;
          if(id==='mole')e.fracture=3;
          if(id==='lynx'){e.mark='moon';e.markTime=4}
          pet.swing=1;pet.cd=id==='frostfox'?4:id==='lynx'?5:6;
          this.effect(id==='frostfox'?'ice':id==='lynx'?'storm':'meteor',e,1,.27);return;
        }
        const owl=pet.type==='owl';
        pet.swing=1;pet.cd=owl?1.6:1;
        this.shoot(pet,pet.yaw,14,this.p.atk*(owl ? .58 : .75),{friendly:true,splash:owl?2.7:0,life:.92});
      }
    }
    projectiles(){
      for(const s of this.shots){
        previous(s);
        s.x+=dt*Math.sin(s.yaw)*s.speed;s.z+=dt*Math.cos(s.yaw)*s.speed;s.life-=dt;
        if(!s.friendly){
          if(distance(this.p,s)<s.r+.47){this.hurt(s.amount);s.life=0}
          continue;
        }
        for(const e of this.enemies){
          if(e.hp<=0 || s.passed.includes(e.id) || distance(e,s)>s.r+(e.type==='boss'?1.45:.69))continue;
          this.origin=s.origin;
          this.harm(e,s.amount);s.passed.push(e.id);
          if(s.splash){
            this.effect('ice',e,s.splash,.24);
            for(const other of this.enemies) if(other!==e&&distance(e,other)<s.splash)this.harm(other,s.amount*.7);
          }
          this.origin=null;
          if(s.passed.length>=(s.pierce||1)){s.life=0;break}
        }
      }
      this.shots=this.shots.filter(s=>s.life>0&&(this.routeVersion===1?
        W.walkable(this.map,s.x,s.z):Math.hypot(s.x,s.z)<18));
    }
    telegraph(e){
      const boss=e.type==='boss',angry=boss&&e.hp<e.maxHp*.5;
      if(boss&&this.variant)return this.planVariant(e);
      const patterns=[
        ['forked','dash','ring','nova','rain'],
        ['furnace','summon','dash','rain','nova','ring'],
        ['cage','ring','dash','nova','dash','rain'],
        ['blackout','dash','ring','nova','rain']
      ][this.map];
      const name=boss?patterns[e.moveId++%patterns.length]:e.type;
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
        case 'ring':circle(e,2.4);break;
        case 'nova':circle(e,angry?5.9:5);break;
        case 'rain':
          circle(this.p,2.1);
          for(let j=0;j<(angry?5:3);j++)circle(point(this.p,j*tau/(angry?5:3)+e.yaw,4.6),1.85);
          break;
        case 'soldier':circle(point(e,e.yaw,1.12),1.56);break;
        case 'slime':circle(this.p,1.68);break;
        case 'brute':circle(e,3.2);break;
      }
      e.plan=plan;
      for(const a of plan.areas){
        this.effect(a.length?'lane':'warn',a,a.r,tell,{owner:e.id,length:a.length});
      }
    }
    release(e){
      if(e.type==='boss'&&this.variant)return this.releaseVariant(e);
      const damage=e.damage*(e.weak>0?.7:1);
      const {name,areas}=e.plan;
      const main=areas[0],p=this.p;
      e.plan=null;e.wind=0;e.swing=1;
      e.cd=e.cool*(e.type==='boss'&&e.hp<e.maxHp*.5 ? .73 : 1)+this.rand()*.34;
      if(name==='summon'&&this.enemies.length<5)this.squad();
      if(name==='forked'){
        const d=distance(p,e),y=angle(e,p);
        if(areas.some(q=>Math.abs(d*Math.sin(y-q.yaw))<=q.r && d*Math.cos(y-q.yaw)>=0&&d*Math.cos(y-q.yaw)<=q.length))this.hurt(e.damage);
        else e.stun=1.6;
        return;
      }
      if(name==='furnace'&&p.guarding&&p.guardTime<.23&&distance(e,p)<6.48){e.fracture=5;e.stun=2}
      if(name==='cage'&&distance(p,point(areas[0],Math.PI,3.4))<1.65)e.fracture=4;
      if(name==='blackout'){
        this.dark=true;
        for(const lamp of this.lamps)lamp.lit=false;
        this.sweep={index:0,wait:0,direction:e.moveId%2?1:-1};
        this.sweepLane();
        return;
      }
      if(name==='archer'){
        this.shoot(e,main.yaw,8.6,damage,{life:12/8.6});
        return;
      }
      if(name==='dash'){
        const dx=p.x-main.x,dz=p.z-main.z,ux=Math.sin(main.yaw),uz=Math.cos(main.yaw);
        const depth=dx*ux+dz*uz;
        if(depth>=-.35 && depth<=main.length+.35 && Math.abs(dx*uz-dz*ux)<main.r+.18)this.hurt(damage);
        this.effect('dash',e,main.r,.35);
        const end=this.arenaLimit(point(main,main.yaw,main.length),15.5);
        e.x=end.x;e.z=end.z;
        this.effect('blast',e,main.r,.32);
        return;
      }
      if(name==='slime'){
        e.x=main.x;e.z=main.z;this.arenaLimit(e);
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
      if(e.plan){
        e.plan.remaining-=dt;e.wind=clamp(1-e.plan.remaining/e.plan.tell,0,1);
        if(e.plan.remaining<=0)this.release(e);
        return;
      }
      e.wind=0;
      if(e.stun>0)return;
      e.cd-=dt*(e.slow ? .58 : 1);
      e.yaw=angle(e,this.p);
      const d=distance(e,this.p);
      if(e.cd<=0 && d<=e.reach){
        this.telegraph(e);return;
      }
      const ideal=e.type==='archer'?6.3:e.type==='boss'?2.34:e.type==='slime'?2.7:1.46;
      let scale=d>ideal?1:d<ideal-.45?-.48:0;
      if(e.type==='archer' && d<3.2)scale=-.24;
      if(e.swing>.28)scale=0;
      const pace=e.root>0?0:e.pace*(e.slow ? .44 : 1);
      e.x+=Math.sin(e.yaw)*dt*pace*scale;
      e.z+=Math.cos(e.yaw)*dt*pace*scale;
      e.speed=Math.abs(scale)*(e.slow ? .44 : 1);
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
        this.arenaLimit(a,a.type==='boss'?15.5:16.55);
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
      const s=this.sweep,q=this.town();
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
        if(Math.abs(this.p.x-f.x)<=f.r && this.p.z>=f.z && this.p.z<=f.z+f.length)this.hurt(boss.damage);
      }
    }
    step(input={}){
      if(this.state!=='fight')return;
      this.ticks++;this.time=this.ticks/60;
      if(!this.training)this.phase();
      for(const fx of this.effects)fx.life-=dt;
      this.tickArts();
      if(this.dark&&input.light)input={x:input.x,z:input.z,light:true};
      if(input.aid)this.assist();

      if(this.variant&&this.ticks<18000)this.objectivesStep(input);
      this.control(input);
      const beforeCD=this.pet?.cd;
      this.companion();
      if(this.pet&&this.pet.cd>beforeCD)this.report.petUses++;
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
      this.wave=1;this.left=0;this.pet && (this.pet.cd=.4);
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
      if(this.reserved&&boss.hp===boss.maxHp&&distance(boss,this.p)>13){boss.stun=4.5;return}
      this.reserved=false;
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
        const safe=e.moveId%this.lamps.length;
        plan.safe=safe;
        this.lamps.forEach((q,i)=>{
          if(i!==safe&&(phase||i===(safe+1)%3))plan.areas.push({x:q.x,z:q.z,r:3.5,index:i});
        });
      }else{
        lane(e.yaw,1.34,phase?14:11);
        if(phase){
          const q=point(e,e.yaw,7);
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
        const parry=hit&&p.guarding&&p.guardTime<=.23;
        if(hit)this.hurt(e.damage*(e.weak>0?.7:1));
        if(parry){e.fracture=5;this.opening(e,3.6,'parry')}
        else this.opening(e,1.45,'core');
      }else if(name==='dim'){
        this.dark=true;
        for(const q of this.lamps)q.lit=true;
        for(const a of areas)this.lamps[a.index].lit=false;
        if(hit)this.hurt(e.damage*.7);
      }else{
        const a=areas[0],end=this.arenaLimit(point(a,a.yaw,a.length),15.5);
        const traveled={...a,length:distance(a,end),yaw:angle(a,end)};
        const lit=this.lamps.some(q=>q.lit&&this.lineHit(traveled,q,1.25));
        if(lit)this.finishLights(e,'lure');
        else if(hit)this.hurt(e.damage*(e.weak>0?.7:1));
        e.x=end.x;e.z=end.z;
        this.effect('dash',e,1.6,.26);
      }
    }
prepare(loadout={}){
      const p=this.p;
      this.fields=[];this.ticks=0;this.detonations=0;
      p.set4=loadout.set4??-1;p.style=loadout.style||null;
      p.aid=loadout.aid||'ward';p.aidCd=0;
      const key=loadout.opening||p.skill;
      p.deck=[{id:arts[key]?key:'storm',rank:1,cd:p.skillCd||0}];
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
        this.enemies=[];this.shots=[];this.effects=[];this.fields=[];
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
      this.p.hp=Math.min(this.p.maxHp,this.p.hp+this.p.maxHp*.18);
      this.p.ki=Math.min(this.p.maxKi,this.p.ki+20);
    }
    draft(){
      this.state='choice';
      const deck=this.p.deck,owned=deck.map(q=>q.id);
      const fresh=techniques.filter(a=>!owned.includes(a.key));
      const pool=deck.length<Battle.slots?fresh:deck.map(q=>arts[q.id]);
      const take=list=>list.splice(Math.floor(this.rand()*list.length),1)[0];
      this.choices=[take(pool),take(pool),deck.length<Battle.slots&&this.rand()<.55?arts[owned[Math.floor(this.rand()*owned.length)]]:take(fresh)].map(a=>{
        const q=deck.find(slot=>slot.id===a.key),rank=q?q.rank+1:1;
        const replace=!q&&deck.length===Battle.slots;
        return {key:a.key,name:a.name,kind:q?'Nâng cấp '+rank:replace?'Thay một ô':'Học chiêu',rarity:a.index%4,desc:describeArt(a.key,rank),replace,active:true};
      });
    }
    pick(i,replace){
      if(this.state!=='choice'||!Number.isInteger(i)||!this.choices[i])return false;
      const c=this.choices[i],deck=this.p.deck;
      if(!c.active&&c.kind!=='Chủ động')return this.legacyPick(i);
      if(!arts[c.key])return false;
      const slot=deck.find(q=>q.id===c.key);
      if(slot)slot.rank++;
      else if(deck.length<Battle.slots)deck.push({id:c.key,rank:1,cd:0});
      else if(Number.isInteger(replace)&&deck[replace])deck[replace]={id:c.key,rank:1,cd:deck[replace].cd};
      else return false;
      this.state='fight';this.choices=[];this.upgrades.push(c.name);
      if(--this.pending>0)this.draft();
      else if(this.finished)this.state='won';
      return true;
    }
    legacyPick(i){

      if(this.state!=='choice'||!Number.isInteger(i)||!this.choices[i])return false;
      const c=this.choices[i],p=this.p;
      this.state='fight';this.choices=[];
      this.upgrades.push(c.name);
      if(c.kind==='Chủ động'){
        p.skill=c.key;
        if(p.gearIds)delete p.gearIds.skill;
      }
      else switch(c.key){
        case 'power':p.atk=Math.round(p.atk*1.15);break;
        case 'hp':p.maxHp+=65;p.hp+=65;break;
        case 'armor':p.def+=.08;break;
        case 'haste':p.haste*=.88;break;
        case 'focus':p.maxKi+=25;p.skillDelay*=.85;break;
        case 'soul':p.heal+=5;break;
        case 'dash':p.dashDelay*=.82;break;
        case 'arcane':p.bonus*=1.4;break;
        default:
          if(talentCaps[c.key]){
            if(!p.talents)p.talents={};
            p.talents[c.key]=(p.talents[c.key]||0)+1;
            if(c.key==='rush')p.move+=.55;
          }
          break;
      }
      this.pending--;
      if(this.pending>0)this.draft();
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
