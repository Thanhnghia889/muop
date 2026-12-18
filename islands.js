'use strict';

const islands=[
  {name:'Đảo Hoa Đào',boss:'Tướng Quỷ Xích Vân',sky:'#49a8d9',mist:'#ffdaba',tile:'#76989c',edge:'#3a6269',gold:'#ffcb70',grass:'#569079',rock:'#355675',leaf:'#ff90ad',accent:'#e64134'},
  {name:'Lò Dung Nham',boss:'Lãnh chúa Hỏa Ngục',sky:'#4c355d',mist:'#ff9664',tile:'#605365',edge:'#392e49',gold:'#ffae47',grass:'#98443a',rock:'#482941',leaf:'#ff6832',accent:'#bd3734'},
  {name:'Thành Băng',boss:'Nữ vương Sương Giá',sky:'#2d477d',mist:'#82dcf2',tile:'#618db5',edge:'#2d5485',gold:'#abfaff',grass:'#93cfed',rock:'#425e9b',leaf:'#defdff',accent:'#4273ca'},
  {name:'Lễ Hội Đèn Mèo',boss:'Kỳ Lân Giấy',sky:'#151541',mist:'#65417f',tile:'#454265',edge:'#2c284e',gold:'#ffca69',grass:'#254968',rock:'#322851',leaf:'#ff88ac',accent:'#dd3551'}
];

// Tám nếp giấy bao quanh lõi sáng. Dùng cùng một mẫu cho đèn treo và đèn thả.
function paperLamp(g,x,y,z,scale=1,lit=true){
  g.push(x,y,z,0,.393,0,scale);
  const trim=lit?'#ffda71':'#ce8046',rim=lit?'#fc3642':'#9a2346';
  let a=[0,.49,.27],b=[0,.245,.5],c=[0,-.245,.5],d=[0,-.49,.27];
  for(let i=1;i<=8;i++){
    const u=Math.sin(i*Math.PI/4),v=Math.cos(i*Math.PI/4);
    const A=[.27*u,.49,.27*v],B=[.5*u,.245,.5*v],C=[.5*u,-.245,.5*v],D=[.27*u,-.49,.27*v];
    const glow=lit?(i%2?'#ff973e':'#ffcd62'):(i%2?'#e94341':'#fa6b54');
    g.tri(a,b,B,rim);g.tri(a,A,B,rim);
    g.tri(b,B,C,glow);g.tri(b,c,C,glow);
    g.tri(c,C,d,rim);g.tri(d,D,C,rim);
    g.tri([B[0]*1.01,.245,B[2]*1.01],C,[B[0]*.93+b[0]*.08,.245,B[2]*.93+b[2]*.08],rim);
    a=A;b=B;c=C;d=D;
  }
  g.tube(0,.515,0,.29,.235,.09,trim,8);
  g.tube(0,-.515,0,.235,.29,.09,trim,8);
  g.tube(0,-.65,0,.065,.022,.21,trim,5);
  g.tube(0,-.9,0,.11,.057,.327,rim,5);
  g.pop();
}

function buildIsland(g,map,lobby){
  let seed=67+map;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const T=islands[map],tau=2*Math.PI,wood='#562f38',blue='#18354d',amber='#ffd386';
  function roof(y,w,col){
    g.tube(0,y,0,w,w*.42,w*.38,col,4);
    for(let j=0;j<4;j++){
      g.push(0,y,0,0,j*Math.PI/2);
      g.tri([w*.65,-w*.11,0],[w*1.1,w*.04,0],[w*.51,-w*.12,w*.47],col);
      g.tri([w*.65,-w*.11,0],[w*1.1,w*.04,0],[w*.51,-w*.12,-w*.47],col);
      g.pop();
    }
  }
  function pagoda(x,y,z,s){
    g.push(x,y,z,0,.63,0,s);
    g.tube(0,-2,0,2.5,2.5,4,T.rock);
    for(let i=0;i<4;i++){
      const d=i*1.66,r=2.78-i*.34;
      g.tube(0,d+.65,0,r*.62,r*.6,1.4,T.accent,4);
      g.tube(0,d+.93,0,r*.64,r*.64,.41,'#ffe298',4);
      g.tube(0,d+1.45,0,r,r*.89,.15,T.gold,4);
      roof(d+1.9,r,blue);
    }
    g.tube(0,8,0,.35,.04,2,T.gold);g.pop();
  }
  function tree(x,z,s){
    g.push(x,0,z,0,rand()*tau,0,s);
    g.tube(0,1.52,0,.45,.24,3.2,wood,6);
    for(let k=0;k<6;k++){
      g.push(0,1.65+k*.18,0,0,k*2.4,-.77);
      g.tube(0,1,0,.25,.12,2.2,wood,5);
      g.pop();
      const a=Math.sin(k*2.4)*1.5,b=Math.cos(k*2.4)*1.5;
      g.ball(a,3.26+k*.23,b,1.7,1.02,1.46,k%2?T.leaf:map?'#89c3ef':'#e95a8e',7,4);
      g.ball(a-.18,3.83+k*.23,b,1.4,.76,1.3,map?'#f1ffff':'#ffbdd2',7,4);
    }
    g.ball(0,5,0,1.7,1.3,1.7,T.leaf,7,4);
    g.pop();
  }
  function gate(x,z,rot,s){
    g.push(x,0,z,0,rot,0,s);
    for(const k of [-1,1]){
      const u=k*2.72;
      g.tube(u,2.87,0,.35,.28,5.74,T.accent);
      g.tube(u,.52,0,.47,.42,1.04,blue);
      g.tube(u,1.1,0,.42,.42,.14,T.gold);
      g.tube(u,5.72,0,.41,.45,.18,T.gold);
      g.box(k*4.02,4.99,0,.055,1.35,.055,wood);
      g.tube(k*4.02,4.2,0,.28,.32,.68,'#ff763e',10);
      g.tube(k*4.02,4.2,0,.31,.33,.4,amber,10);
      g.tube(k*4.02,3.68,0,.065,.08,.45,T.accent);
      g.push(k*4.05,6.27,0,0,0,k*.21);
      g.box(0,0,0,2.5,.47,1.2,blue);
      g.box(0,-.265,0,2.4,.105,1.15,T.gold);g.pop();
    }
    g.box(0,4.68,0,7.45,.34,.52,T.accent);
    g.box(0,5.53,0,8.32,.48,.88,T.accent);
    g.box(0,6,0,6.39,.48,1.23,blue);
    g.box(0,5.15,.55,.93,1.44,.26,T.gold);g.box(0,5.15,.72,.76,1.27,.16,blue);
    g.push(0,5.2,.85,0,0,.785);g.box(0,0,0,.43,.43,.1,T.gold);g.pop();g.pop();
  }
  function crystal(x,z,s){
    g.push(x,-.24,z,0,rand()*tau,0,s);
    g.tube(0,1.23,0,1.6,.92,2.86,T.rock,6);
    for(let j=-1;j<2;j++){
      g.push(j*.76,1.1,0,0,0,j*.38);
      g.tube(0,2,0,.73,.42,4,j?T.leaf:T.gold,5);
      g.tube(0,4.4,0,.42,0,.86,T.leaf,5);g.pop();
    }
    g.pop();
  }
  function lamp(x,z,s){
    g.push(x,0,z,0,.61,0,s);
    g.tube(0,.25,0,.56,.36,.5,blue,4);g.tube(0,.86,0,.19,.26,.85,blue,4);
    g.tube(0,1.26,0,.53,.53,.17,T.gold,4);
    g.tube(0,1.58,0,.43,.43,.54,map===2?'#a4fcff':'#ff9b46',4);
    g.tube(0,1.58,0,.46,.46,.31,'#fff7bc',4);
    roof(2.03,.78,blue);g.tube(0,2.32,0,.16,0,.42,T.gold);g.pop();
  }
  // Đèn mèo trên dây cờ chữ V. Mặt nạ giấy và hai tai nằm ở mặt hướng vào sân.
  function catLamp(x,y,z,size){
    g.push(x,y,z,0,0,0,size);
    paperLamp(g,0,0,0);
    for(const s of [-1,1]){
      g.tri([s*.14,.4,.29],[s*.464,.732,.19],[s*.42,.155,.27],T.gold);
      g.tri([s*.234,.398,.297],[s*.409,.599,.231],[s*.369,.307,.313],T.accent);
      g.push(s*.181,.038,.47,0,0,s*.18);
      g.box(0,0,0,.059,.121,.024,wood);g.pop();
      g.box(s*.296,-.088,.371,.127,.037,.149,'#ff5527');
      g.tri([0,-.089,.48],[s*.119,-.067,.48],[0,-.18,.48],wood);
      g.tri([0,-.168,.49],[s*.048,-.132,.49],[0,-.127,.49],T.leaf);
    }
    g.tri([-.06,-.05,.482],[.06,-.05,.482],[0,-.112,.482],wood);
    g.pop();
  }
  function festoon(behindHero=false){
    for(const s of [-1,1]){
      g.tube(3.7*s,2.21,0,.141,.113,4.42,T.accent);
      for(const h of [.47,3.95,4.41])g.tube(3.7*s,h,0,.207,.17,.167,T.gold);
      g.tube(3.7*s,4.7,0,.185,0,.429,T.gold,5);
      g.push(s*1.85,3.84,0,0,0,s*.186);
      g.box(0,0,0,3.8,.049,.056,T.gold);
      for(let j=-3;j<=3;j++){
        const w=.228,u=.495*j;
        if(j===0||behindHero&&j===-3)continue;
        const col=j%2?T.accent:'#23a59e';
        g.tri([u-w,0,0],[u+w,0,0],[u,-.55,.116],T.gold);
        g.tri([u-w,0,.019],[u+w,0,.019],[u,-.45,.122],col);
        g.tri([u-w*.43,-.09,.07],[u+w*.43,-.09,.07],[u,-.219,.1],T.gold);
      }
      g.pop();
      const drop=behindHero?.39:0;
      g.box(s*1.85,3.65-drop*.5,0,.035,.42+drop,.035,T.gold);
      catLamp(1.85*s,2.96-drop,0,.91);
    }
    if(!behindHero){
      g.box(0,3.35,0,.037,.33,.037,T.gold);
      paperLamp(g,0,2.88,0,.625,false);
    }
  }
  function festivalFloor(){
    // Hoa sen giấy và dấu chân mèo khảm trên nền chàm. Chừa lối đi tối giữa hai vòng.
    const slate='#353356',mauve='#755077',bronze='#b78069';
    g.ring(0,.011,0,4.5,4.5,slate,0,tau,64);
    g.ring(0,.011,0,16.72,1.54,slate,0,tau,96);
    for(const r of [1.69,4.29,5.08,10.62,11.07,15.52,16.36])
      g.ring(0,.017,0,r,.048,r<5?bronze:mauve,0,tau,96);
    g.push(0,0,0,0,ISO);
    for(const s of [-1,1]){
      g.ring(s*.307,.023,.46,.54,.54,mauve,0,tau,16);
      g.ring(s*.873,.023,-.349,.28,.28,bronze,0,tau,12);
      g.ring(s*.322,.023,-.814,.271,.271,bronze,0,tau,12);
    }
    g.ring(0,.024,.057,.573,.573,mauve,0,tau,16);
    for(let i=0;i<12;i++){
      g.push(0,0,0,0,i*tau/12);
      const base=[0,.019,1.83],tip=[0,.019,4.03];
      for(const s of [-1,1]){
        const side=[s*.598,.019,2.68],hub=[0,.019,2.93];
        g.tri(base,side,hub,s>0?T.tile:mauve);
        g.tri(hub,tip,side,s>0?mauve:bronze);
        g.tri([0,.021,5.3],[s*.351,.021,6.24],[0,.021,8.96],s>0?slate:'#53496e');
        g.tri([s*.44,.021,6.44],[s*.88,.021,8.35],[0,.021,10.38],slate);
        g.tri([0,.02,11.65],[s*1.41,.02,13.02],[0,.02,14.73],mauve);
        g.tri([0,.021,11.95],[s*1.12,.021,13.02],[0,.021,14.38],slate);
        g.tri([0,.022,12.62],[s*.49,.022,13.02],[0,.022,13.53],bronze);
        g.tri([0,.022,13.54],[s*.074,.022,14.35],[0,.022,15.08],bronze);
      }
      g.pop();
    }
    g.pop();
  }
  function festivalSky(){
    // Trăng giấy và các chùm pháo hoa ở xa, trên nền thành phố.
    g.push(-7.15,3.12,-10,Math.PI*.5);
    g.tube(0,0,0,2.52,2.52,.08,'#ffe69a',40);
    g.ring(0,.066,0,2.74,.049,T.gold,0,tau,48);
    g.pop();
    for(let j=0;j<4;j++){
      g.push([6.9,-11.2,11.4,-3.4][j],[3.93,2.61,5,5.7][j],-6-j*2);
      for(let i=0;i<18;i++){
        g.push(0,0,0,0,0,i*tau/18);
        const r=i%2?1.47:2.09;
        g.tri([-.058,r,0],[.058,r,0],[0,.28,0],i%2?T.gold:T.leaf);
        g.box(0,r+.23,0,.104,.179,.07,'#ffeeb0');g.pop();
      }
      g.pop();
    }
    for(let j=0;j<22;j++){
      const x=(rand()-.5)*28;
      if(Math.abs(x)>1.24)paperLamp(g,x,1+rand()*4.3,-6+rand()*10,.43+rand()*.55,j%4!==1);
    }
  }
  for(let j=0;j<21;j++){
    const x=(rand()-.5)*119,z=-23-rand()*22,h=11+rand()*19;
    const y=-16+h;
    g.tube(x,-16+h/2,z,8+rand()*8,1.9,h,T.rock,7);
    g.tube(x,y,z,2.45,0,3,map===3?T.grass:map===1?T.leaf:'#def2f1',7);
    if(j%4===0)pagoda(x,y,z,1.2);
  }
  for(let i=0;i<20;i++){
    const a=tau*i/20,u=Math.sin(a)*26,v=Math.cos(a)*26;
    if(v>16||(!lobby&&Math.cos(a-ISO)>-.15))continue;
    g.tube(u,-5,v,2.5,3,11+rand()*4,T.rock,7);
    if(i%3===0||map===3)pagoda(u,2,v,1.18);else crystal(u,v,.7+rand());
  }
  g.tube(0,-2.05,0,16,19.4,3.5,T.rock,64);
  g.tube(0,-.23,0,19.5,19.45,.43,T.grass,64);
  g.tube(0,-.21,0,17.7,17.7,.42,T.tile,80);
  // Đường ron mảnh và các vành đồng tâm định hướng trong trận.
  for(let j=-8;j<=8;j++){
    const k=j*2,len=Math.sqrt(17.5**2-k**2)*2;
    g.box(k,.004,0,.022,.008,len,T.edge);g.box(0,.004,k,len,.008,.022,T.edge);
  }
  if(map===3){
    if(lobby)festivalSky();else festivalFloor();
  }else if(!lobby){
    // Chạm khắc trên sàn. Giữ vùng sát nhân vật ít chi tiết để đọc tín hiệu đòn đánh.
    const edge=['#567d7c','#483755','#366499'][map],glow=['#a5c7c1','#ee8049','#96daf3'][map];
    for(let j=0;j<3;j++)g.ring(0,.011,0,[4.4,11.1,16.6][j],[4.4,.48,1.42][j],edge,0,tau,80);
    const n=[8,10,6][map];
    for(let i=0;i<n;i++){
      g.push(0,0,0,0,i*tau/n);
      if(map===0){
        for(const s of [-1,1]){
          g.tri([0,.014,.7],[s*.97,.014,2.57],[s*.44,.014,3.53],T.tile);
          g.tri([0,.014,.7],[0,.014,3.12],[s*.44,.014,3.53],T.tile);
          g.tri([s*1.55,.014,13],[0,.014,14.7],[0,.014,14.44],edge);
        }
        for(let q=0;q<5;q++){
          g.push(0,0,12.9,0,q*tau/5);
          g.tri([0,.014,0],[-.23,.014,.52],[.23,.014,.52],glow);
          g.tri([0,.014,.8],[-.23,.014,.52],[.23,.014,.52],glow);g.pop();
        }
      }else if(map===1){
        g.tri([0,.017,1.02],[-.8,.017,3.6],[.59,.017,3.6],glow);
        g.tri([0,.018,1.49],[-.65,.018,3.6],[.4,.018,3.6],edge);
        let offset=0;
        for(let k=0;k<6;k++){
          const next=offset+(rand()-.5)*2.31,z=16.4-k*1.55;
          g.tri([offset-.18,.015,z],[offset+.18,.015,z],[next,.015,z-1.6],edge);
          g.tri([offset-.14,.016,z],[offset+.14,.016,z],[next,.016,z-1.6],glow);
          offset=next;
        }
      }else{
        for(let p of [0,12.89])for(let j=0;j<(p?6:1);j++){
          g.push(0,0,p,0,j*tau/6,0,p?.42:1);
          g.box(0,.033,1.87,.14,.004,3.6,glow);
          for(let r of [1.42,2.36])for(const q of [-1,1]) {
            g.push(.42*q,.032,r,0,q*.76);g.box(0,0,0,.12,.004,1.23,glow);g.pop();
          }
          g.pop();
        }
      }
      g.pop();
    }
    for(let j=0;j<120;j++){
      const a=rand()*tau,r=5+rand()*11;
      g.push(Math.cos(a)*r,.019,Math.sin(a)*r,0,rand()*tau);
      g.tri([-.11,0,0],[.2,0,.12],[0,0,-.1],map===0?(j%2?'#ffa4c1':'#ffcfdf'):glow);
      g.pop();
    }
    for(let j=0;j<5;j++)g.ring(0,.021,0,[.95,4.27,10.68,11.06,15.48][j],.04,glow,0,tau,80);
  }
  for(let r of [4.5,4.78,10.8,16.68,17.1])g.ring(0,.018,0,r,r===17.1?.32:.067,r<15?T.edge:T.gold,0,tau,80);
  for(let i=0;i<48;i++){
    const a=tau*i/48,u=Math.sin(a),v=Math.cos(a);
    g.push(0,0,0,0,a);
    g.box(0,.05,17.65,2.23,.35,.96,T.edge);
    g.box(0,.25,17.65,2.19,.09,.77,T.rock);
    if(i%4===0){
      g.tri([-.39,.021,16.53],[.39,.021,16.53],[0,.021,15.55],T.gold);
      g.tri([-.3,.022,4.41],[.3,.022,4.41],[0,.022,3.2],T.gold);
      if(map!==3&&v<.4&&Math.cos(a-ISO)<0)lamp(0,17.74,1.07);
    }
    if(map===3){
      g.box(0,.32,17.65,2.12,.06,.31,i%2?T.accent:T.gold);
      if(!lobby&&i%3===0&&Math.cos(a-ISO)<-.15){
        g.push(0,0,18.61,0,Math.PI);
        festoon();g.pop();
      }
    }else if(i%2===0&&v<.48&&(lobby||Math.cos(a-ISO)<-.24)){
      g.ball(0,.28,18.75,1.1,.86,1.2,T.grass,6,3);
      if(i%6===0||map===1)crystal(0,19,.45+rand()*.58);
      else tree(0,19,.8+rand()*.46);
    }
    g.pop();
  }
  if(map!==3){gate(0,-17.45,0,1.18);gate(17,0,-1.57,.91)}
  if(!lobby)return;
  if(map===3){
    g.push(0,-.078,7.2);festoon(true);g.pop();
    for(const s of [-1,1]){
      g.push(s*6.54,-.31,5.28,0,-s*.57);festoon();g.pop();
      pagoda(s*9.02,-3.5,-3.6,.94);
    }
  }else{
    gate(5.6,1,-.2,1.02);
    pagoda(-7,-6,-8,1.86);
  }
  if(map===3)gate(0,-6,0,1.03);
  else if(map===1){crystal(-4.5,6,1.3);crystal(7,6,.83)}
  else{tree(-4.7,6,.99);tree(7.8,4,1.12);tree(-7,1,1.24)}
  for(const s of [-1,1]){
    lamp(s*2.32,8.97,.73);
    g.push(s*5,.28,8,0,-s*.4);
    for(let j=0;j<3;j++)g.box(0,j*.37,0,5.6,.15,.21,j===2?T.accent:wood);
    for(let j=-2;j<3;j++)g.box(j*1.25,.45,0,.21,1.35,.26,wood);
    g.pop();
  }
  g.tube(0,.08,11,2.52,2.42,.16,blue,48);
  g.tube(0,.2,11,2.4,2.32,.1,T.gold,48);
  g.tube(0,.27,11,2.35,2.24,.12,T.edge,48);
  for(let r of [1.19,1.32,2.06])g.ring(0,.34,11,r,.032,T.gold);
  for(let i=0;i<30;i++){
    g.push(0,0,11,0,i*tau/30);
    g.tri([-.06,.342,1.41],[.06,.342,1.41],[0,.342,1.62],T.gold);
    g.pop();
  }
  for(let i=0;i<86;i++){
    const x=(rand()<.5?-1:1)*(2+rand()*5),z=8.5+rand()*5;
    g.ball(x,.26,z,.44,.18+rand()*.33,.46,T.grass,5,3);
    g.ball(x,.52,z,.12,.14,.12,i%2?T.leaf:T.gold,5,3);
  }
}


// Connected courtyards. The terrain is baked once into the static VBO; no
// per-frame procedural generation or extra render pass is needed.
function buildRouteIsland(g,map){
  const T=islands[map],world=WorldRoute.maps[map],tau=2*Math.PI;
  const water=['#316671','#572635','#355978','#342641'][map];
  const dark=['#293f4c','#342632','#283e63','#29233c'][map];
  const boards=['#9b7659','#654650','#5b8bab','#725068'][map];
  const seam=['#8ba793','#e79358','#93ddef','#d3aa75'][map];
  const b=world.bounds,cx=(b.atX+b.toX)/2,cz=(b.atZ+b.toZ)/2;
  g.box(cx,-2.85,cz,b.toX-b.atX+83,.14,b.toZ-b.atZ+83,water);
  function slab(x,z,w,h){
    g.box(x,-1.08,z,w-.8,1.16,h-.8,T.rock);
    g.box(x,-.4,z,w,.76,h,T.edge);
    g.box(x,-.115,z,w-.27,.23,h-.27,T.tile);
  }
  function shrine(x,z,face,large=false){
    g.push(x,0,z,0,face,0,large?1.5:1);
    for(const side of [-1,1]){
      g.box(side*1.38,.20,0,.69,.4,.72,dark);
      g.tube(side*1.38,1.5,0,.21,.18,2.9,T.accent,6);
      g.tube(side*1.38,2.67,0,.23,.21,.12,T.gold,6);
    }
    g.box(0,2.52,0,3.66,.24,.43,T.accent);
    g.box(0,3,0,4.26,.31,.75,dark);
    g.box(0,3.18,0,3.48,.15,.65,T.gold);
    g.push(0,2.64,.29,0,0,.785);
    g.box(0,0,0,.49,.49,.08,T.gold);g.pop();g.pop();
  }
  function tree(x,z,variant){
    const scale=variant?.9:1.19;
    g.push(x,-.06,z,0,.71,0,scale);
    g.tube(0,1.12,0,.37,.18,2.24,'#593b42',6);
    g.ball(-.74,2.37,-.12,1.15,.72,1.09,'#e07caa',7,3);
    g.ball(.66,2.68,.16,1.33,.84,1.24,'#ed95b9',7,3);
    g.ball(.0,3.28,-.27,1.29,.82,1.28,'#ffb9d1',7,3);
    g.ball(-.18,3.50,.75,.92,.62,.63,'#ffd6e0',6,3);
    g.pop();
  }
  function ice(x,z,variant){
    g.push(x,-.37,z,0,variant?-.47:.39,0,variant?.86:1.22);
    g.tube(0,.51,0,1.22,.92,1.2,'#35527c',5);
    for(let n=-1;n<=1;n++){
      const k=n===0?1:.63;
      g.push(n*.73,1,0,0,n*.66,n*.29);
      g.tube(0,k*1.19,0,.40,.31,k*2.35,n===0?'#86d3e8':'#527fbd',5);
      g.tube(0,k*2.48,0,.31,.02,k*.68,'#c1f3f6',5);
      g.pop();
    }
    g.pop();
  }
  function furnace(x,z,large){
    g.push(x,-.15,z,0,.25,0,large?1:.72);
    g.tube(0,.8,0,1.73,1.63,1.55,dark,8);
    g.tube(0,1.44,0,1.66,1.66,.21,'#c26850',8);
    g.tube(0,1.95,0,1.22,1.59,1.01,'#542f42',8);
    g.tube(0,2.50,0,1.62,1.50,.20,T.accent,8);
    g.ring(0,2.62,0,1.31,1.27,'#ffc96a',0,tau,24);
    for(let n=0;n<6;n++){
      g.push(0,0,0,0,n*tau/6);
      g.box(0,1.08,1.53,.18,.87,.14,T.gold);
      g.pop();
    }
    g.pop();
  }
  function lanternPost(x,z,large=false){
    g.push(x,0,z,0,.62,0,large?1.2:.84);
    g.tube(0,1.49,0,.15,.12,3.01,dark,5);
    g.tube(0,.39,0,.27,.25,.59,T.accent,5);
    g.box(0,2.91,.47,.19,.12,1.18,T.gold);
    paperLamp(g,0,2.15,.83,.65,true);
    g.pop();
  }
  function border(x,z,r,theme,front=false){
    if(map===0)tree(x,z,front);
    else if(map===1)furnace(x,z,front);
    else if(map===2)ice(x,z,front);
    else lanternPost(x,z,front);
  }
  for(const link of world.paths){
    const a=world.zones[link.start],d=world.zones[link.end],vert=a.x===d.x;
    const length=vert?Math.abs(a.z-d.z):Math.abs(a.x-d.x),w=Math.min(link.hx,link.hz)*1.92;
    g.push(link.x,-.044,link.z,0,vert?0:Math.PI/2);
    g.box(0,-.37,0,w+.22,.73,length+.85,dark);
    g.box(0,-.064,0,w,.18,length+.8,boards);
    for(let v=-length*.5;v<length*.5;v+=1.28){
      g.box(0,.032,v,w-.16,.025,.037,T.edge);
    }
    for(const side of [-1,1]){
      g.box(side*w*.477,.08,0,.143,.22,length+.70,seam);
      for(let v=-length*.5+5;v<length*.5-4;v+=4.7){
        if(Math.abs(v)>length*.34)continue;
        g.tube(side*w*.48,.39,v,.123,.093,.77,dark,5);
        if(Math.round(v/4.7)%2===0)g.box(side*w*.48,.84,v,.146,.115,.146,T.gold);
      }
    }
    g.pop();
  }
  for(const q of world.zones){
    const {x,z,hx,hz,i}=q;
    slab(x,z,hx*2,hz*2);
    const trace=map===0?2.38:map===1?2.93:map===2?2.15:3.27;
    const bright=i===3?T.gold:seam;
    for(let d=-hz+2;d<hz-1;d+=trace)g.box(x,.004,z+d,hx*2-1.4,.008,.026,T.edge);
    for(let d=-hx+2;d<hx-1;d+=trace)g.box(x+d,.005,z,.026,.008,hz*2-1.4,T.edge);
    g.ring(x,.018,z,i===3?15.98:10.5,.107,bright,0,tau,48);
    g.ring(x,.020,z,4.14,.078,bright,0,tau,36);
    g.ring(x,.022,z,3.64,.06,T.edge,0,tau,36);
    const petals=[7,8,6,12][map];
    for(let j=0;j<petals;j++){
      g.push(x,.025,z,0,j*tau/petals+.14*i);
      g.tri([0,0,.22],[-.73,0,2.21],[0,0,3.40],j%2?T.edge:bright);
      g.tri([0,0,.22],[0,0,3.40],[.73,0,2.21],T.edge);
      g.tri([-.12,0,5.23],[.12,0,5.23],[0,0,5.62],bright);
      if(i===3)g.tri([-.44,0,15.19],[.44,0,15.19],[0,0,15.62],bright);
      g.pop();
    }
    for(const side of [-1,1]){
      for(const k of [-1,1]){
        const xx=x+side*(hx+.26),zz=z+k*(hz-4.3);
        border(xx,zz,1,T,k>0);
      }
      // Painted raised edge on the two sides where there is no bridge opening.
      for(const [ox,oz] of [[side*(hx+.17),0],[0,side*(hz+.17)]]){
        const isLink=world.paths.some(l=>{
          if(l.start!==i&&l.end!==i)return false;
          const other=world.zones[l.start===i?l.end:l.start];
          return Math.sign(other.x-x)===Math.sign(ox)&&Math.sign(other.z-z)===Math.sign(oz);
        });
        if(!isLink){
          g.box(x+ox,.10,z+oz,ox?.48:2*hx,.23,oz?.48:2*hz,dark);
          g.box(x+ox,.251,z+oz,ox?.19:2*hx-.45,.073,oz?.19:2*hz-.45,bright);
        }else shrine(x+ox*.90,z+oz*.90,ox?Math.PI/2:0,i===2);
      }
    }
    if(i===3){
      if(map===3){
        for(const side of [-1,1]){
          for(let k=-1;k<=1;k++){
            const xx=x+side*(hx-2.2);
            lanternPost(xx,z+k*6.8,k===0);
          }
        }
      }else if(map===1){
        furnace(x+hx+1.2,z,false);furnace(x-hx-1.2,z,false);
      }else if(map===2){
        ice(x+hx-1.2,z+hz-2.8,false);
      }else shrine(x,z-hz+1,0,true);
    }
  }
}
