'use strict';

const skins={
  dawn:['Mướp Bình Minh','Giáp lam, khăn điều','Trang phục của người canh cổng đầu tiên.'],
  lunar:['Nguyệt Bạch','Vương miện trăng khuyết','Mèo tuyết khoác dải lụa tím của đêm trăng.'],
  festival:['Mướp Rước Đèn','Mở khi thắng Lễ Hội Đèn Mèo','Theo ánh đèn son, Mướp dẫn đoàn rước về nhà.'],
  jade:['Trúc Ảnh','Áo choàng lá ngọc','Bước chân lặng lẽ giữa rừng trúc.'],
  courier:['Sứ Giả Bánh Bay','Đủ 8 dấu trong Sổ tay','Mũ cánh thư, áo choàng xanh và phong thư niêm sáp.'],
  pilot:['Phi Công Bánh Bay','Trang phục trong Tiệm','Kính đồng, mũ da và khăn gió màu ngọc.']
};
const sigils={armor:'ward',dash:'dash',storm:'storm'};
function seal(pic,tier=0,glyph=gearIcon(pic)){
  return '<span class="seal rank'+tier+'">'+glyph+'<span class="gems" aria-hidden="true">'+
    '<i></i>'.repeat(tier+1)+'</span></span>';
}
function skinPanel(){
  panel('skins','Tủ áo','<div class="studio"><div id="displayCase"></div><div class="looks"><div id="suits">'+
    Object.entries(skins).map(([k,v])=>'<button id="skin-'+k+'" class="suit '+k+'" data-skin="'+k+'"><canvas width="128" height="128" aria-hidden="true"></canvas><span><b>'+v[0]+'</b><small>'+v[1]+'</small></span><i></i></button>').join('')+
    '</div>'+btn('applySkin','Mặc ngay','gold')+'</div></div>',true,'<small>Không đổi chỉ số</small>');
  studio.showSkin(s.skin,true);
}
function chooseLook(k){
  if(!skins[k])return;
  $('#notice').hidden=true;
  studio.showSkin(k,false);
}
function applyLook(){
  if(!canWear(studio.selection))return;
  if(!storeGear({skin:studio.selection}))return tell('Chưa lưu được trang phục.');
  bar();sound.play('upgrade');skinPanel();
  tell('Đã mặc '+skins[s.skin][0]);
}

// Một khung WebGL tái sử dụng cho phòng thay đồ, kho và cửa hàng.
const studio={
  selection:'dawn',angle:0,time:0,last:0,
  dais(){
    const g=this.view.geo;
    this.map=s.map;
    g.push(0,-.25,-8.8,0,0,0,.8);
    bakeHarbour(g,this.map);
    g.pop();this.view.bake();
  },
  init(){
    if(this.view){if(this.map!==s.map)this.dais();return}
    const canvas=this.canvas=document.createElement('canvas');
    canvas.width=canvas.height=Math.min(512,Math.max(256,Math.round(innerHeight*1.1)));
    canvas.setAttribute('aria-label','Kéo ngang để xoay Mướp.');
    const v=this.view=new Stage3D(canvas),g=v.geo;
    g.closeup=true;
    this.dais();
    // A fast orbit is not a fling. Keep the next touch available to the adjacent controls.
    canvas.addEventListener('touchmove',e=>{if(this.drag&&e.cancelable)e.preventDefault()},{passive:false});
    canvas.addEventListener('pointerdown',e=>{
      this.drag={x:e.clientX,angle:this.angle};canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e=>{
      if(this.drag&&canvas.hasPointerCapture(e.pointerId))this.angle=this.drag.angle+(e.clientX-this.drag.x)*.016;
    });
    canvas.addEventListener('lostpointercapture',()=>this.drag=null);
  },
  paint(model,t,head=false){
    const v=this.view,g=v.geo;
    if(!head&&this.petFocus&&model.pet){
      const flying=model.pet==='owl',id=equippedVisual(model,'pet');
      v.camera(0,.85,0,4.24,.15,2.37,0,0,'#92ebee');
      const side=id==='fish'||id==='ferret'||id==='jadefox'||id==='turtle'||id==='firefly';
      g.push(0,flying?-.91:.02,0,0,this.angle-(side?.87:.32)+.13*Math.sin(t*1.2),0,flying?1.91:2.18);
      Actors.pet(g,model.pet,t,0,id);g.pop();v.end(g.count);return;
    }
    const family=globalThis.TamGioi?.weaponForm?.(equippedVisual(model,'weapon'),model.style)||model.style?.family||model.weapon;
    const wide=['hammer','maul','axe','scythe','spear','bow','crossbow','staff','crystal','bamboo','whip','brush','umbrella','lute'].includes(family);
    v.camera(0,head?1.27:.87,0,head?2.12:wide?5.18:4.56,.15,2.37,0,0,'#92ebee');
    g.push(0,.03,0,0,head?-.21:this.angle-.29+.14*Math.sin(t*.78),0,head?.9:1);
    Actors.hero(g,model,t,0);g.pop();
    if(!head&&model.pet){
      g.push(-.93,.06,.4,0,.26);Actors.pet(g,model.pet,t,0,equippedVisual(model,'pet'));g.pop();
    }
    const solid=g.count;
    if(!head){
      g.pool(0,.028,0,.67,.47,'#0d1224',.68,16);
      if(model.pet)g.pool(-.93,.028,.4,.42,.38,'#0d1224',.6,10);
    }
    v.end(solid);
  },
  mount(model,title,subtitle,petFocus=false){
    this.petFocus=petFocus;
    this.init();
    const d=$('#displayCase');
    d.style.setProperty('--vista','url("hien-'+s.map+'.webp")');
    d.innerHTML='<div class="orbit"><div class="sigil"></div></div>'+(title?'<b>'+title+'</b>':'')+(subtitle?'<span>'+subtitle+'</span>':'');
    this.model=model;this.angle=0;this.last=0;
    d.querySelector('.orbit').appendChild(this.canvas);
    this.paint(model,0);
  },
  showSkin(k,thumbs){
    this.init();this.selection=k;
    for(const b of $$('#suits button')){
      const name=b.dataset.skin;
      b.setAttribute('aria-pressed',String(k===name));
      const festival=name==='festival';
      const owned=canWear(name),wearing=name===s.skin;
      b.classList.toggle('locked',!owned);b.classList.toggle('wearing',wearing);
      b.querySelector('i').textContent=wearing?'Đang mặc':!owned?'Khóa':'';
      b.setAttribute('aria-label',skins[name][0]+(wearing?' · Đang mặc':!owned?' · Chưa mở':''));
      if(name==='courier')b.querySelector('small').textContent=canWear(name)?'Mũ cánh thư':journalMarks()+'/8 dấu trong Sổ tay';
      if(name==='pilot'&&canWear(name))b.querySelector('small').textContent='Kính đồng, khăn ngọc';
      if(festival&&s.wins[3])b.querySelector('small').textContent='Đèn son và lụa vàng';
      if(thumbs){
        this.paint({...kit,skin:name},.3,true);
        const c=b.querySelector('canvas').getContext('2d');
        c.drawImage(this.canvas,0,0,128,128);
      }
    }
    const locked=!canWear(k);
    $('#applySkin').disabled=locked||k===s.skin;
    $('#applySkin').textContent=locked?(k==='pilot'?'Mở trong Tiệm':k==='courier'?journalMarks()+'/8 dấu Sổ tay':'Thắng ải 4 để mở'):k===s.skin?'Đang mặc':'Mặc ngay';
    this.mount({...kit,skin:k},'',skins[k][2]);
    if(!thumbs||k!=='dawn')$('#skin-'+k)?.scrollIntoView({block:'nearest',inline:'nearest'});
  },
  preview(id){
    if(!id||!items[id])return;
    const [name,k]=items[id],r=itemTier(id);
    this.item=id;
    const row=$('.cards [data-item="'+id+'"]');
    if(row)row.scrollIntoView({block:'nearest'});
    $('.cards .previewed')?.classList.remove('previewed');
    row?.classList.add('previewed');
    this.mount(compareGear(s,id).after,name+(s.bag[id]>1?' +'+(s.bag[id]-1):''),'',k==='pet');
    const tag=document.createElement('div');
    tag.className='detailTag rank'+r;
    tag.innerHTML=seal(emblem(id),r)+'<span>'+ranks[r]+'</span>';
    $('#displayCase').append(tag);
  },
  animate(now){
    if(mode==='artSample')return artShow.frame(now);
    if(!this.canvas?.isConnected||now-this.last<(s.lite?48:32))return;
    if(scene.reduced&&this.last&&this.lastAngle===this.angle)return;
    this.lastAngle=this.angle;
    this.time+=Math.min(.05,(now-this.last)/1000);
    this.last=now;
    this.paint(this.model,scene.reduced?0:this.time);
  }
};

// The sample owns a disposable battle, including a separate skill queue and RNG.
// Only the renderer is shared. No call to the live step, checkpoints or rewards.
const artShow={
  floor(g){
    // Baked once per visit. Quiet, desaturated floor markings leave cast colours free.
    g.push(0,0,0,0,ISO);
    const deep='#183344',edge='#886c4a',wood='#6f4837';
    g.box(0,-.32,0,86,.34,48,deep);
    for(let j=-15;j<=15;j++){
      const z=j*1.05,c=['#365969','#3c5d6a','#345767','#395e6d'][(j+16)%4];
      g.box(0,-.073,z,66,.14,1.034,c);
      for(let n=-2;n<=2;n++)g.box(7.8*n+(j&1?2:-1),-.002,z,.019,.005,1.04,'#25485b');
    }
    // Inlaid perimeter and alternating rope ties. No threat-coloured circles on the floor.
    for(const side of [-1,1]){
      g.box(0,.006,side*5.72,46,.012,.13,edge);g.box(0,.006,side*5.5,46,.012,.034,'#ad9561');
      g.box(0,.012,side*6.22,52,.022,.84,wood);
      for(let n=-9;n<=9;n++){
        g.push(n*1.56,.012,side*5.72,0,Math.PI/4);g.box(0,0,0,.31,.012,.31,'#c49a5d');g.box(0,.009,0,.17,.012,.17,deep);g.pop();
      }
      for(const i of [-1,1]){
        g.box(i*7.41,.01,side*3.4,.115,.02,6.86,edge);
        g.box(i*7.2,.01,side*3.4,.036,.02,6.86,'#ae9362');
        if(side>0)continue;
        g.push(i*6.22,0,-3.45,0,Math.PI*.25);
        g.box(0,.133,0,.87,.27,.87,'#122b3b');g.box(0,.292,0,.79,.086,.79,'#ce9350');
        g.tube(0,.66,0,.359,.305,.736,'#f48b45',8);
        for(let j=0;j<3;j++)g.tube(0,.46+.202*j,0,.366-.018*j,.366-.018*j,.139,'#ffce75',8);
        g.box(0,1.05,0,.73,.11,.73,'#3c2833');g.tube(0,1.21,0,.54,.12,.268,'#195262',4);g.ball(0,1.39,0,.103,.124,.103,'#f6c66d',6,3);g.pop();
      }
    }
    g.pop();
  },
  target(g,hit){
    const ink='#3d2330',rim='#f5b444',ivory='#fff1bd',red='#bb3833';
    const kick=hit>0?Math.sin((.18-hit)*29)*hit:0;
    g.tube(0,.104,0,.52,.442,.208,ink,10);g.tube(0,.208,0,.446,.385,.085,rim,10);
    g.tube(0,.72,0,.142,.115,1.04,'#945635',8);g.tube(0,.41,0,.166,.163,.125,red,8);
    g.push(0,1.26-.24*kick,-kick,1.04+kick*1.5,0,.22*kick);
    g.tube(0,0,0,.698,.69,.18,ink,20);
    for(const s of [-1,1]){
      g.tri([s*.17,.032,-.42],[s*.572,.032,-.84],[s*.65,.032,-.24],ink);
      g.tri([s*.284,.055,-.42],[s*.539,.055,-.729],[s*.582,.055,-.342],rim);
    }
    g.tube(0,.105,0,.64,.64,.054,rim,20);
    g.tube(0,.152,0,.562,.56,.05,red,20);
    g.tube(0,.188,0,.427,.423,.04,ivory,18);
    g.tube(0,.215,.093,.182,.182,.034,red,10);
    for(let j=-1;j<2;j++)g.tube(.202*j,.225,j?-.094:-.19,.083,.083,.038,red,7);
    g.pop();
  },
  open(i){
    if(battle||!artPlan||!arts[artPlan[i]])return;
    this.slot=i;this.slow=false;
    const tabs=artPlan.map((id,n)=>'<button id="sample'+n+'" aria-label="Xem '+arts[id].name+'">'+skillGlyph(arts[id])+'</button>').join('');
    panel('artSample','Thử chiêu','<div class="filmTools"><div class="filmTabs">'+tabs+'</div>'+btn('filmPlay','Dừng','gold')+
     '<span class="filmTrack"><input id="filmTime" type="range" aria-label="Tua chiêu" min="0" step="1" value="0"></span>'+btn('filmRate','0,5×')+'</div>',true,btn('filmPair','Phối hợp'));
    $('#home').hidden=true;$('#shade').classList.add('screening');
    $('#close').setAttribute('aria-label','Về chọn chiêu');
    $('#filmRate').setAttribute('aria-label','Xem chậm một nửa');$('#filmRate').setAttribute('aria-pressed','false');
    $('#modal .heading h2').setAttribute('aria-live','polite');
    this.slider=$('#filmTime');this.slider.oninput=()=>{this.paused=true;this.still=false;this.seek=+this.slider.value;this.status()};
    this.select(i);
  },
  select(i,linked=false){
    this.slot=i;
    const key=artPlan[i],pair=[['moon','storm'],['beacon','storm'],['ice','shard'],['frost','shard'],['fracture','crush']].find(a=>a.includes(key)&&a.every(k=>artPlan.includes(k)));
    const toggle=$('#filmPair');toggle.hidden=!pair;toggle.setAttribute('aria-pressed',String(linked));
    this.link=linked?arts[pair[1]]:null;
    const id=linked?pair[0]:key,q=this.art=arts[id];
    if(pair)toggle.setAttribute('aria-label','Phối hợp '+pair.map(k=>arts[k].name).join(' rồi '));
    for(let n=0;n<3;n++)$('#sample'+n).setAttribute('aria-pressed',String(linked?pair.includes(artPlan[n]):n===i));
    $('#modal .heading h2').innerHTML=linked?'<span>'+q.name+' → '+this.link.name+'</span><small>'+(id==='fracture'?'Phá giáp rồi nện gấp đôi':'Gắn dấu rồi kích nổ')+'</small>':'<span>'+q.name+'</span><small>'+q.ki+' Ki · '+String(q.cd).replace('.',',')+' s hồi</small>';
    this.end=linked?165:id==='venom'?408:['fire','lotus','orbit','altar'].includes(id)?228:['brand','mine','echo'].includes(id)?180:114;
    this.slider.max=this.end;this.seek=null;this.paused=this.still=scene.reduced;
    this.slider.parentNode.style.setProperty('--mark',100*this.peak()/this.end+'%');
    this.reset();this.advance(this.paused?this.peak():0);this.paint(1);this.status();
  },
  peak(){return this.link?80:this.art.key==='mine'?98:this.art.key==='brand'?146:26},
  reset(){
    const q=this.art,k=q.key,b=this.run=new Battle(s.map,kit,8702);b.practice(5);b.pet=null;b.detonations=0;
    b.p.deck=[{id:k,rank:1,cd:0}];
    if(this.link)b.p.deck.push({id:this.link.key,rank:1,cd:0});
    b.p.hp=Math.round(b.p.maxHp*.43);
    const line=q.aim==='line',far=k==='nova'||k==='lance',d=far?(k==='lance'?5.18:3.72):Math.min(2.42,q.r*.75);
    const yaw=line?.99:.79,dx=Math.sin(yaw),dz=Math.cos(yaw),offset=line?(far?3.72:2.7):far?2.1:1.48;
    this.aim=q.aim==='ground'||q.aim==='cross'?{yaw,power:Math.min(1,(d+.42)/q.r)}:null;
    const place=(e,u,v,a)=>{const x=dx*(u-offset)+dz*v,z=dz*(u-offset)-dx*v;Object.assign(e,{x,z,px:x,pz:z,yaw:a,pyaw:a,anchor:{x,z}})};
    place(b.p,0,0,k==='crescent'?yaw+Math.PI:yaw);
    b.enemies.length=3;
    place(b.enemies[0],d,0,yaw+Math.PI);
    place(b.enemies[1],d+(line?1.7:.76),line?.12:1.58,yaw+Math.PI);
    place(b.enemies[2],line?d+3.3:d+1.42,line?-.21:-1.37,yaw+Math.PI);
    syncPoseHistory(b);this.distance=far||line?11.9:9.3;
    scene.setup(s.map,false,b.p,b.routeVersion===1,true);scene.cx=scene.ox=0;scene.cz=scene.oz=0;scene.snap=false;
    this.last=null;this.due=null;this.bank=0;
  },
  advance(target){
    if(target<this.run.ticks)this.reset();
    const b=this.run;
    while(b.ticks<target){
      const slot=b.ticks===15?0:this.link&&b.ticks===69?1:-1,prior=b.ticks;
      b.step(slot>=0?{skill:true,slot,x:0,z:0,aim:this.aim}:{});
      if(b.ticks===prior){this.suspend();return}
      motionStep(b,false,scene.reduced,0,0,false);
      if(slot>=0&&!this.paused&&b.p.deck[slot].cd)sound.play(audioEvents[(slot?this.link:this.art).pose]||'skill');
    }
    this.slider.value=b.ticks;
    if(this.paused||b.ticks===this.end||this.slider.dataset.t!==String(Math.floor(b.ticks/6))){
      this.slider.dataset.t=Math.floor(b.ticks/6);
      this.slider.setAttribute('aria-valuetext',(b.ticks/60).toFixed(2).replace('.',',')+' giây');
    }
    this.slider.style.setProperty('--played',100*b.ticks/this.end+'%');
    if(b.ticks===this.end){this.paused=true;this.status()}
  },
  paint(alpha){const b=this.run;scene.render(b,kit,b.time,alpha)},
  frame(now){
    if(!this.run)return;
    if(this.seek!=null){this.advance(this.seek);this.seek=null;this.paint(1);this.status();return}
    if(this.paused)return;
    const last=this.last??now;this.last=now;this.bank+=Math.min(8,Math.max(0,(now-last)*.06))*(this.slow?.5:1);
    const steps=Math.floor(this.bank+1e-9);
    if(steps){this.bank-=steps;this.advance(Math.min(this.end,this.run.ticks+steps))}
    const period=1000/(s.fps===120?120:60);
    if(this.due==null)this.due=now;
    if(now+.5<this.due&&!this.paused)return;
    this.due+=period*(1+Math.floor((now+.5-this.due)/period));this.paint(this.paused?1:clip(this.bank));
  },
  status(){
    const done=this.run.ticks===this.end;
    $('#filmPlay').textContent=done?'Xem lại':this.paused?'Phát':'Dừng';
    this.last=this.due=null;
  },
  suspend(){this.paused=true;this.status()},
  press(id){
    if(id==='close')return this.close();
    if(/^sample[012]$/.test(id))return this.select(+id.at(-1));
    if(id==='filmPair'&&!$('#filmPair').hidden)return this.select(this.slot,!this.link);
    if(id==='filmRate'){this.slow=!this.slow;$('#filmRate').setAttribute('aria-pressed',String(this.slow));return}
    if(id!=='filmPlay')return;
    if(this.seek!=null){this.advance(this.seek);this.seek=null}
    if(this.run.ticks===this.end||this.still)this.reset();
    this.still=false;
    this.paused=!this.paused;this.status();
  },
  close(){
    this.run=this.slider=this.art=this.link=null;this.seek=null;
    $('#shade').classList.remove('screening');scene.setup(s.map,true);planArts(true);draw(1);$('#watch'+this.slot).focus({preventScroll:true});
  }
};
