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
  init(){
    if(this.view)return;
    const canvas=this.canvas=document.createElement('canvas');
    canvas.width=canvas.height=Math.min(512,Math.max(256,Math.round(innerHeight*1.1)));
    canvas.setAttribute('aria-label','Kéo ngang để xoay Mướp.');
    const v=this.view=new Stage3D(canvas),g=v.geo;
    g.closeup=true;
    g.tube(0,-.09,0,1.5,1.43,.18,'#a45638',48);
    g.ring(0,.01,0,1.42,.042,'#f6c76a');g.ring(0,.015,0,1.32,.018,'#fff7cc');
    g.ring(0,.02,0,.64,.64,'#653330');v.bake();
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
    v.camera(0,head?1.57:.87,0,head?2.26:wide?5.18:4.56,.15,2.37,0,0,'#92ebee');
    g.push(0,.03,0,0,head?-.21:this.angle-.29+.14*Math.sin(t*.78),0,head?.9:1);
    Actors.hero(g,model,t,0);g.pop();
    if(!head&&model.pet){
      g.push(-.93,.06,.4,0,.26);Actors.pet(g,model.pet,t,0,equippedVisual(model,'pet'));g.pop();
    }
    v.end(g.count);
  },
  mount(model,title,subtitle,petFocus=false){
    this.petFocus=petFocus;
    this.init();
    const d=$('#displayCase');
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
      b.querySelector('i').textContent=name===s.skin?'Đang mặc':!canWear(name)?'Khóa':'';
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
    $('#applySkin').textContent=locked?(k==='pilot'?'Chưa sở hữu':k==='courier'?'Cần đủ 8 dấu':'Thắng ải 04 để mở'):k===s.skin?'Đang mặc':'Mặc ngay';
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
    if(!this.canvas?.isConnected||now-this.last<(s.lite?48:32))return;
    if(scene.reduced&&this.last&&this.lastAngle===this.angle)return;
    this.lastAngle=this.angle;
    this.time+=Math.min(.05,(now-this.last)/1000);
    this.last=now;
    this.paint(this.model,scene.reduced?0:this.time);
  }
};
