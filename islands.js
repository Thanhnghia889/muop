'use strict';

const campaign={title:"Biên Niên Tam Giới · Vụ mất đèn",prologue:"Đèn bếp của bà đã tắt. Chiếc bánh bay đưa khách về nhà cứ đi vòng giữa mây. Mướp có một đêm để tìm bốn mảnh ấn và thắp lại đường về.",finale:"Mướp ghép bốn mảnh ấn. Kẻ Dệt Nứt kéo sợi chỉ cuối cùng, nhưng đầu kia đã buộc vào chuông bếp. Tiếng leng keng gọi cả xóm ra giữ dây. Đèn sáng. Chiếc bánh đáp xuống, hơi méo một bên. Bà cắt phần giòn nhất cho Mướp.",complete:wins=>Array.isArray(wins)&&wins.length>=4&&wins.slice(0,4).every(n=>Number(n)>0)};

const islands=[
  {name:'Đảo Hoa Đào',boss:'Tướng Quỷ Xích Vân',chapter:"Chương I · Vệt bột trên gió",story:"Mẻ bánh cuối của bà vừa bay khỏi lò thì đèn dẫn đường vụt tắt. Xích Vân chặn Mướp ở cầu đào. Trên móng ông còn dính bột.",relicLore:"Dưới lưỡi Móng Trăng, một sợi chỉ đen sáng lên.",reveal:"“Ta chỉ cố giữ khay bánh!” Xích Vân mở tay. Trong mảnh ấn Gió còn một hòn than đỏ từ Lò Dung Nham.",hint:"Đợi Xích Vân chốt hướng rồi lướt ngang.",sky:'#49a8d9',mist:'#ffdaba',tile:'#76989c',edge:'#3a6269',gold:'#ffcb70',grass:'#569079',rock:'#355675',leaf:'#ff90ad',accent:'#e64134'},
  {name:'Lò Dung Nham',boss:'Lãnh chúa Hỏa Ngục',chapter:"Chương II · Lửa trong vỏ bánh",story:"Lãnh chúa Hỏa Ngục gõ nhịp vào lò. Mỗi tiếng búa lại kéo sợi chỉ đen siết quanh tay ông. Mướp nghe tiếng chuông bếp của bà.",relicLore:"Chùy Nứt bật một cánh Hỏa Liên khỏi lớp than.",reveal:"Trong vỏ bánh cháy có mảnh ấn Lửa. Dưới đáy khay, một dấu chân nhỏ đóng băng chỉ về Thành Băng.",hint:"Rời vòng lửa trước khi quay lại áp sát.",sky:'#4c355d',mist:'#ff9664',tile:'#605365',edge:'#392e49',gold:'#ffae47',grass:'#98443a',rock:'#482941',leaf:'#ff6832',accent:'#bd3734'},
  {name:'Thành Băng',boss:'Nữ vương Sương Giá',chapter:"Chương III · Người giữ ấm",story:"Nữ vương Sương Giá đã đóng băng chiếc bánh để giữ lại hơi ấm cuối cùng. Trong gương, Lính mặt đồng và Mắt bay giật dây bà.",relicLore:"Vòng Hổ Phách giữ hình một chiếc đèn giấy bị tháo bấc.",reveal:"Kẻ Dệt Nứt đã luồn chỉ vào bấc đèn. Mảnh ấn Băng phản chiếu Kỳ Lân Giấy đang gắng thổi tắt nó.",hint:"Chừa một lượt lướt để ra khỏi vùng băng.",sky:'#2d477d',mist:'#82dcf2',tile:'#618db5',edge:'#2d5485',gold:'#abfaff',grass:'#93cfed',rock:'#425e9b',leaf:'#defdff',accent:'#4273ca'},
  {name:'Lễ Hội Đèn Mèo',boss:'Kỳ Lân Giấy',chapter:"Chương IV · Một đốm về nhà",story:"Kỳ Lân Giấy thổi tắt đèn để chỉ đen ngừng cháy. Mướp dùng Ấn Lôi soi đường, lượm từng mẩu bấc sạch rồi thắp đèn mới.",relicLore:"Mướp Rước Đèn là áo bà may cho ngày cả xóm cùng về.",reveal:"Mảnh ấn Đèn nằm dưới chiếc bánh. Trên vỏ bánh là bốn dấu chân. Ghép đủ bốn mảnh để mở Cổng Mộng.",hint:"Đến cạnh đèn đã tắt và giữ nút thắp để phản công.",sky:'#151541',mist:'#65417f',tile:'#454265',edge:'#2c284e',gold:'#ffca69',grass:'#254968',rock:'#322851',leaf:'#ff88ac',accent:'#dd3551'}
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
  const festival=map===3;
  g.shores=[];
  const water=['#46b7be','#ac4340','#498cb7','#15405f'][map];
  const dark=['#293f4c','#342632','#283e63','#29233c'][map];
  const boards=['#9b7659','#654650','#5b8bab','#725068'][map];
  const seam=['#8ba793','#e79358','#93ddef','#d3aa75'][map];
  const b=world.bounds,cx=(b.atX+b.toX)/2,cz=(b.atZ+b.toZ)/2;
  const seaY=festival?-1.34:map===1?-1.88:-1.62;
  g.box(cx,seaY-.07,cz,b.toX-b.atX+83,.14,b.toZ-b.atZ+83,water);
  // The grout and paint sit below all danger zones. No floor pattern is a hit marker.
  const floors=[
    ['#8bb2aa','#adc7aa','#b6ceb1','#bdd0b2','#adc8b5','#bcd1bb','#78aca4','#f2d294','#f8edc8','#e69684'],
    ['#735467','#b67969','#be8368','#ad726a','#b57969','#b97f6e','#845860','#eab16a','#ffd58b','#ed9160'],
    ['#6d99bd','#93c4db','#a1cfdf','#9bc9dd','#a6cedf','#9fc4dc','#659aae','#d5f3f7','#e4faff','#80b1df'],
    ['#282e51','#404669','#484e75','#47476d','#42496c','#404364','#34385c','#b57f69','#ecbd76','#886987']
  ][map];
  function paving(x,z,hx,hz,i){
    if(g.painted){
      // UVs are room-local. Each court follows the exact same footprint as its
      // collision slab. 0 and 2 are exact even in the compact byte vertex path.
      // A tiny lift keeps the art below the bridge ends, props and all telegraphs.
      const X=hx-.19,Z=hz-.19,y=.004;
      const nw=[0,0,2],ne=[2,0,2],sw=[0,2,2],se=[2,2,2];
      const l=x-X,r=x+X,u=z-Z,d=z+Z;
      g.point(l,y,u,nw);g.point(l,y,d,sw);g.point(r,y,d,se);
      g.point(l,y,u,nw);g.point(r,y,d,se);g.point(r,y,u,ne);
      return;
    }
    const w=hx-.22,h=hz-.22,rows=Math.round(2*h/2.65),height=2*h/rows;
    const cols=Math.round(w*2/3.8),width=2*w/cols;
    function quad(l,r,t,b,c,y){
      g.tri([l,y,t],[l,y,b],[r,y,b],c);
      g.tri([l,y,t],[r,y,b],[r,y,t],c);
    }
    g.push(x,0,z);
    for(let j=0;j<rows;j++){
      const t=-h+height*j,off=(j%2)*width*.5;
      for(let k=0;k<cols+(j%2);k++){
        const a=Math.max(-w,-w+width*k-off),b=Math.min(w,-w+width*(k+1)-off);
        const c=floors[1+(k*31+j*23+j*k*3+i)%5];
        quad(a+.02,b-.02,t+.027,t+height-.02,c,.004);
        const code=(k*43+j*17+i*29)%11;
        if(code===2||code===8){
          quad(a+.14,Math.min(a+1.1,b-.07),t+.06,t+.117,floors[5],.006);
          g.tri([b-.39,.006,t+height-.02],[b-.02,.006,t+height-.34],[b-.02,.006,t+height-.02],floors[0]);
        }
      }
    }
    const inlay=floors[6],line=floors[7],ivory=floors[8],petal=floors[9];
    const y=.012;
    g.ring(0,y,0,4.61,4.61,inlay,0,tau,44);
    g.ring(0,y+.002,0,4.48,.09,line,0,tau,44);
    g.ring(0,y+.003,0,4.20,.047,line,0,tau,44);
    g.ring(0,y+.003,0,3.89,3.89,floors[3],0,tau,40);
    function kite(x,z,a,w,r,c,base=.018){
      g.push(x,base,z,0,a);
      g.tri([0,0,-r],[-w,0,0],[0,0,r],c);
      g.tri([0,0,-r],[0,0,r],[w,0,0],c);g.pop();
    }
    function petalShape(r,w,c,near){
      const q=[[0,0,near],[-w,0,r*.53],[-w*.85,0,r*.87],[-w*.26,0,r],[0,0,r*.86],[w*.26,0,r],[w*.85,0,r*.87],[w,0,r*.53]];
      for(let j=1;j<q.length-1;j++)g.tri(q[0],q[j],q[j+1],c);
    }
    const rays=[5,8,6,8][map];
    for(let k=0;k<rays;k++){
      g.push(0,.018,0,0,k*tau/rays+.19*i);
      if(map===0){
        petalShape(3.41,1.14,petal,.37);
        kite(0,1.21,0,.37,.99,line,.002);
      }else if(map===1){
        kite(0,2.11,-.19,k%2?.49:.80,k%2?1.07:1.76,inlay,0);
        kite(0,2.09,-.18,.33,1.04,line,.002);
      }else if(map===2){
        quad(-.125,.125,.24,3.28,ivory,.002);
        for(const sign of [-1,1]){kite(sign*.48,2.08,sign*.85,.15,.78,ivory,.003);kite(sign*.45,1.35,sign*.88,.095,.6,ivory,.003)}
        kite(0,3.19,0,.34,.61,line,.004);
      }else{
        kite(0,2.15,.18,.79,1.63,k%2?line:petal,0);
        kite(0,2.16,.18,.41,.95,inlay,.002);
      }
      kite(0,4.3,0,.115,.22,ivory,.005);
      g.pop();
    }
    g.ring(0,.025,0,.71,.71,ivory,0,tau,16);
    g.ring(0,.026,0,.45,.45,line,0,tau,16);
    // Inlaid trails break up the repeating flagstones and lead towards the gates.
    for(let side=-1;side<2;side+=2){
      const edge=side*(w-.73);
      quad(edge-.24,edge+.24,-h,h,inlay,.009);
      quad(edge-.044,edge+.044,-h,h,line,.010);
      const rim=side*(h-.73);
      quad(-w,w,rim-.24,rim+.24,inlay,.011);
      quad(-w,w,rim-.044,rim+.044,line,.012);
      for(let j=-3;j<=3;j++){
        kite(edge,j*4.5,.785,.30,.30,ivory);
        kite(j*4.5,rim,.785,.30,.30,ivory);
      }
    }
    for(let j=0;j<33;j++){
      const a=j*2.4+i*1.6,r=6.1+Math.cos(j*33.22)*2.45+(j%4)*2.41;
      const u=Math.cos(a)*r,v=Math.sin(a)*r;
      if(map===0&&j%4===0){
        g.push(u,.012,v,0,j*.27,0,.117);
        for(let k=0;k<5;k++){g.push(0,0,0,0,k*tau/5);petalShape(3,1.08,ivory,.32);g.pop()}
        g.ring(0,.01,0,.88,.88,line,0,tau,6);g.pop();
      }else{
        kite(u,v,j,.093,.25,j%2===0?petal:ivory,.012);
        kite(u+.30,v+.22,j+.9,.074,.16,j%3===0?line:inlay,.012);
      }
    }
    g.pop();
  }
  function slab(x,z,w,h){
    g.box(x,-1.08,z,w-.8,1.16,h-.8,T.rock);
    g.box(x,-.4,z,w,.76,h,T.edge);
    g.box(x,-.115,z,w-.27,.23,h-.27,floors[0]);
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
    g.pool(.24,.083,-.38,2.24,1.62,'#325264',.35,10);
    g.tube(0,1.12,0,.37,.18,2.24,'#593b42',6);
    g.ball(-.74,2.37,-.12,1.15,.72,1.09,'#e07caa',7,3);
    g.ball(.66,2.68,.16,1.33,.84,1.24,'#ed95b9',7,3);
    g.ball(.0,3.28,-.27,1.29,.82,1.28,'#ffb9d1',7,3);
    g.ball(-.18,3.50,.75,.92,.62,.63,'#ffd6e0',6,3);
    g.pop();
  }
  function ice(x,z,variant){
    g.pool(x,.024,z,2.51,2.06,'#9cecff',.57,9);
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
    g.pool(x,.023,z,large?3.86:2.65,large?3.86:2.65,'#ffae49',.55,10);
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
  // Only the small static lanterns use this folded front. The ground camera
  // cannot orbit the bridge. Gameplay lanterns keep the full round shell.
  function fixedLamp(x,y,z,size){
    const yaw=-Math.PI/6-Math.atan2(g.m[6],g.m[8]);
    g.push(x,y,z,-.618,yaw,0,size);
    for(let side=-1;side<=1;side+=2){
      const a=[.222*side,.513,0],b=[.497*side,.215,-.04];
      const c=[.468*side,-.222,-.042],d=[.243*side,-.463,0];
      const u=[0,.471,.129],v=[0,-.491,.138];
      g.tri(u,a,b,'#ff7238');g.tri(u,b,v,side>0?'#ffbf50':'#ffdc72');
      g.tri(b,c,v,'#ff8c25');g.tri(c,d,v,'#ec4532');
      g.tri(a,[0,.59,0],[0,.422,.162],'#ffdb6f');
      g.tri([.232*side,-.42,.048],[0,-.518,.174],[0,-.372,.175],'#b42130');
    }
    g.tri([-.133,-.821,0],[0,-.449,.15],[.133,-.821,0],'#e73b2f');
    g.tri([-.112,.239,.167],[.098,.14,.167],[0,-.24,.176],'#fff6b7');
    g.pop();
  }
  function postShade(x,z,angle,scale){
    g.push(x,.025,z,0,angle,0,scale);
    g.pool(.56,0,-.85,.48,1.73,'#12142e',.43,8);
    g.pool(0,.001,0,.56,.57,'#181832',.73,7);
    g.pop();
  }
  function shore(side,w,length,tint){
    const dx=side*(w*.5+1.64),m=g.m;
    g.shores.push({x:m[9]+m[0]*dx,z:m[11]+m[2]*dx,dx:m[0],dz:m[2],y:seaY+.027});
    g.pool(dx,seaY+.055,0,1.67,Math.min(length*.45,2.77),tint,.55);
  }
  // Blossom wood, forge plates and translucent-looking facets are painted
  // on the same walkable rectangles. Keep decorative accents near the rails.
  // A four-panel sheet mapped in bridge-local space, inset beyond the guillotine
  // edge. Both entrances stay open and every bridge uses the simulation's width.
  function deckArt(length,w){
    const h=w*.492,b=length*.5+.093,y=.045;
    const u=map%2,v=map>>1;
    const nw=[u+.012,v+.02,1.7],ne=[u+.988,v+.02,1.7];
    const sw=[u+.012,v+.98,1.7],se=[u+.988,v+.98,1.7];
    g.point(-h,y,-b,nw);g.point(-h,y,b,sw);g.point(h,y,b,se);
    g.point(-h,y,-b,nw);g.point(h,y,b,se);g.point(h,y,-b,ne);
  }
  function dayDeck(length,w){
    const n=Math.ceil(length/1.11),step=length/n,h=w*.49;
    const tones=map===0?['#ac7851','#bf8859','#c99063']:
      map===1?['#644253','#70475a','#755055']:['#6591ba','#5895b9','#6ea5c5'];
    if(g.clad)deckArt(length,w);
    else for(let j=0;j<n;j++){
      const z=(j+.5)*step-length*.5,t=z-step*.5+.026,b=z+step*.5-.026;
      const a=[-h,.033,t],c=[h,.033,b];
      g.tri(a,[h,.033,t],c,tones[j%3]);g.tri(a,c,[-h,.033,b],tones[(j+(map===2?1:0))%3]);
      for(let side=-1;side<=1;side+=2){
        const edge=h*side,inner=(h-1.24)*side;
        if(map===0){
          const u=side*(1.08+j%3*.51);
          g.tri([u,.037,z-.087],[edge,.037,z-.103],[inner,.037,z+.034],'#9d5e44');
          g.tri([inner,.041,z],[inner-.19,.041,z+.112],[inner+.14,.041,z+.126],'#ffceb2');
          g.tri([inner+.13,.041,z+.122],[inner+.25,.041,z-.027],[inner+.212,.041,z+.23],'#ff9aa4');
        }else if(map===1){
          g.tri([edge,.039,t],[inner,.039,z],[edge,.039,b],'#452b43');
          g.tri([edge,.042,t+.135],[inner+side*.24,.042,z],[edge,.042,b-.135],'#efa552');
          g.tri([edge,.044,t+.243],[inner+side*.57,.044,z],[edge,.044,b-.242],'#ffe190');
        }else{
          const u=side*((j*3)%5+.285);
          g.tri([u,.041,t],[inner,.041,z],[edge,.041,b],'#94cde3');
          g.tri([u,.044,t],[edge,.044,b],[u+.29,.044,t],'#c0f2eb');
        }
      }
    }
    for(let s=-1;s<=1;s+=2){
      shore(s,w,length,map===1?'#fb953b':map===2?'#bff8ff':'#98e5cc');
      if(map!==0)g.pool(s*(h-.86),.047,0,1.21,length*.52,map===1?'#ff963a':'#ccffff',.46,10);
    }
  }
  function lanternDeck(length,w){
    // The board faces are already in the static terrain buffer. Grain,
    // brass pegs and the concealed join at each shore cost no animation.
    const n=Math.ceil(length/.75),pitch=length/n,edge=w*.49;
    const tones=['#96523c','#87453a','#8a4e3e','#804239'];
    if(g.clad)deckArt(length,w);
    else for(let j=0;j<n;j++){
      const z=(j+.5)*pitch-length*.5;
      const wide=w*.5-.079,depth=pitch*.5-.017,col=tones[(j*3)%4];
      const a=[-wide,.0395,z-depth],b=[wide,.0395,z-depth];
      const c=[wide,.0395,z+depth],d=[-wide,.0395,z+depth];
      g.tri(a,b,c,col);g.tri(c,d,a,col);
      for(let s=-1;s<=1;s+=2){
        const a=s*(.5+(j*47%25)*.089);
        g.tri([a,.042,z+.132],[s*4.67,.042,z+.086],[s*3.41,.042,z+.169],'#b86e47');
        g.tri([s*1.53,.042,z-.16],[s*5.19,.042,z-.132],[s*3.31,.042,z-.204],'#663036');
        const x=s*(edge-.514);
        g.tri([x-.084,.043,z],[x,.043,z+.086],[x+.086,.043,z],'#ffc173');
        g.tri([x-.084,.043,z],[x,.043,z-.081],[x+.086,.043,z],'#f9cc83');
      }
    }
    for(let s=-1;s<=1;s+=2){
      // Shore reflections are bounded to the gap, never a traversable decal.
      shore(s,w,length,'#68cacf');
      for(let j=-1;j<=1;j++){
        const u=j*length*.335;
        g.push(s*edge,.058,u,0,0,0,.82);
        g.tube(0,.693,0,.098,.083,1.28,dark,4);
        g.tube(0,.278,0,.16,.145,.18,T.gold,4);
        g.tube(0,1.65,0,.449,.205,.178,dark,4);
        fixedLamp(0,1.223,0,.71);
        g.pop();
        g.pool(s*(edge-.53),.048,u,1.04,.77,'#ffbd57',.68,8);
        g.pool(s*(edge-1.35),.05,u,1.71,1.145,'#ff9d47',.43,8);
        g.push(s*(edge-.88),.053,u,0,.706*s);
        g.pool(0,0,0,.96,.135,'#180f2e',.59,8);g.pop();
      }
      g.box(s*edge,.512,0,.098,.101,length-.07,'#ba4a29');
      g.box(s*edge,.57,0,.109,.025,length-.07,'#f7b545');
    }
  }
  function lanternPost(x,z,large=false){
    const scale=large?1.2:.84;
    g.pool(x+.42,.021,z+.51,2.45*scale,2.36*scale,'#ffb14f',.48,12);
    postShade(x,z,.27,scale);
    g.push(x,0,z,0,.62,0,scale);
    g.tube(0,1.49,0,.15,.12,3.01,dark,5);
    g.tube(0,.39,0,.27,.25,.59,T.accent,5);
    g.box(0,2.91,.47,.19,.12,1.18,T.gold);
    fixedLamp(0,2.15,.83,.65);
    g.pop();
  }
  function border(x,z,r,theme,front=false){
    g.ring(x,.015,z,1.43,1.43,floors[6],0,tau,11);
    if(map===0)tree(x,z,front);
    else if(map===1)furnace(x,z,front);
    else if(map===2)ice(x,z,front);
    else lanternPost(x,z,front);
  }
  function landing(x,z,face,width){
    // Paired posts frame the playable opening, including a boss in the centre.
    g.push(x,0,z,0,face);
    for(const side of [-1,1]){
      const at=(width+.25)*side;
      if(festival){
        g.pool(at,.019,0,2.04,1.85,'#ffb657',.45);
      }
      postShade(at,0,.27-face,.91);
      g.box(at,.19,0,.68,.38,.78,dark);
      g.tube(at,1.05,0,.18,.15,1.94,T.accent,6);
      g.box(at,2.02,0,.58,.18,.61,dark);
      g.box(at,1.66,0,.36,.46,.4,T.gold);
      g.box(at-side*.73,.023,0,.78,.03,.18,T.gold);
    }
    g.pop();
  }
  for(const link of world.paths){
    g.region(link);
    const a=world.zones[link.start],d=world.zones[link.end],vert=a.x===d.x;
    // The traversable rectangle connects zone centers; rails end at each shore.
    const sideA=vert?a.hz:a.hx,sideB=vert?d.hz:d.hx;
    const length=(vert?Math.abs(a.z-d.z):Math.abs(a.x-d.x))-sideA-sideB+.42,w=Math.min(link.hx,link.hz)*2;
    const mx=link.x+Math.sign(d.x-a.x)*(sideA-sideB)/2,mz=link.z+Math.sign(d.z-a.z)*(sideA-sideB)/2;
    g.push(mx,-.044,mz,0,vert?0:Math.PI/2);
    g.box(0,-.37,0,w+.22,.73,length+.85,dark);
    g.box(0,-.064,0,w,.18,length+.8,boards);
    if(festival)lanternDeck(length,w);
    else dayDeck(length,w);
    for(const side of [-1,1]){
      g.box(side*w*.49,.08,0,.143,.22,length+.70,seam);
      if(!festival)for(let v=-length*.5+.47;v<length*.5;v+=3.4){
        g.pool(side*(w*.49-.373),.052,v,.54,.14,'#172038',.62,7);
        g.tube(side*w*.49,.39,v,.123,.093,.77,dark,5);
        if(Math.round(v/4.7)%2===0)g.box(side*w*.49,.84,v,.146,.115,.146,T.gold);
      }
    }
    g.pop();
  }
  for(const q of world.zones){
    g.region(q);
    const {x,z,hx,hz,i}=q;
    slab(x,z,hx*2,hz*2);
    const bright=i===3?T.gold:seam;
    paving(x,z,hx,hz,i);
    for(const side of [-1,1]){
      for(const k of [-1,1]){
        const xx=x+side*(hx+.26),zz=z+k*(hz-4.3);
        border(xx,zz,1,T,k>0);
      }
      // Leave the flared mouths of the widened east/west bridges clear.
      const mouth=world.paths.find(l=>(l.start===i||l.end===i)&&Math.sign(l.x-x)===side);
      for(let j=-2;j<=2;j++){
        if(mouth&&Math.abs(j*4.54)<mouth.hz+1)continue;
        const k=side*(hx+.69),v=z+j*4.54;
        g.ring(x+k+side*1.95,seaY+.013,v,1.18,.076,map===1?'#ff9a5a':map===3?'#6687b0':'#a8e2d9',0,3.98,12);
        if(!j)continue;
        g.ball(x+k,.05,v,.96,.43,1.2,T.grass,6,3);
        g.ball(x+k-side*.37,.29,v-.38,.36,.21,.34,j%2?T.leaf:T.gold,5,3);
      }
      for(const [ox,oz] of [[side*(hx+.17),0],[0,side*(hz+.17)]]){
        const isLink=world.paths.find(l=>{
          if(l.start!==i&&l.end!==i)return false;
          const other=world.zones[l.start===i?l.end:l.start];
          return Math.sign(other.x-x)===Math.sign(ox)&&Math.sign(other.z-z)===Math.sign(oz);
        });
        if(!isLink){
          g.box(x+ox,.10,z+oz,ox?.48:2*hx,.23,oz?.48:2*hz,dark);
          g.box(x+ox,.251,z+oz,ox?.19:2*hx-.45,.073,oz?.19:2*hz-.45,bright);
        }else landing(x+ox*.975,z+oz*.975,ox?Math.PI/2:0,Math.min(isLink.hx,isLink.hz));
      }
    }
    if(i===3){
      if(map===3){
        for(const side of [-1,1]){
          for(let k=-1;k<=1;k++){
            const xx=x+side*(hx-2.2);
            if(!k&&world.paths.some(l=>(l.start===i||l.end===i)&&Math.sign(l.x-x)===side))continue;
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

// Hiên Nắng. Cảnh nhiều lớp vẽ tay trong hệ tọa độ 1200 × 540.
// Trình duyệt giữ lại lớp tranh bên dưới nhân vật WebGL, không dựng lại mỗi khung hình.
function paintHarbour(map){
  const host=document.getElementById('harbour');
  if(!host||host.dataset.sky===String(map))return;
  host.dataset.sky=String(map);
  const mural=new Image();
  mural.alt='';mural.decoding='async';mural.fetchPriority='high';
  mural.draggable=false;
  // Keep the last complete painting on screen while the next one decodes.
  // The very first visit uses the built-in drawing. A slow, stale request
  // must never put the old island back after a second selection.
  if(!host.firstElementChild)paintHarbourFallback(host,map);
  host.pendingMural=mural;
  const show=ready=>{
    if(host.pendingMural!==mural)return;
    host.pendingMural=null;
    if(ready)host.replaceChildren(mural);
    else paintHarbourFallback(host,map);
  };
  mural.onerror=()=>show(false);
  mural.onload=()=>{
    if(mural.decode)mural.decode().then(()=>show(true),()=>show(!!mural.naturalWidth));
    else show(true);
  };
  mural.src='hien-'+map+'.webp';
}
function paintHarbourFallback(host,map){
  const night=map===3,frost=map===2,fire=map===1;
  const [sky,fog,far,peak,water,roof,trim,leaf,flower,shadow,ink]=[
    ['#53c9ef','#fff2c1','#acdede','#62b7bb','#50c3c8','#168298','#194667','#51ac78','#ff9eaa','#df6278','#733c46'],
    ['#fd8c70','#ffe5a9','#f0a46c','#ce6a50','#eba460','#465476','#473958','#de763d','#ffc447','#e58a3d','#723847'],
    ['#64bbef','#e5faf8','#b1cfe9','#5b99c6','#55bacf','#526ca5','#2b4577','#59bcd1','#f0fffd','#99dff0','#434e7b'],
    ['#20255e','#e697a3','#815c94','#484a85','#395583','#323e75','#312953','#398187','#eb6998','#955082','#48294d']
  ][map];
  const cloud=night?'#f6bdd0':'#fffbea',roofLight=frost?'#e1fbff':night?'#7869a3':'#54c1bf';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function blossom(x,y,r,tone){
    return '<g transform="translate('+x+' '+y+') scale('+r+')"><path fill="'+tone+'" d="M0 7C-24 16-26-9-10-9C-9-27 9-27 11-10C31-10 22 15 4 9Z"/><circle r="4" fill="#ffdc81"/></g>';
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 540" preserveAspectRatio="none" aria-hidden="true">
  <defs>
   <linearGradient id="hiSky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".94" stop-color="${fog}"/></linearGradient>
   <linearGradient id="hiSea" x2="0" y2="1"><stop stop-color="${night?'#be83a2':frost?'#bbf8fa':'#b8efe0'}"/><stop offset="1" stop-color="${water}"/></linearGradient>
   <linearGradient id="hiDeck" x2="0" y2="1"><stop stop-color="${night?'#ae6473':'#ffe7a2'}"/><stop offset="1" stop-color="${night?'#602f53':'#d6844d'}"/></linearGradient>
   <g id="hiCloud"><path fill="${cloud}" d="M-116 0q-18-1-10-8 11-6 34-6 2-20 28-19 5-27 41-25 23 0 31 25 29-7 42 14 14-7 26 6 20-1 29 5 6 8-21 8Z"/><path d="M-41 7h102M-67 7h11M-89 13h61" fill="none" stroke="${cloud}" stroke-width="4" stroke-linecap="round"/></g>
   <g id="hiRoof">
    <path d="M-67 0Q-39 0-30-21h60Q39-2 67 0L50 9H-50Z" fill="${roof}" stroke="${trim}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-64 0Q-42 3-29-20M-38 3Q-24-3-17-19M-17 4L-6-19M6-19L17 4M17-19Q24-3 38 3M29-20Q45 4 64 0" fill="none" stroke="${roofLight}" stroke-width="4"/>
    <path d="M-65 1Q0 11 65 1M-32-21H32" stroke="${frost?'#fcfffb':'#ffda77'}" stroke-width="4" fill="none" stroke-linecap="round"/>
   </g>
   <g id="hiTower">
    <path d="M-42 6H42V106H-42Z" fill="${night?'#b97379':'#fff1c7'}"/>
    <path d="M-33-34H33V77H-33Z" fill="${night?'#f39756':'#ffd896'}"/>
    <path d="M-36 8v95M36 8v95M-40 52h80M-12-34v133M12-34v133" stroke="#b74d3a" stroke-width="7"/>
    <path d="M-23-21v14M0-25v18M23-21v14M-24 21v19M0 21v19M24 21v19" stroke="${night?'#ffde7e':trim}" stroke-width="10"/>
    <path d="M0-91v35" stroke="${trim}" stroke-width="4"/><circle cy="-85" r="5" fill="#ffe198"/>
    <use href="#hiRoof" transform="translate(0 -36) scale(.76)"/><use href="#hiRoof"/><use href="#hiRoof" transform="translate(0 49) scale(1.12)"/>
   </g>
   <g id="hiTree">
    <path d="M-7 77Q2 24-41-6M0 38Q32 14 39-9M-3 42L7-35" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-49 14Q-84 11-67-17Q-77-45-43-47Q-48-70-12-65Q1-96 35-73Q59-76 57-47Q80-43 71-21Q90 9 53 14Q31 34 15 14Q-9 32-27 10Q-43 25-49 14" fill="${shadow}"/>
    <path d="M-70-19Q-83-50-48-49Q-49-69-14-68Q0-98 30-78Q56-80 57-54Q86-46 66-24Q51-5 37-22Q22 1 0-15Q-22 3-39-16Q-60-1-70-19" fill="${flower}"/>
    <path d="M-48-50q-1-21 31-16 16-30 42-14 13-3 22 9-27-3-31 13-23-10-35 10-11-9-29-2" fill="${frost?'#fff':night?'#ffada5':'#ffe2c3'}"/>
    ${blossom(-31,-31,.57,cloud)}${blossom(24,-53,.7,cloud)}${blossom(47,-18,.4,cloud)}
   </g>
   <g id="hiLamp">
    <path d="M0-34v17M0 21v16" stroke="#743039" stroke-width="3"/>
    <path d="M-6-18Q-24 0-7 20H7Q24 0 6-18Z" fill="#ff6338" stroke="#9e3841" stroke-width="2"/>
    <ellipse rx="6" ry="19" fill="#ffb73c"/><path d="M-8-18h16M-8 20h16" stroke="#ffec87" stroke-width="5"/>
    <path d="M0 21l-4 14h8Z" fill="#e72137"/>
   </g>
   <g id="hiHill"><path d="M0 2C26-9 17-60 48-65S75-8 101-30Q122-45 146 2Z" fill="currentColor"/><path d="M18-9Q42-77 55-60C34-68 40-13 30-7" fill="#fff" opacity=".19"/></g>
   <g id="hiPaw" fill="currentColor"><path d="M-14 8C-13 1-4-9 0-8S15 2 14 9Q12 15 0 12Q-14 17-14 8"/><ellipse cx="-16" cy="-6" rx="4.3" ry="6" transform="rotate(-28 -16 -6)"/><ellipse cx="-6" cy="-15" rx="4.4" ry="6"/><ellipse cx="6" cy="-15" rx="4.4" ry="6"/><ellipse cx="16" cy="-6" rx="4.3" ry="6" transform="rotate(28 16 -6)"/></g>
   <g id="hiKite">
    <path d="M-34-3Q-53 17-85 7T-116 12M-34 6Q-54 28-81 23" stroke="#c45546" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-44-26l-28-5 12 24-12 27 34-10Q5 38 33 9Q43-9 29-18Q-6-42-44-26" fill="#fc8650" stroke="#99434b" stroke-width="3"/>
    <path d="M-4-29Q-23-3-2 22M-28-27Q-45-5-28 14" stroke="#ffe8a6" stroke-width="8" fill="none"/>
    <circle cx="15" cy="-9" r="9" fill="#fff3cc"/><circle cx="18" cy="-10" r="5.5" fill="#3e3346"/>
    <path d="M34-11Q29-5 35 5M-5 22l-7 18 23-21" stroke="#b94748" stroke-width="3" fill="#f8ba3b"/>
   </g>
  </defs>
  <path fill="url(#hiSky)" d="M0 0H1200V325H0Z"/>
  <circle cx="838" cy="127" r="84" fill="#fff3ba" opacity=".15"/><circle cx="838" cy="127" r="65" fill="#ffecaf" opacity=".29"/>
  <circle cx="838" cy="127" r="52" fill="${night?'#fff0c6':'#fffad8'}"/>
  ${night?repeat(49,i=>'<circle fill="#fff8cf" cx="'+(i*293%1200)+'" cy="'+(i*i*13%183)+'" r="'+(i%3*.5+.7)+'"/>'):''}
  <g opacity=".78"><use href="#hiCloud" transform="translate(167 127) scale(1.18)"/><use href="#hiCloud" transform="translate(511 92) scale(.55)"/><use href="#hiCloud" transform="translate(945 158) scale(1.12)"/><use href="#hiCloud" transform="translate(687 200) scale(.72)"/></g>
  <g color="${far}">${repeat(7,i=>'<use href="#hiHill" transform="translate('+(i*191-37)+' 299) scale(1.98 '+(1.9+Math.cos(i*2)*.83)+')"/>')}</g>
  ${fire?'<path d="M615 272Q741 205 772 149L839 149Q886 215 951 272" fill="#a75353"/><path d="M733 197L773 147H838L873 201 823 169 819 207 795 159Z" fill="#ffcb59"/><use href="#hiCloud" transform="translate(811 137) scale(.43)"/>':frost?'<path d="M83 299L233 100 398 262 535 165 718 295M780 265L964 84 1126 268" fill="#92bcda"/><path d="M158 198L233 100 315 181 253 154 239 180 218 149Z M875 172L964 84 1043 171 983 139 970 171 951 134Z" fill="#fff"/>':''}
  <path fill="url(#hiSea)" d="M0 274H1200V474H0Z"/>
  <g fill="${cloud}" opacity=".62">${repeat(51,i=>'<rect x="'+(i*269%1200)+'" y="'+(277+i*i*11%101)+'" width="'+(9+i*13%52)+'" height="'+(1+i%3)+'" rx="2"/>')}</g>
  <g color="${peak}"><use href="#hiHill" transform="translate(134 291) scale(2.2 1.65)"/><use href="#hiHill" transform="translate(702 282) scale(2.6 .92)"/></g>
  <g opacity=".84"><use href="#hiTower" transform="translate(844 191) scale(.79)"/><use href="#hiTower" transform="translate(373 227) scale(.52)"/></g>
  <path fill="${leaf}" d="M241 290q38-16 68-8 39-27 75-13 25-22 55 3 28-7 42 18ZM710 285q33-28 60-17 11-28 40-18 21-20 46 3 55-9 76 31Z"/>
  <path d="M709 289q62 3 153 1m-20 6h62M298 297h168" stroke="${cloud}" stroke-width="3" opacity=".74" fill="none" stroke-linecap="round"/>
  <path d="M-30 348Q223 220 467 333" stroke="${ink}" stroke-width="19" fill="none"/><path d="M-30 334Q223 206 467 319" stroke="#ee7351" stroke-width="15" fill="none"/>
  ${repeat(10,i=>'<path d="M'+(10+i*45)+' '+(283+Math.pow(i-5,2)*2)+'v-23" stroke="#af483c" stroke-width="6"/>')}
  <path d="M0 344V146L55 122H186V339Z" fill="${night?'#ef9964':'#ffdfa2'}"/>
  <path d="M0 292V163H179V326M18 190H164M25 219H167M40 158V310M102 159V308" fill="none" stroke="${ink}" stroke-width="10"/>
  <use href="#hiRoof" transform="translate(57 137) scale(2.6 2.8)"/>
  <use href="#hiTree" transform="translate(27 221) scale(1.7)"/><use href="#hiTree" transform="translate(260 254) scale(.93)"/>
  <use href="#hiTree" transform="translate(448 306) scale(.55)"/>
  <g transform="translate(1120 159)">
   <path d="M-119 0H198V225H-116Z" fill="${night?'#de926c':'#fff1bc'}" stroke="${ink}" stroke-width="7"/>
   <path d="M-96 15H130V175H-96Z" fill="${night?'#ffc154':trim}"/>
   ${repeat(6,i=>'<path d="M'+(-91+i*34)+' 14V178" stroke="#cc6f4a" stroke-width="6"/>')}
   <use href="#hiRoof" transform="scale(2.7 2.7)"/>
   <path d="M-134 80H115V144Q97 167 81 146Q63 165 47 146Q28 165 13 146Q-4 165-21 146Q-40 165-55 146Q-73 165-89 146Q-118 165-134 145Z" fill="#f16d43" stroke="${ink}" stroke-width="5"/>
   ${repeat(4,i=>'<path d="M'+(-122+i*68)+' 84v60q15 17 30 0V84Z" fill="#ffedba"/>')}
   <path d="M-145 9V63" stroke="${ink}" stroke-width="6"/>
   <circle cx="-145" cy="62" r="35" fill="#ffe7a3" stroke="${ink}" stroke-width="7"/>
   <use href="#hiPaw" color="#d35b3f" transform="translate(-145 65) scale(1.14)"/>
  </g>
  <use href="#hiTree" transform="translate(1160 323) scale(1.17)"/><use href="#hiTree" transform="translate(963 323) scale(.79)"/>
  <path d="M-5-13Q220 79 457-8M926-18Q1020 28 1210 77" fill="none" stroke="${ink}" stroke-width="4"/>
  ${repeat(7,i=>'<path d="M'+(19+i*60)+' '+(2+27*Math.sin(.5*i))+'l34 5-24 36Z" fill="'+['#f7734e','#ffe07c',roof][i%3]+'"/>')}
  <use href="#hiKite" transform="translate(526 119) rotate(-13) scale(.68)"/>
  <use href="#hiLamp" transform="translate(1011 48) scale(1.03)"/><use href="#hiLamp" transform="translate(1152 87) scale(1.42)"/>
  ${night?repeat(14,i=>'<use href="#hiLamp" transform="translate('+(i*139%1177)+' '+(42+i*i*37%247)+') scale('+(i%3*.16+.4)+')"/>'):''}
  <path d="M0 395V328Q59 300 96 327T183 325Q215 276 270 316Q335 285 357 331Q395 314 424 352Q458 341 516 394ZM775 391Q819 315 860 336Q869 302 903 309Q934 269 975 325Q1020 292 1040 317Q1139 296 1200 337V407Z" fill="${leaf}"/>
  <path d="M0 364H1200V397H0Z" fill="${ink}"/><path d="M0 365H1200" stroke="#f79a51" stroke-width="9"/>
  <path d="M0 383H1200V540H0Z" fill="url(#hiDeck)"/>
  <g fill="none" stroke="${night?'#532a47':'#b86540'}" stroke-width="3" opacity=".57">
    <path d="M0 398H1200M0 420H1200M0 457H1200M0 510H1200"/>
    ${repeat(11,i=>'<path d="M'+(i*124-31)+' 383l'+(i-5)*43+' 157"/>')}
  </g>
  <g fill="none" stroke="${night?'#9b525b':'#fff4bb'}" opacity=".78" stroke-width="4" stroke-linecap="round">
   ${repeat(34,i=>'<path d="M'+(i*179%1198)+' '+(396+i*16%142)+'h'+(i*17%55+12)+'"/>')}
  </g>
  ${repeat(43,i=>blossom(i%2?i*83%445:844+i*79%358,333+i*53%67,.24+i%5*.084,i%3?flower:cloud))}
 </svg>`;
  host.innerHTML=svg;
}
function bakeHarbour(g,map){
  // A lacquer tray with brass cladding. The rim follows the same perspective as the feet.
  const [base,face,line,trim,bloom]=[
    ['#393335','#397671','#ffce82','#a86838','#f6a485'],
    ['#431f2b','#7e3e3b','#ffcc68','#c15d30','#ff9152'],
    ['#252d57','#4c7ca0','#d3ecff','#5594b0','#9ee1e8'],
    ['#271d39','#613855','#ffcc75','#b5653e','#fb8f47']
  ][map];
  g.push(0,0,11);
  g.tube(0,.138,0,1.81,1.86,.157,base,64);
  g.tube(0,.231,0,1.858,1.86,.036,trim,64);
  g.tube(0,.269,0,1.89,1.867,.049,base,64);
  g.tube(0,.312,0,1.89,1.83,.046,line,64);
  g.ring(0,.336,0,1.81,1.81,face,0,tau,64);
  g.pool(-.53,.3365,-.48,1.46,1.04,map===2?'#c5ffff':'#ffd197',.36,32);
  g.ring(0,.337,0,1.795,.134,base,0,tau,64);
  g.ring(0,.3377,0,1.762,.014,line,0,tau,64);
  g.ring(0,.338,0,1.638,.018,line,0,tau,64);
  g.ring(0,.339,0,1.522,.011,trim,0,tau,64);
  for(let j=0;j<24;j++){
    g.push(0,.340,0,0,j*tau/24);
    g.tri([-.083,0,1.706],[0,0,1.747],[.084,0,1.706],line);
    g.tri([-.083,0,1.706],[0,0,1.666],[.084,0,1.706],trim);
    if(j%3===0){
      for(const d of [-1,1]){
        g.tri([0,0,1.514],[.063*d,0,1.38],[.22*d,0,1.31],line);
        g.tri([0,0,1.514],[.22*d,0,1.31],[.167*d,0,1.422],trim);
      }
      g.tri([-.066,0,1.345],[0,0,1.16],[.066,0,1.345],bloom);
      g.tri([-.066,0,1.345],[0,0,1.442],[.066,0,1.345],line);
    }
    g.pop();
  }
  g.pop();
}
