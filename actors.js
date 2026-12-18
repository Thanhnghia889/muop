'use strict';

// Các khớp dùng tọa độ cục bộ. Trục Y hướng lên, mặt nhân vật hướng về +Z.
globalThis.Actors = (() => {
  const {sin, cos, PI, max, min} = Math;
  const fur='#ff9b2e', stripe='#b84216', cream='#fff2cf', pink='#ff7979', ink='#331929';
  const gold='#ffc04c', light='#fff09a', teal='#173451', sea='#177784', aqua='#4effff';
  const red='#da1835', ruby='#ff4344', black='#201929', white='#fffefd';
  const dawn={fur,stripe,cream,teal,sea,red,ruby,gem:aqua,iris:'#b04a20',brow:'#852c21',cheek:'#ff9180'};
  const lunar={fur:'#f2ebff',stripe:'#9c76cd',cream:'#fffafe',teal:'#302365',sea:'#6e4aca',
    red:'#6833c7',ruby:'#bd82ff',gem:'#d09bff',iris:'#836cef',brow:'#452878',cheek:'#ffa3c7'};
  const jade={fur:'#414657',stripe:'#171e2c',cream:'#fff8df',teal:'#103c3d',sea:'#26a77f',
    red:'#126457',ruby:'#3ee2a0',gem:'#82ffd0',iris:'#1cd98e',brow:'#e5ad50',cheek:'#e78c85'};
  const festival={fur:'#ffd684',stripe:'#d75622',cream:'#fff7de',teal:'#651739',sea:'#da203f',
    red:'#c60c32',ruby:'#ff573e',gem:'#ffed66',iris:'#008f94',brow:'#832732',cheek:'#ff6e64'};

  function jewel(g,x,y,z,r,h,color){
    g.tube(x,y-h*.25,z,0,r,h*.5,color,5);
    g.tube(x,y+h*.25,z,r,0,h*.5,color,5);
  }
  function link(g,x,y,z,u,v,w,r,color){
    const dx=u-x,dy=v-y,dz=w-z;
    g.push((x+u)/2,(y+v)/2,(z+w)/2,Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz));
    g.tube(0,0,0,r*1.08,r,Math.hypot(dx,dy,dz),color,7);
    g.pop();
  }
  function ear(g,s,color,inside,flick=0) {
    g.push(.378*s,.29,0,-.08-flick*.35,flick*s,-.28*s+flick*.48*s);
    const a=[-.22,-.06,.04],b=[.22,-.06,.04],c=[0,.38,.05],d=[0,.01,-.18];
    g.tri(a,b,c,color);
    g.tri(d,c,b,color);g.tri(a,c,d,color);g.tri(a,d,b,color);
    g.tri([-.145,.014,.058],[.145,.014,.058],[0,.295,.062],inside);
    g.tri([-.10,.035,.065],[.10,.035,.065],[0,.13,.069],cream);
    g.pop();
  }
  // Dải lông ôm theo mặt cong trên đầu, giữ nguyên khi nhân vật quay.
  const markings=[];
  for(let stripeIndex=-1;stripeIndex<=1;stripeIndex++){
    const line=[];
    for(let k=0;k<=12;k++){
      const f=k/12,theta=-1.11+(stripeIndex===0?2.10:1.94)*f;
      for(let side=-1;side<=1;side+=2){
        const x=.182*stripeIndex+side*(.002+.054*Math.pow(sin(PI*f),.52));
        const radius=Math.sqrt(1-(x/.59)**2);
        line.push([x,.463*radius*cos(theta),.496*radius*sin(theta)]);
      }
    }
    markings.push(line);
  }
  for(let side=-1;side<=1;side+=2)for(let row=0;row<2;row++){
    const line=[];
    for(let k=0;k<=8;k++){
      const f=k/8,theta=-.44+.955*f;
      for(let edge=-1;edge<=1;edge+=2){
        const y=.042+row*.11+edge*.033*sin(PI*f)+theta*.032;
        const radius=Math.sqrt(1-(y/.458)**2);
        line.push([side*.596*radius*cos(theta),y,.496*radius*sin(theta)]);
      }
    }
    markings.push(line);
  }
  function face(g,t,hit,cast,guard,coat,attention=0,earLag=0,lid){
    const {fur,stripe,cream}=coat;
    const color=hit>.74 ? cream : fur;
    const blink=lid??(cos(t*2.7)>.992&&t>.13?1:0);
    const close=g.closeup;
    g.ball(0,0,0,.59,.458,.489,color,close?25:16,close?14:10);
    g.ball(0,-.184,.039,.582,.272,.468,cream,close?22:14,close?10:6);
    if(close&&coat===dawn){
      // A single swept lock, separated from the brow and ears.
      g.tri([-.132,.435,.01],[.085,.422,.14],[-.096,.535,-.023],fur);
      g.tri([.098,.435,-.036],[.162,.392,.168],[-.033,.49,.18],fur);
      g.tri([-.132,.435,.01],[-.096,.535,-.023],[-.022,.456,.09],'#ffd665');
    }
    for(let s=-1;s<=1;s+=2){
      const flick=earLag+attention*.29*poseEase((sin(t*1.47+s*1.71)-.9)*10);
      ear(g,s,color,pink,flick);
      g.push(.255*s,.016,.417,0,.345*s,s*.11);
      if(blink>.96 || hit>.46){
        g.box(0,0,.058,.167,.03,.027,ink);
      } else {
        // Compress lids and highlights together, keeping the eye against the face.
        if(blink>0){g.push();g.m[3]*=1-blink;g.m[4]*=1-blink;g.m[5]*=1-blink}
        g.ball(0,0,-.01,.132,.168,.083,cream,10,6);
        g.ball(-s*.011,.018,.011,.117,.156,.078,ink,10,6);
        g.ball(-s*.009,-.052,.043,.088,.073,.051,coat.iris,8,5);
        g.ball(-s*.010,.024,.058,.088,.111,.052,'#271427',9,5);
        g.ball(-.037,.087,.102,.036,.038,.015,white,7,4);
        g.ball(.028,-.036,.102,.017,.017,.012,light,6,3);
        if(blink>0)g.pop();
      }
      g.pop();
      g.push(s*.223,.211,.39,0,s*.34,s*(.14+guard*.29+cast*.16));
      if(close)g.ball(0,0,0,.092,.021,.028,coat.brow,9,4);
      else g.box(0,0,0,.16,.035,.038,coat.brow);
      g.pop();
      if(close){
        g.tri([s*.477,-.007,.23],[s*.612,-.068,.161],[s*.464,-.092,.252],color);
        g.tri([s*.445,-.11,.273],[s*.632,-.168,.15],[s*.452,-.202,.237],cream);
        g.tri([s*.473,-.18,.252],[s*.581,-.246,.13],[s*.392,-.262,.27],cream);
      }
      g.ball(s*.394,-.135,.334,.090,.039,.045,coat.cheek,7,4);
      for(let k=0;k<2;k++){
        g.push(s*.524,-.102-k*.073,.276,0,s*.58,s*(.115-k*.31));
        g.box(0,0,0,.251,.014,.018,'#693a2a');g.pop();
      }
    }
    for(const line of markings)for(let i=0;i<line.length-2;i++)
      g.tri(line[i],line[i+1],line[i+2],stripe);
    g.ball(0,-.197,.475,.113,.088+cast*.037,.057,ink,10,6);
    g.ball(0,-.231,.505,.069,.038+cast*.026,.024,pink,8,4);
    for(let s=-1;s<=1;s+=2){
      g.ball(.099*s,-.114,.476,.139,.084,.094,cream,10,5);
      g.tube(s*.064,-.189,.536,0,.024,.059,white,5);
    }
    if(close){
      for(const side of [-1,1])for(let j=0;j<3;j++)g.ball(side*(.118+.035*(j%2)),-.118-.027*(j-1),.567,.008,.008,.006,'#93513a',4,2);
    }
    g.ball(0,-.060,.536,.063,.045,.037,'#883539',8,4);
    g.ball(-.012,-.051,.562,.026,.014,.010,pink,6,3);
  }

  // Các mặt bùa quay về +Z. Mặt sau vẫn đọc được ở góc nhìn xiên.
  function star(g,x,y,z,r,color){
    const center=[x,y,z+r*.33];
    for(let i=0;i<4;i++){
      const a=i*PI/2,dx=cos(a)*r,dy=sin(a)*r;
      const tip=[x+dx,y+dy,z];
      g.tri(tip,center,[x+(dx-dy)*.28,y+(dy+dx)*.28,z],color);
      g.tri(tip,center,[x+(dx+dy)*.28,y+(dy-dx)*.28,z],light);
    }
  }
  function moon(g,r,color,glint=light,shine='#ffda71'){
    let last,inside;
    for(let i=0;i<=12;i++){
      const a=(i/12-.5)*4.06, x=r*sin(a),y=-r*cos(a);
      const outside=[x,y,0], inner=[x*.90,y*.71+.23*r,.018];
      if(i){
        g.tri(last,inside,outside,color);
        g.tri(inside,outside,inner,i<=6?glint:shine);
      }
      last=outside;inside=inner;
    }
  }
  function leaf(g,length,width){
    const base=[0,0,0],peak=[0,length,0],ridge=[0,length*.42,width*.56];
    for(let s=-1;s<=1;s+=2){
      const edge=[s*width,length*.37,0];
      g.tri(base,edge,ridge,s<0?'#22ad6d':'#096960');
      g.tri(peak,edge,ridge,s<0?'#81ffc0':'#36c593');
    }
    g.tri([-.016,length*.32,width*.59],[.016,length*.32,width*.59],peak,light);
  }
  // Quạt giấy xếp nếp, cài hoa mai và hai đèn lồng nhỏ đung đưa theo bước chân.
  function paradeFan(g,t,sway){
    g.push(0,.315,.358,-.61);
    for(let j=-4;j<=4;j++){
      g.push(0,0,0,0,0,j*.252);
      const y=.453-.007*Math.abs(j),rib=[0,y,.062];
      for(const s of [-1,1]){
        const edge=[.061*s,y,0];
        g.tri([0,0,0],edge,rib,s>0?'#ee1e37':'#aa1631');
        g.tri(edge,[0,y+.032,.063],rib,light);
        g.tri([0,.09,.024],[0,y,.067],[.012*s,y,.053],gold);
      }
      g.pop();
    }
    for(let j=0;j<5;j++){
      g.push(0,.065,.044,0,0,2*PI*j/5);
      g.ball(0,.078,0,.05,.068,.033,gold,6,3);g.pop();
    }
    jewel(g,0,.065,.088,.073,.146,'#09b4b2');
    g.pop();
    for(const s of [-1,1]){
      link(g,s*.39,.32,.151,s*.638,.294,.139,.023,gold);
      g.push(s*.637,.299,.14,0,0,s*(.132+.115*sin(t*3.6))+.26*sway);
      g.tube(0,-.056,0,.022,.011,.119,gold,5);
      g.tube(0,-.212,0,.082,.083,.235,gold,7);
      g.ball(0,-.212,0,.123,.127,.118,ruby,8,5);
      g.tube(0,-.212,0,.126,.126,.083,'#ffbd39',8);
      g.push(0,-.33,0,0,0,.18*sin(t*4+s)+.27*sway);
      g.tube(0,-.082,0,.04,.016,.17,gold,5);g.pop();
      g.pop();
    }
  }
  function headpiece(g,t,coat,sway){
    if(coat===festival){
      paradeFan(g,t,sway);
    }else if(coat===lunar){
      for(let s=-1;s<=1;s+=2){
        link(g,0,.327,.356,s*.367,.398,.108,.024,gold);
        g.push(s*.536,.20,.211,0,0,s*(.22+.11*sin(t*3.1)));
        g.tube(0,-.077,0,.013,.013,.14,gold,5);
        star(g,0,-.18,0,.087,gold);
        g.pop();
      }
      g.push(0,.491,.273,-.53);
      g.push(0,0,-.012,0,0,0,1.12);moon(g,.186,'#b66325');g.pop();
      moon(g,.186,gold);
      star(g,0,.016,.012,.092,gold);
      jewel(g,0,-.145,.037,.068,.159,'#7c3cdc');
      g.pop();
    }else{
      // Vương miện lá trúc lệch một bên, trâm ngọc dưới tai.
      g.push(-.281,.352,.242,-.41,-.27,.23);
      for(let k=-1;k<=1;k++){
        g.push(0,0,0,.06*sin(3*t+k),.15*k,k*.84);
        leaf(g,k===0?.48:.35,k===0?.114:.082);g.pop();
      }
      jewel(g,0,0,.028,.111,.227,gold);
      jewel(g,0,0,.079,.068,.154,jade.gem);
      g.pop();
      for(let s=-1;s<=1;s+=2){
        g.push(s*.517,.302,.158,0,0,s*.29);
        g.tube(0,0,0,.113,.093,.041,gold,7);g.pop();
      }
    }
  }
  function mantle(g,t,coat,run,lag){
    const jadeCloak=coat===jade;
    // Tấm áo xòe thành các nếp, nâng lên và lật ra sau khi chạy.
    let top,bottom;
    for(let j=-4;j<=4;j++){
      const bend=sin(t*4+.86*j),fold=j%2===0;
      const a=[j*.077,.397,-.34+.009*j*j];
      const b=[j*.133-.24*lag,-.181+.035*bend+.21*run+(fold?0:.085)+lag*.023*j,
        -.48+.009*j*j-.37*run+(fold?0:.11)];
      if(j>-4){
        const col=fold?coat.teal:coat.red;
        g.tri(top,a,b,col);g.tri(top,b,bottom,col);
        g.tri(bottom,b,[b[0],b[1]+.048,b[2]-.018],gold);
      }
      if(fold)jewel(g,b[0],b[1]+.028,b[2],.036,.089,coat.gem);
      top=a;bottom=b;
    }
    if(jadeCloak){
      for(let i=-3;i<=3;i++){
        g.ball(i*.083,.258+.012*i*i,.381-.009*i*i,.051,.055,.05,i%2===0?gold:jade.gem,6,3);
      }
    }else star(g,-.08*lag,.17,-.455-.133*run,.172,gold);
  }

  function relic(g,type,t,variant){
    const palette=gearTone[variant];
    const accent=palette?.[0]||(type==='hammer'?'#ff8e20':type==='staff'?'#d080ff':aqua);
    g.tube(0,.018,0,.049,.047,.48,teal,8);
    g.tube(0,-.203,0,.066,.054,.09,gold);
    jewel(g,0,-.265,0,.057,.112,accent);
    const family=globalThis.TamGioi?.armory[variant]?.family;
    if(family==='spear'){
      g.tube(0,.336,0,.038,.04,1.82,teal,6);
      g.tube(0,1.38,0,.15,0,.49,aqua,5);
      g.tube(0,1.1,0,.13,.098,.12,gold);
      g.tri([0,1.08,0],[.28,.8,0],[.08,.85,0],red);return;
    }
    if(family==='bow'){
      for(const s of [-1,1]){
        link(g,0,0,0,.22,.44*s,0,.061,gold);
        link(g,.22,.44*s,0,.12,.71*s,0,.043,teal);
      }
      link(g,.12,.71,0,.12,-.71,0,.012,white);
      link(g,-.42,0,0,.64,0,0,.027,aqua);return;
    }
    if(family==='fan'){
      for(let i=-4;i<=4;i++){
        g.push(0,0,0,0,0,.255*i);
        g.tri([0,0,0],[-.17,.91,0],[.17,.91,0],i%2?red:gold);
        g.tube(0,.46,0,.022,.021,.93,cream,5);g.pop();
      }return;
    }
    if(type==='hammer'){
      g.tube(0,.44,0,.059,.078,.59,'#6e2731');
      g.tube(0,.396,0,.102,.102,.081,gold);
      g.push(0,.734,0,0,0,PI/2);
      g.tube(0,0,0,.261,.261,.706,palette?.[1]||'#4e2b40');
      for(let s=-1;s<=1;s+=2){
        g.tube(0,s*.294,0,.318,.318,.095,gold);
        g.tube(0,s*.367,0,.273,.273,.056,accent);
        g.tube(0,s*.423,0,.29,.29,.06,'#6e3440');
        g.tube(0,s*.461,0,.218,.218,.024,light);
        jewel(g,0,0,s*.247,.199,.396,gold);
        jewel(g,0,0,s*.302,.142,.299,'#ff660f');
        jewel(g,0,0,s*.359,.085,.166,'#fff77d');
        g.tube(0,s*.176,0,.271,.271,.025,accent);
      }
      g.pop();
      return;
    }
    if(type==='staff'){
      g.tube(0,.168,0,.052,.042,1.14,lunar.teal,7);
      g.tube(0,-.402,0,.077,.061,.091,gold,7);
      g.tube(0,.669,0,.067,.123,.243,gold,7);
      jewel(g,0,.517,0,.081,.154,accent);
      g.push(0,1.016,0);
      for(let s=-1;s<=1;s+=2){
        link(g,0,-.334,0,s*.251,-.12,0,.054,gold);
        g.push(.234*s,.042,0,0,0,.175*s);
        g.tube(0,0,0,.079,.005,.416,gold,5);
        jewel(g,.046*s,-.103,0,.061,.143,'#a66cff');g.pop();
      }
      g.push(0,.027*sin(t*4),0,0,.8*t);
      g.ball(0,0,0,.174,.178,.174,palette?.[1]||'#8a43f8',9,5);
      g.tube(0,0,0,.181,.181,.039,accent,9);
      for(let j=0;j<4;j++){
        g.push(0,0,0,0,j*PI*.5);
        star(g,0,0,.178,.099,white);g.pop();
      }
      g.pop();
      star(g,0,.274+.021*sin(4*t),0,.102,gold);g.pop();return;
    }
    g.box(0,.226,0,.55,.079,.128,gold);
    for(let s=-1;s<=1;s+=2){
      g.push(s*.224,.293,0,0,0,-.56*s);
      g.tube(0,0,0,.081,.025,.219,light,5);g.pop();
      jewel(g,0,.229,.071*s,.107,.299,sea);
      jewel(g,0,.229,.122*s,.067,.162,accent);
      const a=[0,.25,s*.074],b=[.027,1.10,s*.058],tip=[.159,1.331,0];
      for(let j=-1;j<=1;j+=2){
        const c=[.107*j,.31,0],d=[.153*j+.024,1.019,0];
        const col=j*s>0?(palette?.[1]||'#06b3cf'):(palette?.[0]||'#8afff5');
        g.tri(a,c,d,col);g.tri(a,b,d,col);g.tri(b,d,tip,col);
      }
      g.tri([-.039,.36,s*.067],[.039,.36,s*.067],[.025,1.07,s*.068],white);
      g.push(.015,.838,.079*s,0,s<0?PI:0,.42);
      moon(g,.089,'#0e607f',aqua,'#016c8a');g.pop();
      g.push(.018,.897,.084*s,0,s<0?PI:0);
      star(g,0,0,0,.049,white);g.pop();
    }
  }

  // Nhấc gối khi chân vung ra trước. Tính chiều cao hông từ hai đốt để gót chân trụ sát đất.
  function boots(g,s,phase,run,armor,trim,dash=0,bank=0){
    const stride=sin(phase)*s*run, rise=max(0,cos(phase)*s)*run;
    const hip=-.62*stride-.63*rise-dash*.79*s, knee=1.11*rise+.32*dash;
    const y=.216*cos(hip)+.176*cos(hip+knee)+.107+.108*rise+.054*dash;
    g.push(s*.189,y,0,hip,0,s*(.114+.192*dash)-bank*.139);
    g.tube(0,-.117,0,.101,.124,.249,armor,7);
    g.push(0,-.216,0,knee);
    g.tube(0,-.121,0,.101,.125,.217,armor,7);
    if(!g.simple)g.tube(0,-.041,0,.127,.123,.059,trim,7);
    g.push(0,-.176,0,-hip-knee+.42*rise+.337*dash);
    g.ball(0,0,.049,.132,.111,.187,armor,7,4);
    g.box(0,-.063,.056,.204,.046,.254,trim);
    g.pop();g.pop();g.pop();
  }
  // Solve a two-segment leg from a grounded ankle without adding geometry.
  function plantedBoot(g,s,m,armor,trim,lower,shift){
    // Rock the shoe around its contact patch. Account for the ellipsoid, sole
    // and toe rim so the ankle can roll without driving the toe into the floor.
    const pitch=(s<0?m.leftRock:m.rightRock)+m.dash*.31;
    const yaw=s*.085+(s<0?m.ltoe:m.rtoe),c=cos(pitch),h=sin(pitch);
    const lift=max(Math.hypot(.108*c,.205*h)+.074*h,.0635*c+.19*h+.095*Math.abs(h),.0895*c+.057*h+.142*Math.abs(h));
    const roll=.057*(1-c)+.0895*h;
    const ax=(s<0?m.lx:m.rx)+sin(yaw)*roll,az=(s<0?m.lz:m.rz)+cos(yaw)*roll;
    const ay=lift+(s<0?m.ly:m.ry);
    const hx=s*.181+shift,hy=.479+m.extension-lower+.012*s*m.pelvis;
    const hz=.021*s*m.pelvis;
    const dx=ax-hx,dy=ay-hy,dz=az-hz,raw=Math.hypot(dx,dy,dz),r=max(.0001,raw);
    const u=.252+.45*m.extension,v=.243+.45*m.extension,d=min(u+v-.002,max(.07,r));
    const X=dx/r,Y=dy/r,Z=dz/r,along=(u*u+d*d-v*v)/(2*d),bend=Math.sqrt(max(0,u*u-along*along));
    const perp=Math.sqrt(max(.01,1-Z*Z));
    const kx=hx+X*along-X*Z*bend/perp+s*.045*bend,ky=hy+Y*along-Y*Z*bend/perp,kz=hz+Z*along+perp*bend;
    link(g,hx,hy,hz,kx,ky,kz,.114,armor);
    // Keep the contact fixed even at full extension, with the knee taking the slack.
    link(g,kx,ky,kz,ax,ay,az,.105,armor);
    g.push(ax,ay,az,pitch,yaw,0);
    g.tube(0,.094,-.027,.125,.127,.055,trim,7);
    g.ball(0,0,.074,.132,.108,.205,armor,7,4);
    g.tube(0,-.016,.19,.101,.095,.079,trim,6);
    g.box(0,-.067,.057,.207,.045,.284,trim);
    g.pop();
  }
  function poseEase(t){
    t=max(0,min(1,t));return t*t*(3-2*t);
  }
  function hero(g,p,t,run=0,lounge=null){
    const coat=p.skin==='festival'?festival:p.skin==='jade'?jade:p.skin==='lunar'?lunar:dawn;
    const {fur,stripe,cream,teal,red,ruby}=coat;
    const crown=p.armor==='crown',chain=p.armor==='chain';
    const armorTone=gearTone[p.gearIds?.armor];
    const sea=armorTone?.[1]||(crown?'#17b886':chain?'#df4840':coat.sea);
    const m=lounge||p.motion,quiet=!!m?.reduced,bank=quiet?0:m?.bank||0,lag=quiet?0:m?.lag||0;
    const phase=m?.phase??t*13.4,hit=m?.hurt??(p.hit||0)/.18,guard=m?.guard??+!!p.guarding,dash=m?.dash??+!!p.dashing;
    const combo=p.combo||1,cast=m?.cast??sin((p.cast||0)*PI),prep=m?.prep||0,brake=m?.brake||0;
    const strike=m?.swing??(p.swing?1-p.swing:0),staff=p.weapon==='staff',heavy=p.weapon==='hammer';
    // A sharp extension, a weighted follow-through, then a smooth return.
    const contact=heavy?.17:staff?.09:.115,sign=combo===2?-1:1;
    const extension=strike<=contact?poseEase(strike/contact):1-poseEase((strike-contact)/(1-contact));
    const carry=heavy?.62:staff?.31:.46;
    const rebound=poseEase((strike-contact)/(heavy?.24:.18))*(1-poseEase((strike-carry)/(1-carry)));
    const slash=extension*(quiet?.71:1);
    const sweep=(staff?.09:heavy?.32:.83)*(slash-rebound*(heavy?.29:.68))*sign;
    const finisher=!quiet&&combo===3&&!staff?sign*.57*rebound:0;
    // Render recoil curls quickly then settles; leave invulnerability/damage untouched.
    const recoil=(.73*hit*hit+.34*(m?.release||0))*(quiet?.32:1),settle=2.8*hit*(1-hit)*(1-hit)*(quiet?.14:1);
    run=(m?.run??run)*(1-dash*.83);
    const stride=m?m.stride:run*sin(phase),arms=m?m.arms:stride;
    const travel=m?m.follow:run,cloth=quiet?0:m?.cloth||0;
    const air=lounge?lounge.breath:(quiet?.004:.012)*sin(t*2.37)*(1-run),load=m?m.load:prep;
    const gather=m?.drawArm||0,reachArm=m?.reachArm||0,fan=m?.fan||0;
    const pelvis=m?.pelvis||0,chest=m?.chest||0,elbow=m?.elbow||0,wrist=m?.wrist||0;
    const thrust=m?.snapCast||0,returning=m?.returnCast||0,lagArm=m?.releaseLag||0;
    const restReach=lounge?.restReach||0,nod=m?.nod||0;
    const drive=m?.drive||0,counter=m?.counter||0,hipRoll=m?.hipRoll||0;
    const aim=m?.aim||0,twist=m?.twist||0,drag=m?.drag||0;
    const contactDrop=(m?.spring||0)*.048,weight=(m?.weight||0)*(quiet?.017:.076);
    const shift=weight-.035*bank+(lounge?.shift||0);
    // The torso leads a turn while a cut travels through the shoulder and
    // elbow. Keep the weapon's arc distinct from the player's travel heading.
    const steer=m?.steer||0,heading=m?.heading||0;
    const lead=(m?.lead||0)*(1-.76*steer)+.66*steer*heading;
    // A turning strike travels through the waist, shoulders, wrist and neck.
    // The boots stay in their planted frame even when the hit is behind us.
    const back=m?.strikeTurn||0,overShoulder=Math.abs(back)/2.69;
    const cut=(.56*sweep+finisher-.31*load*sign)*(1-.78*overShoulder);
    const turn=lead+(.096*chest+.075*counter-.14*lag)*(1-.47*steer)
      +cut*(1-.38*steer)+cast*.29+aim+twist+(lounge?.pivot||0);
    const tilt=.19*run+.141*drive+.67*dash-.35*recoil+.15*settle+.19*guard-(heavy?.26:.13)*load+(heavy?.23:.115)*slash-.13*brake+.29*reachArm-.088*gather+(lounge?.lean||0);
    const lower=(m?.cushion||0)+max(m?.hipDrop||0,.036*guard+.067*dash+.046*load+.034*brake+.022*recoil+contactDrop);
    const bob=air-lower-.024*rebound+(quiet?0:(m?.stepLift||0)*.21);
    const accent=gearTone[p.gearIds?.skill]?.[0]||(coat!==dawn?coat.gem:p.skill==='fire'?'#ff7029':p.skill==='ice'?'#85cbff':aqua);
    g.push(0,0,0);
    for(let s=-1;s<=1;s+=2){
      if(m)plantedBoot(g,s,m,teal,gold,lower,shift);
      else boots(g,s,phase,run,teal,gold,dash,bank);
    }
    const idle=lounge?-.67*shift:quiet?0:.032*sin(t*2)*(1-run);
    const attention=quiet?0:max(0,1-run*2.3-(dash+hit+guard+prep+slash+cast)*1.2);
    const look=lounge?lounge.look:attention*.145*poseEase((sin(t*.76)-.55)*2.24);
    g.push(shift,.49+bob+(m?.extension||0),.097*slash-.105*recoil+.041*settle+.024*drive,tilt-.058*thrust,turn-.17*pelvis-.28*twist+.22*back,idle+recoil*.135-.134*bank-weight*.51-.021*hipRoll);
    // Đuôi uốn theo từng đốt, hạ thấp khi lướt.
    g.push(-.109,.024,-.182,-1.88+(quiet?0:.14*sin(t*3))-.42*dash,1.19+(quiet?0:.17*sin(t*2.6))-.72*travel-.44*cloth-.72*aim-.20*back-.31*twist+.35*drag+.22*(m?.tip||0)+(lounge?.tail||0),.40);
    for(let n=0;n<7;n++){
      g.push(0,n ? .156 : 0,0,.286-dash*.19-.066*run,.043+.017*cloth*n+.035*hipRoll-.028*(m?.tip||0),
        (quiet?0:.055*cos(t*2.46-.41*n))+.039*run*sin(phase-.55*n)+.026*elbow);
      g.tube(0,.08,0,.077,.084,.185,n===6?cream:n%2?stripe:fur,7);
    }
    g.ball(0,.157,0,.082,.087,.082,cream,7,4);
    for(let n=0;n<8;n++)g.pop();
    // The belt follows the hips. Shoulder armour, scarf and arms follow the chest.
    g.push(0,.096,0,.079*thrust-.049*returning,.17*pelvis+.28*twist+.063*chest+.39*back,.052*hipRoll);
    g.push(0,-.096,0);
    g.tube(0,.212,0,.288,.328,.469,teal,10);
    for(let i=0;i<3;i++){
      const r=.342-i*.012;
      g.tube(0,-.012+i*.134,0,r,r-.035,.138,sea,10);
      g.tube(0,-.075+i*.134,0,r+.003,r,.025,i===0?gold:teal,10);
    }
    g.pop();g.pop();
    g.tube(0,.084,0,.343,.331,.074,'#53233a',10);
    g.box(0,.085,.31,.141,.111,.089,gold);
    if(g.closeup){
      g.box(0,.085,.356,.115,.082,.009,'#8c4530');
      g.ball(0,.071,.366,.031,.021,.009,light,7,3);
      for(let j=-1;j<=1;j++)g.ball(j*.028,.10+(j===0?.011:0),.366,.009,.012,.007,light,5,3);
      for(let side=-1;side<=1;side+=2){
        g.push(.198*side,.244,.252,0,side*.61,side*.32);
        g.box(0,.005,0,.036,.261,.027,coat===dawn?'#41d2c8':light);g.pop();
      }
    }
    g.push(0,.096,0,.079*thrust-.049*returning,.17*pelvis+.28*twist+.063*chest+.39*back,.052*hipRoll);
    g.push(0,-.096,0);
    jewel(g,0,.285,.312,.116,.261,gold);
    jewel(g,0,.285,.355,.082,.192,armorTone?.[0]||(crown?'#8dffd2':chain?'#ff672a':accent));
    if(crown||chain){
      for(let s=-1;s<=1;s+=2){
        g.push(.168*s,.219,.254,0,s*.56,s*.44);
        g.box(0,0,0,.059,.28,.034,crown?gold:'#ffb480');g.pop();
      }
    }
    for(let s=-1;s<=1;s+=2){
      g.push(s*.32,.372+.023*s*chest+.053*restReach,.031*s*chest,(.38*arms*(1-.65*cast)-.46*reachArm+.19*gather)*s,-.19*s,-s*.362);
      g.tube(0,-.087,0,.111,.127,.286,teal,7);
      g.tube(0,0,0,.174,.12,.145,sea,7);
      g.tube(0,-.077,0,.176,.172,.045,gold,7);
      if(crown||chain){
        g.tube(0,.066,0,.21,.143,.085,crown?gold:sea,7);
        jewel(g,s*.108,.06,.139,.072,.173,crown?'#98ffcf':'#ffd868');
        if(crown){
          g.push(s*.183,.128,0,0,0,-.54*s);
          g.tube(0,0,0,.089,0,.271,gold,5);g.pop();
        }
      }
      g.pop();
    }
    if(coat!==dawn)mantle(g,quiet?0:t,coat,travel,cloth);
    const slam=combo===3?slash:0,windup=load*(heavy?1:staff?.59:.78)*(quiet?.54:1);
    // Hai tay khép lại khi đỡ và dang rộng khi tung đòn.
    for(let s=-1;s<=1;s+=2){
      const main=s>0;
      const x=(main?.067:-.25)*restReach+(main ? .51-.27*guard+.15*sweep-.071*slash+.085*cast+.08*windup+fan : -.451+.27*guard-.11*slash+(staff?.18*cast:0)-fan*.82);
      const y=(main?.22:.79)*restReach+s*.045*elbow*(1-.8*cast)+(main ? .153+.073*run+air*.71+(staff?.21:heavy?.04:.142)*slash+.17*guard+.17*cast+(m?.raise||0)+(heavy?.375:.145)*windup-(heavy?.13:.04)*rebound : .131+.131*run+.173*guard+.242*cast+.10*windup+.31*fan+air*.52+.062*gather);
      const z=.28+.13*restReach-(.128*arms+.058*elbow)*s*(1-.83*cast)+(main?reachArm-.13*gather:.17*gather-.31*reachArm)+(main ? (staff?.35:heavy?.295:.315)*slash-.155*windup+(staff?-.12:.11)*rebound : .15*cast-.141*slash)+.162*guard-.254*dash;
      // Shoulder and wrist stay clear of the torso. The elbow folds out
      // and back on recovery, then straightens as the weapon extends.
      const reach=poseEase((z-.22)/.46),fold=1-reach;
      const ex=(x+s*.357)*.5+s*(.044+.085*fold+.071*gather+.052*restReach+.044*returning);
      const ey=(y+.317)*.5-.155*fold+.039*elbow*s-.037*returning+.036*thrust;
      const ez=z*.47-.115*fold+.044*chest*s-.065*gather;
      link(g,s*.357,.317,0,ex,ey,ez,.108,teal);
      link(g,ex,ey,ez,x,y,z,.103,sea);
      g.push(x,y,z,0,main?(1.08-.24*steer)*(1-.7*overShoulder)*sweep+.24*back:0);
      g.ball(0,0,0,.118,.129,.113,cream,8,4);
      g.tube(0,-.03,-.045,.126,.112,.135,teal,8);
      if(!main&&p.style?.family==='twin'){
        g.push(0,0,0,.58+slash*.85,0,.88, .68);relic(g,'blade',t,p.gearIds?.weapon);g.pop();
      }
      if(main){
        const grip=p.style?.family==='spear'?-.35:p.style?.family==='fan'?-.44:p.style?.family==='bow'?-.24:p.weapon==='hammer'?-.99:-.84;
        g.push(0,.029,.017,.25+.51*guard+(m?.pitch||0)+(staff?.53:heavy?1.47:1.14)*slash+(staff?0:.22)*slam-.19*cast+.14*run+.108*wrist-.082*drive+.16*(lagArm-thrust)-.28*restReach-(heavy?.94:.52)*windup-.78*dash+(heavy?.51:.19)*rebound,
          .181-.148*lag+.51*fan-.31*twist+(.24*rebound-.32*windup)*sign,grip+.112*wrist+.62*guard+.23*cast+.34*gather+.25*drag-.47*dash+.09*windup);
        relic(g,p.weapon,t,p.gearIds?.weapon);
        g.pop();
      }
      g.pop();
    }
    g.tube(0,.451,0,.344,.377,.153,red,10);
    g.tube(0,.492,0,.38,.351,.072,ruby,10);
    g.ball(-.289,.44,-.177,.142,.116,.133,ruby,7,4);
    for(let s=0;s<2;s++){
      g.push(-.281,.46,-.194,-1.371+.267*s+.25*travel,1.391-.348*s-.62*travel-.39*cloth,0);
      for(let j=0;j<5;j++){
        g.push(0,j ? .19 : 0,0,(quiet?0:.065*sin(4*t-.7*j+s))+.05*run*sin(phase-.8*j),
          j?.052-.039*cloth:0,(quiet?0:.062*cos(4*t-.6*j+s)));
        g.box(0,.096,0,.049,.207,.178-.011*j,s?red:ruby);
        if(coat===lunar && j===4)star(g,0,.171,.077,.069,gold);
        if(j===3)g.box(0,.14,0,.054,.032,.149,gold);
      }
      for(let n=0;n<6;n++)g.pop();
    }
    // Counter-rotate the neck against the chest, so a long combo cannot
    // pin the face to the previous target. The moving head leads the hips.
    const gaze=m?.lookAt||0;
    const restYaw=look-turn*.37+.215*bank+.54*gaze-.42*twist-.132*chest;
    const movingYaw=max(-.74,min(.74,heading-.84*turn+.08*bank+.35*gaze-.06*chest));
    const neck=max(-1.17,min(1.17,restYaw+(movingYaw-restYaw)*steer+.39*back));
    g.push(0,.911,.033,-.128-.57*tilt+(quiet?0:.017*sin(t*2.5))+.94*nod+(lounge?.glanceDown||0)-.064*thrust+.039*returning,(quiet?0:.034*cos(t*1.56))+neck,(quiet?0:-.028*sin(t*1.38))-look*.39+.096*lag+.044*hipRoll);
    face(g,t,hit,cast,guard,coat,attention,(m?.ear||0)+(quiet?0:1.28*nod+.077*lagArm)+(lounge?.restEar||0),lounge?.blink);
    if(coat!==dawn)headpiece(g,quiet?0:t,coat,lag);
    g.pop();g.pop();g.pop();g.pop();g.pop();
  }

  const shoguns=[
    ['#871538','#ea2140','#421c4e','#ffb438','#ffe5ad'],
    ['#982012','#fa5020','#361f37','#ffd834','#fff7be'],
    ['#105899','#248bdd','#271b62','#89f5ff','#dfffff']
  ];
  const oni=['#67204d','#c74073','#342040','#ffc353','#fbffdb'];
  const ranger=['#125957','#10ad83','#18334b','#85f79a','#fffead'];
  const ogre=['#962c20','#ed4138','#412432','#ff9e23','#fff281'];

  function horns(g,s,base,tip,rise,bend){
    g.push(.29*s,.19,0,0,0,-s*bend);
    g.tube(0,.099,0,.107,.078,.202,base,6);
    g.push(0,.197,0,.28,0,s*.81);
    g.tube(0,.5*rise,0,.082,.004,rise,tip,6);
    g.pop();g.pop();
  }
  function mask(g,boss,brute,archer,map,body,high,plate,trim,eye,wind){
    g.ball(0,.02,0,.414,.36,.376,plate,9,6);
    g.ball(0,-.104,.137,.355,.266,.26,body,8,4);
    if(archer){
      g.push(0,.26,-.09,-.49);
      g.tube(0,.128,0,.329,.008,.426,body,6);
      g.pop();
      g.tube(0,.188,0,.462,.323,.202,high,8);
    } else {
      g.tube(0,.205,-.026,.464,.253,.251,plate,8);
      g.tube(0,.131,-.026,.476,.464,.061,trim,8);
      g.tube(0,-.016,-.133,.464,.389,.274,plate,8);
      if(!g.simple)jewel(g,0,.17,.4,.092,.209,trim);
    }
    g.box(0,-.019,.33,.56,.176,.089,black);
    for(let s=-1;s<=1;s+=2){
      g.push(.154*s,-.006,.383,0,.30*s,.275*s);
      g.box(0,0,0,.187,.054+wind*.034,.045,eye);
      g.box(0,.061,.012,.251,.054,.062,high);
      g.pop();
      if(!archer)horns(g,s,trim,eye,boss ? .297 : .185,boss ? .98 : 1.134);
      if(brute || boss){
        g.push(.221*s,-.173,.303,.42,0,-s*.38);
        g.tube(0,0,0,.076,.005,.222,cream,6);
        g.pop();
      }
      if(boss){
        g.push(.362*s,.07,-.052,0,0,-1.44*s);
        for(let k=0;k<3;k++){
          g.push(0,.091*k,-.042*k,0,0,(k-1)*.43*s);
          g.tube(0,.154,0,.084,.008,.325,k===1?trim:high,5);
          g.pop();
        }
        g.pop();
      }
    }
    g.box(0,-.165,.366,.305,.068,.075,black);
    for(let i=-1;i<=1;i++)g.tube(.079*i,-.172,.413,.001,.045,.079,cream,4);
    if(boss){
      if(map===0){
        // Vầng nhật thực sau mũ của tướng Đào.
        for(let i=0;i<9;i++){
          g.push(0,-.043,-.34,0,0,(i-4)*.376+.145*wind);
          g.box(0,.603,0,.229,.056,.054,gold);
          if(i%2)jewel(g,0,.701,0,.062,.166,high);
          g.pop();
        }
      }else if(map===1){
        for(let k=-1;k<=1;k++){
          g.push(.12*k,.264,-.1,-.37,0,-.33*k);
          g.tube(0,.24,0,.183,0,.594-.201*Math.abs(k),k?high:trim,5);
          g.pop();
        }
      }else{
        for(let k=-2;k<=2;k++){
          g.push(.116*k,.316,-.03,-.22,0,-.272*k);
          jewel(g,0,.112,0,.086,.773-.133*Math.abs(k),k%2?eye:trim);
          g.pop();
        }
      }
    }
  }

  function blob(g,e,t,run){
    const m=e.motion,wind=e.wind||0,hit=m?.hurt??(e.hit||0)/.18;
    const hop=Math.abs(sin(m?.phase??t*7))*run*(m?.reduced?.58:1),bank=m?.reduced?0:m?.bank||0;
    const lunge=sin(PI*(m?.swing??(e.swing||0)));
    const pulse=(m?.reduced?0:.04*sin(t*5))+.105*hop-.089*hit-.09*wind-.056*lunge-.035*(m?.brake||0);
    const main=e.slow?'#55b4ff':hit>.6?'#fff2f4':e.elite?'#ee5273':'#994ce4';
    g.push(0,.219+.22*hop+pulse,.177*lunge-.085*hit,.1*run+.168*lunge-.217*hit,0,
      (m?.reduced?0:.075*cos(t*5))-.20*bank,e.elite?1.21:1);
    g.ball(0,.15,0,.567-pulse,.479+pulse,.499-pulse,main,10,6);
    for(let s=-1;s<=1;s+=2){
      g.ball(.319*s,-.077,.071,.28,.16,.415,main,7,4);
      g.push(.176*s,.203,.441-pulse,0,.287*s,.32*s);
      g.ball(0,0,0,.069,.115,.051,ink,6,4);
      g.ball(-.018,.041,.042,.025,.032,.016,white,5,3);
      g.pop();
      g.push(0,.57+pulse,0,0,0,.94*s);
      g.ball(0,.135,0,.068,.182,.088,s>0?'#87ed44':'#46bd40',6,3);g.pop();
    }
    g.ball(0,.064,.486-pulse,.095,.068+wind*.045,.041,ink,8,4);
    g.tube(.041,.065,.54-pulse,0,.038,.079,cream,5);
    g.ball(-.197,.49,.218,.104,.051,.078,'#f5aeff',6,3);
    g.pop();
  }

  // Mỗi mảnh giấy có một sống nổi, hai mặt bắt sáng khác nhau.
  function fold(g,len,w,col,shine){
    const root=[0,0,0],tip=[0,len,-.18*w],peak=[0,len*.52,w*.82];
    for(const s of [-1,1]){
      const edge=[s*w,len*.41,0];
      g.tri(root,edge,peak,col);
      g.tri(peak,edge,tip,s<0?col:shine);
      g.tri(edge,[s*w*.89,len*.39,.11*w],tip,gold);
    }
  }
  // Kỳ lân múa trên bốn chân. Hai chân trước nhấc lên khi lấy đà, đầu cúi khi đáp.
  function paperLion(g,e,t,run){
    const m=e.motion,phase=m?.phase??t*7.6,quiet=m?.reduced;
    const stride=sin(phase)*run,step=Math.abs(stride),bank=m?.bank||0,lag=m?.lag||0;
    const hit=m?.hurt??(e.hit||0)/.18,wind=e.wind||0;
    const swing=m?.swing??(e.swing?1-e.swing:0),snap=sin(PI*Math.pow(swing,.59));
    const spring=quiet?0:.071*cos(2*phase)*run+.047*sin(3.34*t);
    const lift=wind*.47-snap*.23,bodyY=1.03+spring+.073*step+.39*lift;
    const coat=e.slow?'#427cd9':'#d71639',flare=e.slow?'#9ae4ff':'#ff5631';
    const pine='#10616a',jade='#4bffdc',dark='#3c1536',paper='#fff3ce';
    if(e.variant==='lantern'){
      for(const s of [-1,1]){
        const x=s*(1+.12*wind),lift=bodyY+.98+.13*stride*s+.28*wind;
        link(g,0,bodyY+.45,0,x,lift,-.32,.054,'#663641');
        g.tube(x,lift-.21,-.33,.025,.025,.43,gold,5);
        g.ball(x,lift-.55,-.33,.24,.32,.24,e.hp<e.maxHp/2?'#90fff3':'#ffb34d',8,5);
        for(let i of [-1,1])g.tube(x,lift-.55+i*.25,-.33,.177,.177,.065,'#8d2637',7);
        g.tube(x,lift-1,-.33,.052,.032,.34,red,6);
      }
    }
    for(const s of [-1,1])for(const end of [-1,1]){
      const front=end>0,walk=s*end*stride;
      const knee=max(0,s*end*cos(phase))*run;
      g.push(.537*s,bodyY+(front?lift:0),.661*end,-.46*walk-(front?wind*.88:0),0,s*.05);
      g.tube(0,-.249,0,.19,.30,.57,coat,6);
      g.push(0,-.487,0,.51*knee+(front?.41*wind:0));
      g.tube(0,-.164,0,.203,.244,.378,pine,7);
      g.tube(0,-.198,0,.254,.254,.098,gold,7);
      g.tube(0,-.384,.056,.274,.21,.241,dark,7);
      g.tube(0,-.464,.056,.274,.275,.083,gold,7);
      g.pop();g.pop();
    }
    g.push(0,bodyY+.188,0,-lift*.53-.14*hit,.13*stride,-bank*.11);
    g.ball(0,0,-.101,.862,.683,1.178,coat,10,6);
    // Tấm lưng xếp vảy và chùm giấy đuôi cong.
    for(let j=-1;j<=1;j++){
      for(const s of [-1,1]){
        g.push(s*.204,.586,.47*j-.129,-.32,s*.19,-s*1.88);
        fold(g,1.14,.367,j===0?pine:flare,j===0?jade:gold);g.pop();
      }
    }
    g.push(0,.048,-.954,-.77-.123*sin(t*4),-.29*lag+.32*sin(phase*.5));
    g.tube(0,.31,0,.14,.21,.67,gold,6);
    g.push(0,.602,0,.58+spring*1.9);
    for(let i=-2;i<=2;i++){
      g.push(0,0,0,-.155*Math.abs(i),0,i*.392);
      fold(g,i===0?1.12:.864,.223,i%2?flare:gold,i%2?coat:paper);g.pop();
    }
    g.pop();g.pop();
    g.push(0,.792+.184*wind-.161*snap,.542+.206*snap-.076*hit,
      -.34-.24*wind+.46*snap+.069*step,-.211*stride,-.072*sin(t*3)-.16*hit);
    // Bờm giấy đỏ, trắng, vàng viền quanh mặt nạ.
    for(let i=0;i<18;i++){
      g.push(0,0,-.216,-.221+.08*stride,0,i*PI/9);
      fold(g,(i%2?1.302:1.508)+wind*.134,.39,i%2?paper:coat,i%2?gold:flare);
      g.pop();
    }
    g.ball(0,0,0,1.103,.911,.826,coat,12,7);
    g.ball(0,.083,.433,.913,.721,.457,flare,10,6);
    g.push(0,.62,.325,.144-.142*wind);
    g.tube(0,.13,0,.27,.218,.265,pine,8);
    g.tube(0,.36,0,.212,.152,.286,gold,8);
    g.tube(0,.523,0,.171,.161,.09,paper,8);
    g.tube(0,.867,0,.159,0,.647,wind>.64?jade:light,8);
    g.pop();
    jewel(g,0,.525,.813,.223,.546,gold);
    jewel(g,0,.528,.922,.142,.339,wind>.64?white:jade);
    for(const s of [-1,1]){
      g.push(.793*s,.479,0,-.26,s*.186,-s*.948-.075*stride);
      fold(g,.972,.371,pine,jade);g.pop();
      g.push(.537*s,.163,.668,0,.331*s);
      for(const [z,r,col] of [[0,.438,dark],[.046,.4,gold],[.108,.35,paper],[.19,.271,pine],[.22,.216,dark]]){
        g.ball(0,0,z,r,r,.129,col,9,5);
      }
      g.ball(-.067,.079,.352,.079,.08,.024,white,6,3);
      g.ball(.083,-.068,.344,.044,.045,.025,wind>.3?light:jade,6,3);
      g.push(-s*.26,.305,.157,0,0,-s*(1.176-.296*wind));
      fold(g,.869,.184,paper,gold);g.pop();g.pop();
      g.push(.936*s,-.297,.147,0,0,.16*s+.19*stride);
      g.tube(0,-.197,0,.021,.021,.45,gold,5);
      jewel(g,0,-.439,0,.114,.276,jade);
      g.tube(0,-.743,0,.132,.058,.362,flare,7);
      g.pop();
    }
    // Hàm mở ra khi lấy đà, khép lại sau cú vồ.
    g.push(0,-.469,.449,.059+.41*wind+.28*snap);
    g.ball(0,-.169,.348,.693,.242,.404,coat,9,5);
    g.ball(0,-.052,.378,.607,.176,.372,dark,9,5);
    g.ball(0,-.101,.623,.327,.094,.16,ruby,8,4);
    for(let j=-2;j<=2;j++){
      g.push(.191*j,-.297,.423,.27+.155*sin(t*4+j),0,PI+.185*j);
      fold(g,.738-.143*Math.abs(j),.156,paper,gold);g.pop();
    }
    g.pop();
    for(const s of [-1,1]){
      g.ball(.279*s,-.268,.885,.409,.246,.29,paper,9,5);
      g.tube(s*.363,-.514,.997,0,.114,.28,light,5);
      g.push(.409*s,-.316,1.03,.082,-s*.422,-s*1.41);
      fold(g,.811,.112,gold,light);g.pop();
    }
    g.ball(0,-.168,1.089,.269,.164,.189,pine,9,5);
    g.ball(-.066,-.103,1.217,.086,.043,.041,jade,6,3);
    g.pop();g.pop();
  }
  function foe(g,e,t,run=0,map=0){
    t+=(e.id||0)*.733;
    run=e.motion?.run??run;
    if(e.dummy){
      g.tube(0,.75,0,.12,.105,1.48,'#835339',7);
      g.tube(0,.12,0,.56,.44,.19,'#694338',8);
      g.push(0,1.33,0,Math.PI/2+(e.hit||0),.72);
      for(let i=0;i<5;i++)g.tube(0,i*.034,0,.72-i*.14,.72-i*.14,.08,i%2?'#ffefd0':i===4?'#e34325':'#a73426',16);
      g.pop();return;
    }
    if(map===3&&e.type==='boss'){paperLion(g,e,t,run);return}
    if(e.type==='slime'){blob(g,e,t,run);return}
    const boss=e.type==='boss',brute=e.type==='brute',archer=e.type==='archer';
    const colors=boss?shoguns[map]:brute?ogre:archer?ranger:oni;
    const m=e.motion,bank=m?.reduced?0:m?.bank||0,lag=m?.reduced?0:m?.lag||0;
    const hit=m?.hurt??min(1,(e.hit||0)/.18),wind=e.wind||0;
    const attack=m?.swing??(e.swing?1-e.swing:0);
    const slash=sin(PI*(1-Math.pow(1-attack,boss?2:3.2)));
    const phase=m?.phase??t*(boss?7.5:11),stride=sin(phase)*run;
    const weight=boss||brute?1.34:1,brace=weight*wind*wind,brake=m?.brake||0;
    const body=e.slow?'#168fe8':hit>.64?'#f8e1ff':colors[0];
    const high=hit>.65?white:colors[1],plate=hit>.64?'#a27286':colors[2];
    const trim=e.elite&&!boss?gold:colors[3],eye=wind>.68?'#fffbff':colors[4];
    const size=(boss?1.87:brute?1.147:.919)*(e.elite&&!boss?1.154:1);
    g.push(0,0,0,0,0,0,size);
    for(let s=-1;s<=1;s+=2)boots(g,s,phase,run,plate,trim,0,bank);
    g.push(.061*stride*weight,.489-.053*stride*stride+(m?.reduced?0:.017*sin(t*3))-.092*brace-.032*brake,
           .147*slash-.086*hit-.063*wind,
           .155*run-.241*hit-.226*brace+.35*slash-.10*brake,.17*stride+.32*wind-.457*slash,-.109*hit-.153*bank);
    if(boss)for(const s of [-1,1]){
      if(map===0){
        const x=s*(.51+.23*wind);
        link(g,x,-.12,-.26,x,1.54,-.26,.028,gold);
        g.tri([x,1.53,-.26],[x+s*.5,1.16,-.26],[x,.53,-.26],red);
        jewel(g,x,1.56,-.26,.073,.18,gold);
      }else if(map===1){
        if(e.variant==='kiln'){
          const core=e.stun>0?'#fff5a1':'#ff712d';
          g.push(.62*s,.27+.6*wind,-.03,0,0,-s*(.26+.46*wind));
          g.box(0,.31,0,.55,1.02,.58,'#442a42');
          for(let i=0;i<3;i++)g.box(0,.02+i*.29,.3,.55,.055,.035,core);
          g.tube(0,1,0,.31,.22,.52,'#4b3844',6);
          g.tube(0,1.27,0,.27,.27,.06,gold,6);g.pop();
          jewel(g,0,.41,.48,.21,.49,core);
          continue;
        }
        g.push(.57*s,.4+.33*wind,0,0,0,-s*.67);
        g.ball(0,0,0,.4,.38,.38,'#4f2a34',7,4);
        g.tube(0,.48,0,.275,.04,.64,'#fa6a20',5);
        g.tube(0,.35,0,.32,.31,.088,'#ffce54',6);g.pop();
      }else if(map===2)for(let i=0;i<3;i++){
        g.push(.29*s,.46,-.31,0,0,-s*(.29+i*.4+wind*.31));
        jewel(g,0,.62,0,.17,1.42-i*.12,i%2?'#c2faff':'#55c8ff');g.pop();
      }
    }
    const width=brute||boss ? .405 : .322;
    g.tube(0,.223,0,width-.115,width,.483,body,8);
    g.tube(0,.036,0,width+.049,width-.067,.287,plate,8);
    g.tube(0,.112,0,width+.017,width,.08,trim,8);
    g.box(0,.12,width,.136,.116,.069,body);
    if(!g.simple){
      g.tube(0,.342,0,width-.037,width+.01,.104,plate,8);
      jewel(g,0,.366,width-.015,.104,.225,trim);
    }
    if(boss || e.elite){
      g.push(0,.461,-width,.28+.318*run+.058*sin(t*4)+.297*slash,-.216*lag,-.223*lag);
      for(let s=-1;s<=1;s+=2){
        g.push(s*.211,0,0,.097*stride*s,0,.126*s);
        g.box(0,-.374,0,.415,.771,.056,body);
        g.box(0,-.717,0,.427,.033,.07,trim);
        g.pop();
      }
      g.pop();
    }
    for(let s=-1;s<=1;s+=2){
      const active=s>0||brute||boss;
      const pitch=archer?-.949-.491*wind*s+.312*slash*s:.52*stride*s-(active?(1.884*wind+1.15*slash):.19);
      g.push(width*s,.415,0,pitch,-s*.273,s*(.31+.431*wind));
      g.tube(0,-.176,0,.102,.128,.389,plate,6);
      const r=brute||boss ? .245 : .166;
      g.tube(0,0,0,r,r*.77,.216,body,7);
      if(!g.simple)g.tube(0,-.093,0,r+.011,r,.057,trim,7);
      if(boss||brute){
        g.tube(0,.09,0,r+.016,r*.67,.11,plate,7);
        for(let j=g.simple?0:-1;j<=(g.simple?0:1);j++){
          g.push(.142*j,.128,0,0,0,-j*.47);
          g.tube(0,.098,0,.081,0,.23,trim,5);g.pop();
        }
      }
      g.push(0,-.374,.137,.23+.56*slash,0,0);
      g.ball(0,0,0,r*.913,r*.91,r*.919,plate,6,4);
      if(archer&&s>0){
        g.push(0,0,.131,.89+.54*wind);
        for(let k=-1;k<=1;k++){
          g.push(0,.225*k,0,-.456*k);
          g.box(0,0,0,.061,.526,.074,trim);g.pop();
        }
        g.box(0,0,-.099,.016,.858,.017,eye);
        jewel(g,0,0,.046,.062+.064*wind,.219,eye);g.pop();
      }else if(!archer&&s>0&&!brute){
        g.push(0,0,.082,.525+.679*wind,.26,-.94+.41*slash);
        g.tube(0,.023,0,.048,.048,.456,trim,6);
        g.box(0,.198,0,boss ? .52 : .364,.081,.116,trim);
        g.tube(0,.46,0,boss ? .116 : .079,boss ? .175 : .102,.539,high,4);
        g.tube(0,.86,0,boss ? .175 : .102,.004,.277,trim,4);
        if(boss)jewel(g,0,.478,.109,.086,.401,eye);
        g.pop();
      }else if(brute){
        g.box(0,-.071,.07,.381,.359,.321,plate);
        g.box(0,-.233,.07,.353,.076,.306,high);
      }
      g.pop();g.pop();
    }
    g.push(0,.785,.019,-.106+.127*wind-.115*slash-.153*hit,-.128*stride+.21*bank,.097*lag);
    mask(g,boss,brute,archer,map,body,high,plate,trim,eye,wind);
    g.pop();g.pop();g.pop();
  }

  function pet(g,type,t,run=0,variant){
    const palette=gearTone[variant],owl=type==='owl',main=palette?.[1]||(owl?'#645cdd':fur);
    const fly=sin(11*t),pace=sin(15*t)*run;
    g.push(0,owl ? .956+.113*sin(t*4) : .271+.086*Math.abs(pace),0,.149*run,0,.054*sin(t*4));
    if(variant==='bat'||variant==='fish'||variant==='firefly'||variant==='turtle'||variant==='ferret'||variant==='crab'){
      const tint={bat:'#7968a9',fish:'#7dccff',firefly:'#e4ff56',turtle:'#599369',ferret:'#7dba41',crab:'#e3533a'}[variant];
      g.ball(0,0,0,.32,variant==='crab'?.15:.24,.33,tint,8,5);
      if(variant==='turtle')g.tube(0,.17,0,.39,.21,.24,'#ffbf5a',6);
      if(variant==='fish'||variant==='ferret'){
        g.push(0,0,-.38,0,.38*fly);
        g.tri([0,0,0],[-.21,.3,-.34],[.21,-.21,-.32],tint);g.pop();
      }
      if(variant==='bat')jewel(g,0,-.23,.22,.12,.19,gold);
      for(const s of [-1,1]){
        g.ball(s*.118,.05,.298,.048,.062,.04,ink,5,3);
        if(variant==='bat'||variant==='firefly'||variant==='fish'){
          g.tri([s*.12,.02,0],[s*.7,.2+fly*.25,-.28],[s*.32,-.16,-.15],variant==='bat'?tint:cream);
        }else{
          g.ball(s*.23,-.18,.14+.08*pace,.08,.1,.13,ink,5,3);
          if(variant==='crab')g.ball(s*.37,.13+.06*fly,.24,.16,.17,.15,red,6,4);
        }
      }
      g.pop();return;
    }
    if(owl){
      g.ball(0,0,0,.322,.356,.272,main,8,6);
      for(let s=-1;s<=1;s+=2){
        g.push(.236*s,.046,0,0,0,-s*(1.588+.609*fly));
        g.ball(0,.182,0,.172,.284,.071,palette?.[1]||'#42abff',7,4);
        g.ball(0,.156,.04,.118,.237,.071,palette?.[0]||'#90ffe3',6,4);
        g.pop();
        g.tube(.103*s,-.31,.05,.054,.07,.133,gold,5);
      }
    }else{
      g.ball(0,0,-.117,.232,.214,.344,main,7,5);
      for(let s=-1;s<=1;s+=2){
        for(let j=-1;j<=1;j+=2){
          g.push(.129*s,-.047,.168*j-.103,.68*pace*j*s);
          g.tube(0,-.086,0,.066,.087,.196,stripe,6);g.pop();
        }
      }
      g.push(0,0,-.321,-.969+pace*.217,1.01+.125*sin(t*3));
      g.tube(0,.16,0,.071,.186,.424,main,7);
      g.tube(0,.513,0,.187,0,.315,palette?.[0]||cream,7);g.pop();
      g.tube(0,.103,.048,.232,.201,.126,red,8);
    }
    g.push(0,owl ? .142 : .247,owl ? .022 : .129,-.14);
    g.ball(0,0,0,.331,.267,.29,main,9,6);
    for(let s=-1;s<=1;s+=2){
      if(!owl){
        g.push(0,0,0,0,0,0,.547);ear(g,s,main,ink);g.pop();
      }
      g.ball(s*.121,-.023,.202,.153,.141,.091,cream,8,4);
      g.ball(s*.128,.004,.277,.072,.084,.041,ink,7,4);
      g.ball(s*.128-.019,.03,.31,.017,.018,.015,white,5,3);
    }
    g.tube(0,-.063,.299,.008,.061,.095,owl?gold:ink,5);
    jewel(g,0,.172,.218,.054,.147,palette?.[0]||(owl?aqua:red));
    g.pop();g.pop();
  }

  return {hero,foe,pet};
})();
