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

  const pilot={fur:'#f7ad50',stripe:'#a54626',cream:'#fff3cd',teal:'#3b2430',sea:'#955331',
    red:'#0d6271',ruby:'#33c8bb',gem:'#94fbdf',iris:'#167e93',brow:'#672029',cheek:'#ff8e64'};
  const courier={fur:'#feefe0',stripe:'#ca623c',cream:'#fffbef',teal:'#173f70',sea:'#2676ac',
    red:'#b62e35',ruby:'#ff6453',gem:'#ffd06a',iris:'#147895',brow:'#73332d',cheek:'#ffa989'};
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
  // Mướp is a sculpt, including the curved iris and the reverse side of both ears.
  // These strips are built once. Nothing here reads the battle clock or changes aim.
  const amber=new Map();
  function dye(hex){
    if(!amber.has(hex)){
      const n=parseInt(hex.slice(1),16);
      amber.set(hex,[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]);
    }
    return amber.get(hex);
  }
  function mixDye(a,b,u){
    if(typeof a==='string')a=dye(a);if(typeof b==='string')b=dye(b);
    u=max(0,min(1,u));
    return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
  }
  function enamel(rows,steps,sample){
    const v=[],ix=[],c=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
      const [x,y,z,a]=sample(i/steps,j/rows,j,i),k=c.length;
      v.push(x,y,z);c.push(typeof a==='string'?dye(a):a);
      if(i&&j)ix.push(k-steps-2,k-1,k,k-steps-2,k,k-steps-1);
    }
    return {v:new Float32Array(v),ix:new Uint16Array(ix),c};
  }
  const portraits=new Map();
  function portrait(coat){
    let model=portraits.get(coat);if(model)return model;
    const lion=coat===dawn,pearl=coat===lunar||coat===courier,mid=lion?'#d3641f':coat.iris;
    const amberEdge=lion?'#ffcc50':mixDye(mid,'#fffaa1',.54);
    // Co-located rows delineate the iris, dark pupil and fine upper lash.
    const rings=[[1.08,.002,.011],[1.017,.004,.021],[.99,.003,.022],
      [.897,.011,.035],[.892,.011,.036],[.801,.008,.047],[.746,-.002,.058],
      [.63,.012,.066],[.617,.012,.066],[.37,.011,.075],[0,.009,.079]];
    const eye=enamel(rings.length-1,24,(u,v,k)=>{
      const a=u*PI*2,cs=cos(a),sn=sin(a),[r,y,z]=rings[k],base=max(0,-sn*.86+.14);
      let col;
      switch(k){
        case 0:col=sn>0?'#462236':'#f9cc8d';break;
        case 1:col=sn>0?'#29172a':'#fff3cf';break;
        case 2:col=mixDye('#fff8df','#30162c',sn*2+.73);break;
        case 3:col=mixDye('#fffefd','#3e2131',sn+1);break;
        case 4:col='#291426';break;
        case 5:col=mixDye('#271228',mid,base*.79);break;
        case 6:col=mixDye('#452337',amberEdge,base*base*1.25);break;
        case 7:col=mixDye('#281328',mid,base*1.22);break;
        default:col=mixDye('#211226','#48314a',sn*.84-.08);
      }
      return [.129*r*cs*(1-.11*sn),.155*r*sn+y,z,col];
    });
    const cheek=enamel(6,12,(u,v)=>{
      const theta=PI*2*u,dist=1-v;
      return [cos(theta)*dist*.092,sin(theta)*dist*.037,.022*v,
        mixDye(coat.cream,coat.cheek,min(1,.24+1.3*v))];
    });
    const brow=enamel(2,10,(u,v)=>{
      const tip=Math.pow(sin(u*PI),.62);
      return [(u-.5)*.184,.017*tip+(v-.5)*.041*tip,.01+.013*tip-.024*(u-.5)**2,
        mixDye(coat.brow,coat.stripe,v*.17)];
    });
    const muzzle=enamel(8,40,(u,v)=>{
      const phi=2*PI*u,front=cos(phi),side=sin(phi),nose=front>0?Math.exp(-side*side*21):0;
      const rim=-.186+.12*(1-front*front)+.067*front+.154*nose;
      const t=Math.asin(rim/.458)*(1-v)-PI*.5*v;
      const outward=sin(PI*v)*(.016+.016*front*front);
      const lift=cos(t),xx=side*lift,zz=front*lift;
      const warm=mixDye(pearl?'#b8a6c4':'#c48e71',coat.cream,min(1,.32+lift*.8+zz*.21-xx*.12));
      return [xx*(.597+outward),.465*sin(t),zz*(.496+outward*.72),warm];
    });
    const lock=enamel(2,7,(u,v)=>{
      const h=sin(PI*u)**.72;
      return [-.124+.235*u,.403+u*.094+h*.046,.118-.13*u+(v-.5)*.252*h,
       mixDye(coat.stripe,coat.fur,.46+v*.54)];
    });
    model={eye,brow,muzzle,cheek,lock};portraits.set(coat,model);return model;
  }
  const earCache=new Map();
  function earParts(color,inside){
    let saved=earCache.get(color);
    if(saved?.inside===inside)return saved;
    const shade=mixDye(color,'#853441',.40),rim=mixDye(color,'#fff5b2',.54);
    const rows=[[-.07,.207,-.003],[.11,.165,.007],[.238,.100,-.007],[.343,.039,-.019],[.37,.013,-.024],[.375,0,-.024]];
    const shell=enamel(rows.length-1,12,(u,v,k)=>{
      const [h,r,z]=rows[k],a=u*2*PI,cs=cos(a),sn=sin(a);
      return [sn*r,h,z+cs*r*.64-.017*(1-cs),mixDye(shade,color,.51+.39*cs+.36*v)];
    });
    const inner=enamel(4,8,(u,v,k)=>{
      const a=[-.025,.043,.125,.203,.294][k],w=[.17,.148,.107,.067,0][k],x=2*u-1;
      const z=[.154,.142,.119,.084,.034][k]-.050*x*x*(1-v);
      const pinkShade=mixDye('#7f2b3f',inside,.44+.56*(1-v));
      const edge=Math.abs(x);
      return [w*x,a,z,edge>=.99?rim:edge>.74?color:mixDye(pinkShade,'#ffa8a2',(1-edge)*.66-v*.38)];
    });
    saved={shell,inner,inside};earCache.set(color,saved);return saved;
  }
  function ear(g,s,color,inside,flick=0) {
    g.push(.369*s,.283,0,-.082-flick*.36,flick*s+.11*s,-.306*s+flick*.46*s);
    if(g.closeup){
      const part=earParts(color,inside);g.lacquer(part.shell);g.lacquer(part.inner);
      g.tri([-.099,.012,.159],[.08,-.021,.169],[.048,.105,.147],'#fff1cc');
      g.tri([-.087,.008,.155],[.012,.002,.166],[-.111,.13,.125],'#fff0c7');
      g.tri([-.052,.015,.164],[.032,.005,.171],[-.017,.157,.119],white);
    }else{
      const a=[-.21,-.051,.054],b=[.21,-.051,.054],c=[.01*s,.38,.019],d=[0,.014,-.18];
      g.tri(a,b,c,color);g.tri(d,c,b,color);g.tri(a,c,d,color);g.tri(a,d,b,color);
      g.tri([-.146,.005,.064],[.146,.005,.064],[0,.303,.036],inside);
      g.tri([-.106,.016,.069],[.106,.016,.069],[0,.147,.06],cream);
    }
    g.pop();
  }
  const sleepy=enamel(1,12,(u,v)=>[(u-.5)*.243,.025*sin(PI*u)+(v-.5)*.035*Math.pow(sin(PI*u),.47),.036+.025*sin(PI*u),ink]);
  function lookingGlass(g,part,coat,s,blink,t,focus){
    g.push(.245*s,.009,.427,0,.431*s,s*.068);
    lens(g,part,blink,t,focus);g.pop();
  }
  function lens(g,part,blink,t,focus){
    if(blink>=.93)g.lacquer(sleepy);
    else{
      const open=1-.93*blink;
      g.m[3]*=open;g.m[4]*=open;g.m[5]*=open;
      g.lacquer(part.eye);
      // Two catches share one light direction across the two curved lenses.
      const dx=.006*focus*cos(.81*t);
      g.ball(-.041+dx,.086,.067,.033,.036,.014,white,12,8);
      g.ball(-.077+dx,.044,.063,.013,.012,.009,'#ffffdd',8,5);
      g.ball(.052,-.05,.073,.014,.014,.007,'#fffada',8,5);
      g.ball(.021,-.109,.059,.019,.008,.005,'#ffe990',8,4);
    }
  }
  function whisker(g,s,k,coat){
    const y=-.108-.052*k,col=coat===jade?'#fbe7bd':'#623337';
    const x=.382*s,b=.555*s,d=.695*s,w=k?.011:.012,dy=k?-.07:.016;
    g.tri([x,y+w,.397],[x,y-w,.397],[b,y+dy*.31+w*.73,.344],col);
    g.tri([x,y-w,.397],[b,y+dy*.31+w*.73,.344],[b,y+dy*.31-w*.73,.344],col);
    g.tri([b,y+dy*.31+w*.73,.344],[b,y+dy*.31-w*.73,.344],[d,y+dy,.266],col);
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
  function face(g,t,hit,cast,coat,attention=0,earLag=0,lid){
    const {fur,stripe,cream}=coat;
    const color=hit>.74?cream:fur,close=g.closeup,part=close?portrait(coat):null;
    const blink=hit>.46?1:lid??(cos(t*2.7)>.992&&t>.13?1:0);
    g.ball(0,0,0,.59,.458,.489,color,close?32:16,close?20:10);
    if(close)g.lacquer(part.muzzle);
    else g.ball(0,-.184,.039,.582,.272,.468,cream,14,6);
    for(const line of markings)for(let i=0;i<line.length-2;i++)
      g.tri(line[i],line[i+1],line[i+2],stripe);
    if(coat===dawn){
      if(close)g.lacquer(part.lock);
      g.tri([-.114,.426,.03],[.06,.423,.128],[-.107,.535,.029],fur);
      g.tri([-.11,.426,.03],[-.107,.535,.029],[.007,.426,-.106],'#f2872c');
      g.tri([.016,.436,.137],[.145,.422,.053],[.018,.509,.04],'#ffc552');
    }
    for(let s=-1;s<=1;s+=2){
      const flick=earLag+attention*.29*poseEase((sin(t*1.47+s*1.71)-.9)*10);
      ear(g,s,color,pink,flick);
      // The cheek tapers to two tufts with a shaded underside, front and back.
      const v=[s*.636,-.117,.102],tip=[s*.599,-.211,.083],root=[s*.529,-.133,.233],back=[s*.51,-.144,-.19];
      g.tri([s*.469,-.062,.271],v,root,cream);
      g.tri(root,v,tip,cream);g.tri(v,back,tip,coat===jade?'#d5dbc7':'#ffdda1');
      g.tri(root,tip,[s*.423,-.296,.235],cream);
      if(close){
        g.tri([s*.528,-.035,.21],[s*.627,-.054,.09],[s*.535,-.109,.195],color);
        g.tri([s*.627,-.054,.09],back,[s*.535,-.109,.195],color);
        lookingGlass(g,part,coat,s,blink,t,attention);
        g.push(s*.24,.206,.388,0,s*.432,-s*(.19+cast*.2));g.lacquer(part.brow);g.pop();
        g.push(.37*s,-.136,.386,.19,s*.67,s*.11);g.lacquer(part.cheek);g.pop();
        whisker(g,s,0,coat);whisker(g,s,1,coat);
      }else{
        g.push(.249*s,.015,.424,0,.414*s,s*.1);
        if(blink>.93)g.box(0,0,.056,.169,.031,.025,ink);
        else{
          const stretch=1-blink;
          g.m[3]*=stretch;g.m[4]*=stretch;g.m[5]*=stretch;
          g.ball(0,0,0,.132,.165,.077,cream,8,5);
          g.ball(-s*.01,.008,.025,.12,.153,.076,ink,9,5);
          g.ball(-s*.01,-.068,.071,.082,.066,.033,coat.iris,7,4);
          g.ball(-.005,.017,.076,.086,.104,.045,'#241326',8,4);
          g.ball(-.041,.082,.111,.037,.037,.012,white,6,3);
        }
        g.pop();g.push(s*.22,.207,.394,0,s*.36,-s*(.21+cast*.16));g.box(0,0,0,.16,.035,.035,coat.brow);g.pop();
        g.ball(s*.39,-.138,.341,.087,.039,.046,coat.cheek,6,3);
        g.tri([s*.417,-.101,.386],[s*.424,-.133,.386],[s*.683,-.1,.258],ink);
        g.tri([s*.414,-.153,.375],[s*.425,-.184,.371],[s*.672,-.222,.252],ink);
      }
    }
    const grin=.013*attention+.033*cast;
    g.ball(0,-.201,.479,.108,.062+grin,.048,ink,close?18:9,close?9:4);
    g.ball(0,-.226-grin*.44,.511,.067,.029+grin*.55,.021,'#f47175',close?14:7,close?8:4);
    for(let s=-1;s<=1;s+=2){
      g.ball(.093*s,-.115,.477,.145,.082,.09,cream,close?17:9,close?10:5);
      g.tube(s*.064,-.187,.532,0,.019,.047,white,6);
      if(close)for(let j=0;j<3;j++){
        g.ball(s*(.125+.034*(j%2)),-.119-.023*(j-1),j===1?.558:.561,.007,.008,.006,'#a8643f',6,3);
      }
    }
    g.ball(0,-.064,.539,.057,.037,.035,'#693040',close?15:8,close?8:4);
    if(close)g.tri([-.053,-.067,.557],[.053,-.067,.557],[0,-.112,.57],'#71323d');
    g.ball(-.009,-.051,.566,.026,.012,.009,'#ff887e',8,4);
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
    if(coat===pilot){
      // Padded cap, copper rims and angled reflections sit above the brows.
      g.ball(0,.318,-.058,.485,.225,.408,'#683224',14,7);
      g.ball(0,.343,-.051,.488,.065,.444,'#39202a',14,5);
      link(g,-.093,.364,.37,.093,.364,.37,.029,gold);
      for(let s=-1;s<=1;s+=2){
        g.push(.188*s,.372,.333,-.42,.25*s);
        g.ball(0,0,0,.181,.154,.072,'#492427',12,6);
        g.ball(0,.003,.031,.165,.139,.061,'#ffb448',12,6);
        g.ball(0,.003,.057,.132,.107,.054,'#124060',12,6);
        g.ball(0,.008,.072,.116,.089,.047,'#177f91',12,6);
        g.tri([-.106,.026,.099],[.033,.082,.097],[-.041,-.021,.127],'#a7ffed');
        g.ball(.061,.021,.111,.021,.021,.013,white,6,3);g.pop();
        g.ball(.538*s,.045,-.051,.098,.142,.139,'#543036',8,6);
        g.ball(.59*s,.054,-.038,.057,.09,.092,gold,8,5);
        link(g,.36*s,.336,.225,.55*s,.135,-.042,.044,'#633020');
      }
    }else if(coat===courier){
      // A tilted postal cap and a sealed envelope. It shares the ordinary rig.
      g.push(.012,.379,.009,-.095,0,-.118);
      g.tube(0,.02,0,.414,.461,.144,courier.teal,13);
      g.ball(0,.096,-.016,.47,.121,.416,courier.sea,14,6);
      g.ball(0,-.018,.282,.412,.044,.252,'#102c4f',14,4);
      g.tube(0,.015,0,.444,.446,.038,gold,14);
      g.push(0,.092,.432,-.2);g.box(0,0,0,.226,.136,.024,cream);
      g.tri([-.11,.067,.017],[.11,.067,.017],[0,-.021,.019],'#e6a66a');
      g.ball(0,-.012,.021,.031,.032,.014,red,7,4);g.pop();
      g.pop();
      for(let s=-1;s<=1;s+=2)for(let i=0;i<2;i++){
        const x=s*(.699-.052*i),y=.516-.113*i;
        g.tri([s*.379,.352-.052*i,.146],[x,y,.074],[s*.503,y-.151,.125],i?gold:cream);
      }
    }else if(coat===festival){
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

  // Giữ nguyên điểm cầm và nhịp của khớp tay. Mỗi họ có hình riêng.
  function arrowOnString(g,h,end,y,col){
    const draw=h.draw;
    link(g,end,y,0,-draw,0,0,.012,white);link(g,-draw,0,0,end,-y,0,.012,white);
    const m=g.m,tip=g.arrowRest||(g.arrowRest={});
    tip.x=m[9]+m[0]*.25;tip.y=m[10]+m[1]*.25;tip.z=m[11]+m[2]*.25;
    if(!h.loaded)return;
    link(g,-draw-.046,0,0,.932-draw,0,0,.022,gold);
    for(let side=-1;side<=1;side+=2)g.tri([.095-draw,0,0],[.037-draw,.06*side,0],[-.055-draw,.06*side,0],cream);
    g.tri([1.042-draw,0,0],[.854-draw,.079,0],[.854-draw,-.079,0],col);
  }
  // Small immutable strips. The ridgeline, bevels and back are shared by
  // the wardrobe and battle meshes. Only the grip transform changes per frame.
  // Split each material once. The indexed renderer transforms shared corners
  // once per draw, while the triangle-list renderer still sees the same faces.
  function facets(points,groups,colors){
    const sections=groups.map(indices=>{
      const vertices=[],lookup=[];
      const faces=indices.map(i=>lookup[i]??(lookup[i]=vertices.push(points[i])-1));
      return {vertices,faces};
    });
    return g=>{
      for(let i=0;i<sections.length;i++){
        const part=sections[i];g.shape(part.vertices,part.faces,colors[i]);
      }
    };
  }
  function forgedStrip(path,edge,face,ridge,back){
    const vertices=[],groups=[[],[],[],[]],colors=[edge,face,ridge,back];
    for(const [x,y,w,thick] of path){
      const n=vertices.length;
      vertices.push([x-w,y,0],[x-w*.56,y,thick*.65],[x+w*.3,y,thick],[x+w,y,0],
        [x+w*.3,y,-thick],[x-w*.56,y,-thick*.65]);
      if(!n)continue;
      for(let i=0;i<6;i++){
        const a=n+i,b=n+(i+1)%6,k=i===0||i===5?0:i===1?1:i===4?3:2;
        groups[k].push(a-6,b-6,a,b-6,b,a);
      }
    }
    return facets(vertices,groups,colors);
  }
  const cherryLimb=forgedStrip([[0,0,.041,.036],[.054,.093,.055,.043],[.093,.203,.066,.052],
    [.084,.292,.056,.042],[.014,.382,.048,.038],[-.092,.474,.039,.032],
    [-.134,.55,.028,.025],[-.097,.618,.005,.009]],'#ffd171','#b44435','#ffe9a2','#793026');
  const fireEdge=forgedStrip([[0,.198,.064,.045],[-.018,.312,.119,.049],[-.051,.417,.116,.057],
    [-.026,.518,.154,.053],[.048,.648,.163,.049],[.151,.78,.121,.04],
    [.186,.886,.078,.027],[.137,.991,.034,.013],[.058,1.094,0,0]],
    '#ffca3e','#da2d1c','#fff195','#fa5010');
  const flowerMesh=(()=>{
    const pts=[[0,0,.038]],pinkFace=[],rim=[];
    for(let i=0;i<5;i++){
      const a=i*2*PI/5,n=pts.length;
      for(const [off,r,d] of [[-.59,.039,.008],[-.36,.098,.006],[0,.114,.025],[.36,.098,.006],[.59,.039,.008]]){
        pts.push([cos(a+off)*r,sin(a+off)*r,d]);
      }
      pinkFace.push(0,n,n+1,0,n+3,n+4);rim.push(0,n+1,n+2,0,n+2,n+3);
    }
    return facets(pts,[pinkFace,rim],['#fb5981','#ffbfd0']);
  })();
  function blossom(g,x,y,z,scale){
    g.push(x,y,z,0,z<0?PI:0,.34,scale);
    flowerMesh(g);g.push(0,0,.045,PI/2);g.tube(0,0,0,.035,.019,.045,light,5);g.pop();
    g.pop();
  }
  function cherryBow(g,h){
    // The recurve tips and the ends of both string segments use the same
    // local rotation. No separation at maximum draw or during the loose.
    const flex=(h.draw-.355)*.36,cs=cos(flex),sn=sin(flex);
    for(let i=-1;i<=1;i+=2){
      g.push(0,.127*i,0,i<0?PI:0,0,flex);
      cherryLimb(g);
      g.tube(0,.008,0,.069,.063,.055,gold,7);
      g.tri([.081,.219,.014],[.239,.306,.029],[.157,.192,.019],'#47bba1');
      blossom(g,.105,.245,.048,1.13);
      blossom(g,.105,.245,-.048,1.04);
      if(g.closeup){
        blossom(g,.004,.382,.049,.72);blossom(g,.004,.382,-.049,.67);
        g.tri([.041,.34,-.01],[-.048,.39,.026],[.064,.474,.027],'#69c997');
        g.tube(-.13,.546,0,.037,.034,.039,gold,6);
      }
      g.pop();
    }
    // Gold arrow shelf with a ruby inset, matching the painted inventory tile.
    for(let side=-1;side<=1;side+=2){
      g.push(.071,.066,.079*side,0,side<0?PI:0);
      jewel(g,0,0,0,.078,.19,gold);
      jewel(g,.005,0,.043,.052,.116,'#bd1638');
      g.pop();
    }
    arrowOnString(g,h,-.134*cs-.55*sn,.127+.55*cs-.134*sn,'#68f0bb');
    if(h.loaded){
      const tip=1.042-h.draw;
      g.tri([tip,.001,.002],[tip-.185,.002,.059],[tip-.128,.051,.004],'#deffe5');
      g.tri([tip,.001,.002],[tip-.185,.002,-.059],[tip-.128,-.051,.004],'#158e70');
    }
  }
  function summerMaul(g){
    g.tube(0,.313,0,.054,.058,1.385,'#74363b',7);
    for(let j=0;j<3;j++)g.tube(0,.351+j*.131,0,.065,.062,.047,j===2?gold:'#d8873a',7);
    g.push(0,.91,0,0,0,PI/2);
    g.tube(0,0,0,.273,.273,.645,'#364264',8);
    for(let i=-1;i<=1;i+=2){
      g.push(0,.228*i,0,i<0?PI:0);
      g.tube(0,.029,0,.265,.319,.068,'#c87523',8);
      g.tube(0,.081,0,.321,.321,.049,'#ffcd54',8);
      g.tube(0,.135,0,.292,.293,.092,'#222f4c',8);
      g.tube(0,.205,0,.293,.231,.058,'#8593a5',8);
      g.tube(0,.24,0,.189,.169,.026,'#344364',8);
      if(g.closeup)g.tube(0,.255,0,.086,.078,.015,gold,8);
      g.pop();
      g.push(0,0,.252*i,i*PI/2);
      g.tube(0,.018,0,.259,.222,.069,'#ffae29',4);
      g.tube(0,.057,0,.206,.172,.027,'#9d3827',4);
      g.pop();
      g.push(0,0,.325*i,0,i<0?PI:0);
      star(g,0,0,0,.202,'#ff9820');
      g.pop();
    }
    g.pop();
  }
  function fireBlade(g,off){
    // Mirrored hooks and different lengths keep the leading blade readable.
    g.push(0,0,0,0,off?PI:0,0,off?.904:1);
    fireEdge(g);
    g.tube(0,.204,0,.08,.153,.087,gold,6);
    for(let i=-1;i<=1;i+=2){
      g.tri([.028,.214,0],[.195*i,.17,0],[.243*i,.309,.023],gold);
      g.tri([-.085,.357,.028*i],[-.126,.579,.03*i],[.103,.821,.027*i],'#ff8914');
      g.tri([-.105,.342,.039*i],[-.155,.545,.034*i],[-.038,.429,.057*i],'#fff28e');
      g.tri([.001,.337,.056*i],[.014,.59,.061*i],[.095,.697,.045*i],'#ff8b10');
      if(g.closeup)jewel(g,0,.234,.097*i,.065,.16,ruby);
    }
    g.pop();
  }
  function fairRelic(g,f,t,col,h){
    const edge='#def7ff',wine='#7f2334',night='#26395c';
    switch(f){
      case 'disc':
        g.push(0,.495,0,0,0,-1.08);
        moon(g,.55,col,'#51f7c2',gold);
        for(let i=0;i<9;i++){
          const a=-2.03+i*4.06/9;
          link(g,.55*sin(a),-.55*cos(a),0,.55*sin(a+4.06/9),-.55*cos(a+4.06/9),0,.015,gold);
        }
        g.pop();
        jewel(g,0,.112,.08,.106,.23,gold);return;
      case 'buckler':
        g.push(0,.28,.053,PI/2,0,0);g.tube(0,0,0,.52,.46,.145,gold,8);
        g.tube(0,.09,0,.44,.41,.08,night,8);g.ring(0,.14,0,.301,.027,col,0,2*PI,8);g.pop();
        for(let i=0;i<8;i++)jewel(g,.378*sin(i*PI/4),.28+.378*cos(i*PI/4),.19,.033,.067,light);
        star(g,0,.28,.21,.31,'#ff5c19');star(g,0,.28,.297,.127,light);return;
      case 'whip':{
        let x=0,y=.17;
        for(let i=0;i<8;i++){
          const a=h.bend*i*.26;
          g.push(x,y,0,PI/2,i%2?.67:-.64,a);g.ring(0,0,0,.102,.029,i%2?gold:col,0,2*PI,8);g.pop();
          x+=sin(a)*.151;y+=cos(a)*.151;
        }
        star(g,x,y,.03,.174,col);return;
      }
      case 'lamp':
        g.push(0,.56,0,PI/2);g.ring(0,0,0,.336,.042,gold,0,2*PI,6);g.pop();
        g.tube(0,.53,0,.28,.28,.45,'#fff098',6);
        for(const i of [-1,1])g.tube(0,.53+i*.238,0,.32,.27,.084,col,6);
        for(let j=0;j<6;j++){const a=j*PI/3;g.tube(.279*sin(a),.53,.279*cos(a),.018,.014,.417,wine,5)}
        star(g,0,.55,.298,.162,gold);jewel(g,0,.929,0,.083,.19,ruby);return;
      case 'duals':fireBlade(g,h===handL);return;
      case 'saber':cutlery(g,'fairSaber',col,aqua,-1,wine);return;
      case 'maul':summerMaul(g);return;
      case 'spear':
        g.tube(0,.34,0,.042,.042,1.81,col,7);g.lacquer(metalwork(f,leafhead,col,edge));
        jewel(g,0,1.215,.095,.073,.316,col);
        g.tube(0,1.008,0,.161,.093,.14,gold,7);g.tri([0,1,0],[.31,.61,0],[.11,.73,0],red);return;
      case 'bow':cherryBow(g,h);return;
      case 'crossbow':{
        // Two spring arms, one trigger, a bolt channel and a stock at the shoulder.
        const snap=h.draw,span=.583+.042*snap,catchZ=.093+.472*snap;
        g.box(0,.113,.285,.149,.122,1.125,night);
        g.box(0,.115,-.272,.192,.205,.075,wine);
        g.box(0,.11,-.228,.177,.211,.038,gold);
        g.box(0,-.015,0,.091,.286,.095,wine);
        g.box(0,.012,.418,.119,.251,.116,col);
        g.box(0,-.102,.418,.132,.031,.13,gold);
        for(const i of [-1,1]){
          g.box(.058*i,.175,.425,.03,.042,.821,gold);
          link(g,0,.176,.653,.334*i,.176,.578+.09*snap,.068,col);
          link(g,.334*i,.176,.578+.09*snap,span*i,.176,.432+.18*snap,.047,gold);
          link(g,span*i,.176,.432+.18*snap,0,.176,catchZ,.015,cream);
          g.push(.134*i,.113,.282,0,0,PI/2);
          g.ring(0,0,0,.097,.027,gold,0,2*PI,8);
          g.push(0,0,0,0,1.84*snap);g.box(0,0,0,.19,.034,.032,edge);g.box(0,0,0,.032,.034,.19,edge);g.pop();g.pop();
        }
        if(h.loaded){
          link(g,0,.209,.081,0,.209,.91,.027,gold);
          g.tri([0,.21,1.043],[.087,.21,.822],[-.087,.21,.822],edge);
        }
        const m=g.m,tip=g.arrowRest||(g.arrowRest={});
        tip.x=m[9]+.21*m[3]+.91*m[6];tip.y=m[10]+.21*m[4]+.91*m[7];tip.z=m[11]+.21*m[5]+.91*m[8];
        return;
      }
      case 'crystal':
        g.tube(0,.31,0,.055,.057,1.36,col,6);jewel(g,0,1.14,0,.215,.676,'#da75ff');
        for(const i of [-1,1])link(g,0,.801,0,.27*i,1.17,0,.05,gold);star(g,0,1.14,.204,.134,white);return;
      case 'fan':foldingFan(g,'fairFan',h.spread,-1,sea,col,night);return;
      case 'scythe':
        g.tube(0,.33,0,.051,.048,1.43,wine,6);
        g.push(.37,.534,0,0,0,PI-.21);moon(g,.636,col,'#de8cff',edge);g.pop();
        jewel(g,0,.982,.069,.121,.287,gold);return;
      case 'claw':
        g.tube(0,-.038,0,.142,.171,.117,wine,7);
        g.tube(0,-.083,0,.152,.155,.034,gold,7);
        g.tube(0,.128,0,.171,.254,.357,red,7);g.tube(0,.275,0,.259,.26,.096,gold,7);
        for(let i=-1;i<=1;i++){g.push(i*.155,.306,0,0,0,-.155*i);g.lacquer(metalwork(f,talon,col,edge));g.pop()}
        jewel(g,0,.144,.228,.093,.194,gold);return;
      case 'book':
        for(const i of [-1,1]){
          g.push(i*.235,.455,0,0,.32*i,.057*i);
          g.box(0,0,0,.508,.676,.116,gold);g.box(0,0,.068,.444,.597,.058,col);
          g.box(0,0,-.065,.461,.618,.049,cream);
          for(let j=-1;j<=1;j++)g.box(0,.128*j,-.092,.285,.024,.009,wine);
          star(g,0,0,.116,.188,light);g.pop();
        }return;
      case 'umbrella':
        g.tube(0,.334,0,.041,.041,1.33,wine,6);g.tube(0,.852,0,.683,.079,.343,col,10);
        g.tube(0,.683,0,.704,.683,.042,gold,10);
        for(let i=0;i<10;i++){const a=i*PI*.2;link(g,0,1.069,0,sin(a)*.68,.688,cos(a)*.68,.013,cream)}
        jewel(g,0,1.046,0,.082,.167,gold);return;
      case 'lute':
        g.tube(0,.51,0,.061,.057,1.49,wine,6);
        g.push(0,.315,0,PI/2);g.tube(0,0,0,.364,.361,.165,col,14);g.tube(0,.09,0,.335,.335,.046,light,14);g.pop();
        for(const i of [-1,1])link(g,i*.037,.128,.132,i*.037,1.25,.058,.011,wine);
        g.box(0,1.18,0,.303,.074,.077,gold);
        g.box(0,.143,.124,.277,.043,.024,wine);
        for(let j=0;j<5;j++)g.box(0,.68+j*.085,.063,.135,.015,.019,gold);
        g.push(.167,.404,.125,0,0,-.76);moon(g,.101,wine,gold,red);g.pop();return;
      case 'bamboo':{
        // +Y along the bore, +Z down. Both handles sit below the bamboo tube.
        g.box(0,-.142,-.154,.145,.36,.144,wine);
        g.box(0,-.294,-.147,.166,.07,.231,night);
        g.box(0,-.25,-.147,.17,.027,.226,gold);
        g.box(0,0,-.008,.104,.119,.304,wine);
        g.box(0,0,.137,.115,.132,.04,gold);
        g.box(0,.235,-.092,.14,.59,.099,night);
        g.box(0,.466,.003,.122,.123,.305,wine);
        g.box(0,.466,.141,.135,.134,.043,gold);
        g.push(0,.086,.016,0,0,PI/2);g.ring(0,0,0,.083,.014,gold,0,PI*2,8);g.pop();
        g.push(0,0,-.235);
        g.tube(0,.437,0,.154,.194,.989,col,12);
        g.tube(0,-.043,0,.146,.178,.083,night,12);
        g.tube(0,.013,0,.182,.182,.071,gold,12);
        g.tube(0,.309,0,.188,.193,.081,red,12);
        g.tube(0,.356,0,.197,.195,.024,gold,12);
        g.tube(0,.68,0,.205,.203,.048,gold,12);
        g.tube(0,.854,0,.197,.222,.17,night,12);
        g.tube(0,.927,0,.233,.233,.093,gold,12);
        g.tube(0,.976,0,.176,.175,.015,ink,12);
        g.ring(0,.987,0,.161,.011,'#ad6333',0,2*PI,12);
        g.box(0,.76,-.208,.047,.082,.068,gold);
        if(g.closeup)for(let i=-1;i<=1;i+=2){
          link(g,.153*i,.08,-.059,.179*i,.629,-.062,.012,light);
          jewel(g,.181*i,.485,.013,.066,.154,gold);
        }
        const m=g.m,tip=g.muzzle||(g.muzzle={});
        tip.x=m[9]+m[3];tip.y=m[10]+m[4];tip.z=m[11]+m[5];
        if(h.flash>.01){
          g.tube(0,1+.118*h.flash,0,.133*h.flash,0,.293*h.flash,'#fff4bb',7);
          g.ring(0,1.018,0,.17+.085*h.flash,.026*h.flash,'#ffad42',0,PI*2,9);
        }
        g.pop();return;
      }
      case 'axe':
        g.tube(0,.291,0,.06,.053,1.29,wine,6);
        for(const i of [-1,1]){
          g.push(.209*i,.815,0,0,0,i*PI/2);moon(g,.389,'#938abd',edge,gold);g.pop();
          g.box(.173*i,.815,0,.356,.215,.159,night);
        }
        jewel(g,0,.815,.12,.167,.37,col);return;
      case 'brush':{
        // The flexible hair trails the wrist, then leaves a short ink stroke.
        g.tube(0,.275,0,.057,.086,1.038,wine,8);
        g.tube(0,.43,0,.086,.091,.421,red,8);
        g.tube(0,.698,0,.11,.107,.137,night,8);
        g.tube(0,.78,0,.125,.13,.081,gold,8);
        g.tube(0,.615,0,.099,.098,.031,gold,8);
        g.tube(0,.969,0,.095,.176,.307,cream,9);
        g.push(0,1.113,0,0,0,.15*h.brush);
        g.tube(0,.097,0,.177,.099,.204,col,9);
        g.push(0,.193,0,0,0,.32*h.brush-.19);
        g.tube(0,.119,0,.102,0,.256,'#60267f',8);
        if(h.ripple>.02){
          const v=h.ripple*(h.brush>0?-1:1);
          g.tri([0,.24,0],[.26*v,.282,0],[.56*v,.201,0],'#7835a1');
          g.tri([0,.24,0],[.23*v,.194,.015],[.56*v,.201,0],col);
          g.ball(.66*v,.162,.012,.04*h.ripple,.039*h.ripple,.036*h.ripple,col,5,3);
        }
        g.pop();g.pop();return;
      }
    }
  }
  // Khảm nổi trên cán, bầu trượng và nan quạt. Chỉ vẽ các chi tiết nhỏ ở tủ đồ.
  function inlay(g,pattern,x,y,z,r,glaze,metal){
    g.push(x,y,z,0,0,0,r);
    if(pattern===0){ // Bạch Hổ
      g.tri([-.92,.6,0],[.92,.6,0],[0,-.9,.14],cream);
      for(let i=-1;i<=1;i++)g.tri([.6*i-.16,.6,.04],[.6*i+.16,.6,.04],[.36*i,i===0?-.51:-.16,.17],ink);
    }else if(pattern===1){ // Cá Chép
      g.ball(-.09,.08,0,.61,.43,.19,'#ff6116',6,3);
      g.tri([.3,.06,0],[.94,-.52,0],[.98,.58,0],light);
      g.ball(-.36,.21,.16,.096,.098,.055,ink,5,3);
    }else if(pattern===2){ // Hải Đăng
      g.tube(0,-.05,0,.54,.29,1.18,cream,5);g.tube(0,.04,0,.474,.413,.32,red,5);
      g.tube(0,.64,0,.47,0,.35,gold,5);
    }else if(pattern===3){ // Trúc Xanh
      for(let i=-1;i<=1;i+=2){
        g.push(0,-.49,0,0,0,.61*i);leaf(g,1.48,.41);g.pop();
      }
    }else if(pattern===4){ // Tàn Nguyệt
      g.push(0,.07,0,0,0,-.89);moon(g,.85,gold,light,cream);g.pop();
    }else if(pattern===5){ // Thanh Vân
      for(let i=-1;i<=1;i++)g.ball(i*.45,i===0?.19:-.07,0,.44,.36,.24,i===0?white:'#e7cfff',6,3);
    }else if(pattern===6){ // Hồng Liên
      for(let i=-1;i<=1;i++){
        g.push(0,-.26,.05,0,0,i*.76);jewel(g,0,.34,0,.38,1.26,i===0?glaze:metal);g.pop();
      }
      jewel(g,0,-.18,.31,.29,.61,light);
    }else star(g,0,0,0,.84,glaze);
    g.pop();
  }
  // Each blade has a tapered cross section with two cutting edges. A ridged
  // rather than flat face keeps the reflection readable as the wrist turns.
  const steel=new Map(),folds=new Map();
  function strikingFace(g,s,forge,body,accent){
    // A raised rim protects the darker inset. Both hammer ends carry a stamp.
    g.push(0,.524*s,0,-PI*.5*s);
    g.push(0,0,.014,PI/2);
    g.tube(0,0,0,.211,.196,.028,forge?'#391836':'#76273a',8);
    g.ring(0,.016,0,.186,.015,gold,0,PI*2,8);g.pop();
    if(forge){
      for(let j=-1;j<=1;j++){
        const x=.074*j;
        g.tri([x-.043,-.075,.033],[x+.044,-.076,.033],[x+.031,j?.066:.147,.034],j?ruby:light);
      }
    }else{
      g.ball(0,-.052,.031,.092,.063,.021,accent,8,4);
      for(let j=-1;j<=1;j++)g.ball(.082*j,j?.042:.083,.031,.035,.043,.017,light,6,4);
    }
    g.pop();
  }
  function metalwork(key,path,body,accent){
    let part=steel.get(key);if(part)return part;
    const ridge=mixDye(body,'#09233e',.49),highlight=mixDye(accent,'#fffdf4',.74);
    const bands=[[-1,0,highlight],[-.82,.40,accent],[-.73,.44,body],[-.19,.92,ridge],
      [0,1,accent],[.085,.94,highlight],[.13,.86,body],[.73,.4,accent],[1,0,highlight]];
    part=enamel(path.length-1,16,(u,v,j,i)=>{
      const [dx,y,w,h]=path[j],[side,z,c]=bands[i>8?16-i:i];
      // The two facets beneath the glint stay dark, even against the sky.
      return [dx+w*side,y,h*z*(i>8?-1:1),mixDye(c,highlight,.29*v*v)];
    });
    steel.set(key,part);return part;
  }
  const katana=[[0,.205,.061,.036],[-.018,.291,.104,.052],[-.036,.37,.133,.063],
    [-.029,.467,.117,.062],[-.019,.714,.116,.061],[.013,.947,.122,.06],
    [.067,1.091,.105,.052],[.139,1.212,.061,.029],[.241,1.32,0,0]];
  const tide=[[0,.196,.071,.035],[-.047,.36,.142,.061],[-.055,.536,.149,.058],
    [.048,.732,.139,.061],[.092,.913,.129,.054],[.136,1.066,.119,.047],[.245,1.223,.071,.03],[.355,1.32,0,0]];
  const sabre=[[0,.21,.074,.035],[.003,.38,.108,.051],[.041,.89,.082,.042],
    [.073,1.047,.084,.042],[.146,1.246,.059,.029],[.288,1.39,0,0]];
  const twin=[[0,.215,.076,.04],[-.016,.32,.12,.06],[-.038,.438,.149,.064],
    [-.006,.598,.121,.055],[.036,.767,.144,.059],[.099,.922,.093,.043],[.219,1.1,0,0]];
  const leafhead=[[0,.981,.025,.028],[0,1.092,.108,.064],[0,1.215,.154,.083],
    [0,1.332,.109,.059],[0,1.522,.049,.032],[0,1.632,0,0]];
  const talon=[[0,0,.089,.059],[-.028,.167,.078,.054],[-.014,.305,.062,.047],[.03,.431,.032,.025],[.094,.521,0,0]];
  const finial=forgedStrip([[0,0,.047,.041],[.014,.06,.056,.039],[.048,.136,.042,.03],
    [.092,.196,.008,.012],[.116,.213,0,0]],'#fff1a2','#ee9426','#ffe27f','#b84a1e');
  const bowArm=[[0,.075,.045,.039],[.051,.158,.059,.051],[.112,.24,.079,.056],
    [.158,.342,.072,.055],[.159,.413,.062,.052],[.122,.515,.053,.044],
    [.05,.587,.04,.036],[-.044,.639,.028,.031],[-.068,.692,.01,.016]];
  function cutlery(g,id,body,accent,motif,shaft){
    const single=id==='blade'||id==='tideblade'||id==='fairSaber',wave=id==='tideblade',bamboo=id==='fairSaber';
    const profile=wave?tide:bamboo?sabre:single?katana:twin;
    g.lacquer(metalwork(id,profile,body,accent));
    g.tube(0,.197,0,.089,.136,.117,shaft,8);
    for(let s=-1;s<=1;s+=2){
      g.push(.028*s,.203,0,0,s===1?0:PI,-1.59,single?1:.81);finial(g);g.pop();
      g.push(0,.243,.071*s,0,s===1?0:PI);
      jewel(g,0,0,0,.116,.259,gold);jewel(g,0,.006,.046,.073,.178,shaft);
      star(g,0,.012,.119,.058,light);
      if(single){
        if(bamboo){
          g.push(0,.23,.009,0,0,-.36);leaf(g,.221,.057);g.pop();
        }else{
          // A recessed enamel disk gives the moon its own surface on both faces.
          const x=wave?.071*s:-.013*s;
          g.push(x,.564,-.009,PI/2);g.tube(0,0,0,.097,.091,.028,'#0c5779',14);g.pop();
          g.push(x,.56,.009,0,0,wave?-1.08:-.62);moon(g,.077,light,gold,cream);g.pop();
          star(g,x+.026,.59,.024,.032,white);
        }
      }else if(motif>=0)inlay(g,motif,0,.215,.008,.145,accent,body);
      g.pop();
    }
    if(id==='arm9')for(let j=0;j<3;j++){
      const y=.452+.138*j;
      g.tri([-.036,y,.036],[-.24,y+.236,0],[-.069,y+.142,.026],cream);
      g.tri([-.036,y,-.036],[-.24,y+.236,0],[-.069,y+.142,-.026],light);
    }
  }
  // One continuous sheet from rib to rib. The folds deepen as the fan closes.
  // Reuse its colours, indices and scratch positions for the two render paths.
  function foldingFan(g,id,spread,motif,accent,body,shaft){
    const peacock=id==='fairFan',high=motif===3||motif===6||motif===0;
    let part=folds.get(id);
    if(!part){
      const shadow=mixDye(body,'#19112f',.43),sheen=mixDye(accent,white,.52);
      const rows=[gold,shadow,body,accent,body,body,light,gold,shadow];
      part=enamel(8,18,(u,v,j,i)=>[0,0,0,i%2?mixDye(rows[j],shadow,.36):mixDye(rows[j],sheen,.18)]);
      folds.set(id,part);
    }
    const angle=(peacock?.27:motif===3?.263:.252)*spread/2;
    for(let i=-9;i<=9;i++){
      const a=i*angle,s=sin(a),c=cos(a),ridge=i%2===0;
      const r=(peacock?1.014:high?1.006-.011*Math.abs(i):.914)-(ridge?0:.042);
      const z=(ridge?1:-1)*(.047-.021*spread)+i*.003;
      for(let k=0;k<9;k++){
        const d=fanRows[k]*r,off=(19*k+i+9)*3;
        part.v[off]=-s*d;part.v[off+1]=c*d;part.v[off+2]=d*z;
      }
      if(!ridge)continue;
      g.push(0,0,.0021*i,0,0,a);
      g.tube(0,.219,0,.017,.012,.438,i%4?gold:shaft,5);
      if(peacock&&(spread>.32||i===0)){
        jewel(g,0,.759,.046,.069,.223,i%4?light:aqua);
        jewel(g,0,.761,.069,.041,.13,i%4?'#cd5426':'#24335d');
      }else if(g.closeup)jewel(g,0,r*.837,.047,.023,.081,light);
      g.pop();
    }
    g.lacquer(part);
    if(!peacock)inlay(g,motif,0,.547,.055,.224*spread,accent,body);
    jewel(g,0,.121,.043,.096,.165,gold);jewel(g,0,.121,.093,.052,.116,body);
  }
  const fanRows=[.305,.339,.418,.504,.674,.858,.919,.967,1];
  function relic(g,type,t,variant,grip){
    const opacity=g.opacity;
    if(g.closeup&&opacity===1)g.opacity=253/255;
    renderRelic(g,type,t,variant,grip);
    g.opacity=opacity;
  }
  function renderRelic(g,type,t,variant,grip){
    const arm=globalThis.TamGioi?.armory[variant],family=arm?.family;
    const palette=gearTone[variant]||gearTone[type]||gearTone.blade;
    const accent=palette[0],body=palette[1],shaft=palette[2]||teal;
    if(family==='bow'||family==='book'||family==='lute'||family==='bamboo'||family==='crossbow'||family==='claw'){
      if(family==='bow')g.tube(0,0,0,.046,.044,.31,shaft,8);
    }else{
    g.tube(0,.018,0,.049,.047,.48,shaft,8);
    if(g.closeup)for(let j=-2;j<=2;j++){
      g.push(0,.076*j,0,0,0,.21);g.tube(0,0,0,.051,.051,.022,j%2?gold:accent,7);g.pop();
    }
    g.tube(0,-.203,0,.066,.054,.09,gold);
    jewel(g,0,-.265,0,.057,.112,accent);
    }
    if(arm?.fair)return fairRelic(g,family,t,body,grip);
    const motif=classicPatterns.indexOf(palette);
    if(family==='spear'){
      g.tube(0,.336,0,.042,.04,1.82,motif<0?body:shaft,7);
      for(let j=0;j<3;j++)g.tube(0,.31+.31*j,0,.055,.055,.051,gold,7);
      g.lacquer(metalwork(variant,leafhead,body,accent));
      for(let s=-1;s<=1;s+=2){
        g.push(0,1.086,.041*s,0,s===1?0:PI,-.43);finial(g);g.pop();
      }
      g.tube(0,1.024,0,.139,.098,.13,body,7);
      if(variant==='arm6'||motif===3){
        for(let i=-1;i<=1;i+=2){
          g.push(0,1.036,0,0,0,i*1.92);leaf(g,.43,.092);g.pop();
        }
      }else{
        g.tri([0,1.03,0],[.34,.65,0],[.114,.748,0],motif===4?accent:red);
        g.tri([0,1.01,0],[.13,.61,0],[.15,.85,0],gold);
      }
      inlay(g,motif,0,1.05,.121,.152,accent,body);return;
    }
    if(family==='bow'){
      for(let s=-1;s<=1;s+=2){
        g.push(0,0,0,s===1?0:PI);g.lacquer(metalwork(variant,bowArm,body,accent));g.pop();
        jewel(g,-.068,.671*s,0,.037,.071,gold);
        g.push(.131,.324*s,0,0,0,-.22*s);g.tube(0,0,0,.091,.083,.058,gold,8);g.pop();
        if(motif===3||variant==='arm7'){
          g.push(.17,.46*s,.01,0,0,s===1?-.75:-2.45);leaf(g,.274,.087);g.pop();
        }else if(motif===4||motif===6)inlay(g,motif,.153,.446*s,.04,.14,accent,body);
      }
      arrowOnString(g,grip,-.068,.692,body);jewel(g,0,0,.062,.103,.24,accent);
      if(variant==='arm7'){
        g.ball(.21,.34,0,.116,.16,.106,'#a84e1e',7,4);
        g.tube(.21,.45,0,.142,.072,.104,gold,6);
      }else if(g.closeup)inlay(g,motif,.184,.37,.088,.118,accent,body);
      return;
    }
    if(family==='fan')return foldingFan(g,variant,grip.spread,motif,accent,body,shaft);
    if(type==='hammer'){
      g.tube(0,.44,0,.059,.078,.59,shaft);
      g.tube(0,.396,0,.102,.102,.081,gold);
      if(variant==='arm10'){
        g.tube(0,.744,0,.274,.434,.51,'#ac5815',9);
        g.tube(0,1.023,0,.463,.45,.109,gold,9);
        g.ball(0,1.063,0,.19,.19,.19,'#6b3414',7,4);
        g.tube(0,.574,0,.327,.302,.066,light,8);
        star(g,0,.782,.36,.209,gold);
        g.ring(0,.844,0,.391,.041,light,0,PI*2,9);
        for(let i=0;i<8;i++)jewel(g,.344*sin(PI*i/4),.72,.344*cos(PI*i/4),.034,.083,red);
      }else{
        const forge=variant==='emberhammer',boxed=forge||motif===5||motif===6;
        if(boxed)g.box(0,.778,0,.968,.56,.493,body);
        g.push(0,.778,0,0,0,PI/2);
        if(!boxed)g.tube(0,0,0,.311,.311,.872,body,8);
        for(let s=-1;s<=1;s+=2){
          g.tube(0,s*.387,0,.351,.351,.091,forge?'#3c2842':gold,7);
          g.tube(0,s*.463,0,.302,.302,.075,accent,7);
          g.tube(0,s*.509,0,.244,.244,.032,body,7);
          if(g.closeup)strikingFace(g,s,forge,body,accent);
          g.tube(0,s*.305,0,.322,.322,.049,forge?'#55183d':'#833027',8);
          g.tube(0,s*.276,0,.32,.32,.018,light,8);
          if(forge){
            g.push(.016,.175*s,.26,0,0,s*.6);
            g.box(0,0,0,.571,.056,.057,'#ff4f13');g.pop();
          }
        }
        g.pop();
        for(let s=-1;s<=1;s+=2){
          g.push(0,.778,s*.303,0,s<0?PI:0);
          if(motif<0){
            g.push(0,0,.016,PI/2);g.tube(0,0,0,.23,.205,.085,forge?'#ff4916':'#792e22',8);
            g.ring(0,.05,0,.186,.019,light,0,2*PI,8);g.pop();
            jewel(g,0,0,.066,.139,.342,forge?light:'#ff9f13');
            star(g,0,0,.19,.097,cream);
          }else inlay(g,motif,0,0,0,.268,accent,body);
          g.pop();
        }
      }
      return;
    }
    if(type==='staff'){
      g.tube(0,.168,0,.052,.042,1.14,shaft,7);
      g.tube(0,-.402,0,.077,.061,.091,gold,7);
      g.tube(0,.669,0,.067,.123,.243,gold,7);
      for(let j=0;j<3;j++)g.tube(0,.273+j*.094,0,.057,.061,.031,j===1?accent:gold,8);
      for(let s=-1;s<=1;s+=2){
        g.push(s*.042,.626,0,0,s>0?0:PI,-.385,1.2);finial(g);g.pop();
      }
      jewel(g,0,.517,0,.081,.154,accent);
      g.push(0,1.018+.019*sin(t*3.4),0);
      if(variant==='staff'){
        g.push(.014,.024,0,0,0,.68);moon(g,.417,gold,light,'#ed952c');g.pop();
        g.push(.014,.024,0,PI/2);g.ring(0,0,0,.275,.029,shaft,.52,5.79,17);g.pop();
        jewel(g,0,0,0,.18,.459,body);
        for(let s=-1;s<=1;s+=2){
          g.push(0,0,s*.156,0,s<0?PI:0);star(g,0,0,0,.232,accent);star(g,0,0,.073,.087,white);g.pop();
          jewel(g,s*.327,.102+.033*s,0,.048,.138,light);
        }
      }else if(variant==='cometstaff'){
        for(let i=-1;i<=1;i++)g.tri([0,.17*i,0],[.57-.098*i,.21+.129*i,-.125],[.18,.137*i-.124,0],i===0?'#a6a1ef':white);
        star(g,0,0,0,.441,gold);star(g,0,0,.074,.331,body);
        jewel(g,0,0,.11,.138,.277,accent);
      }else if(variant==='arm11'){
        for(let s=-1;s<=1;s+=2){
          g.push(0,-.12,0,0,0,-s*(1.02+.12*sin(t*7)));jewel(g,0,.226,0,.155,.514,body);g.pop();
        }
        g.ball(0,0,0,.176,.217,.179,accent,8,4);
        for(let j=0;j<3;j++){const a=t*.82+j*PI*2/3;star(g,.264*cos(a),.242*sin(a),.081,.077,light)}
      }else{
        g.push(0,0,0,PI/2);g.ring(0,0,0,.342,.066,gold,0,PI*2,motif===2?6:12);g.pop();
        g.ball(0,0,0,.264,.265,.177,body,12,6);
        for(let j=0;j<4;j++){
          g.push(0,0,0,0,0,j*PI/2);jewel(g,0,.322,0,.069,.159,accent);g.pop();
        }
        for(let s=-1;s<=1;s+=2){
          g.push(0,0,.172*s,0,s<0?PI:0);inlay(g,motif,0,0,0,.265,accent,body);g.pop();
        }
      }
      g.pop();return;
    }
    cutlery(g,variant,body,accent,motif,shaft);
  }

  // Nhấc gối khi chân vung ra trước. Tính chiều cao hông từ hai đốt để gót chân trụ sát đất.
  function boots(g,s,phase,run,armor,trim,dash=0,bank=0,trouser){
    const stride=sin(phase)*s*run, rise=max(0,cos(phase)*s)*run;
    const hip=-.62*stride-.63*rise-dash*.79*s, knee=1.11*rise+.32*dash;
    const y=.216*cos(hip)+.176*cos(hip+knee)+.107+.108*rise+.054*dash;
    g.push(s*.189,y,0,hip,0,s*(.114+.192*dash)-bank*.139);
    g.tube(0,-.117,0,.101,.124,.249,trouser?.[1]||armor,7);
    g.push(0,-.216,0,knee);
    g.tube(0,-.121,0,.101,.125,.217,armor,7);
    if(!g.simple)g.tube(0,-.041,0,.127,.123,.059,trim,7);
    g.push(0,-.176,0,-hip-knee+.42*rise+.337*dash);
    g.ball(0,0,.049,.132,.111,.187,armor,7,4);
    g.box(0,-.063,.056,.204,.046,.254,trim);
    g.pop();g.pop();g.pop();
  }
  // Solve a two-segment leg from a grounded ankle without adding geometry.
  function plantedBoot(g,s,m,armor,trim,lower,shift,trouser,stance){
    // Rock the shoe around its contact patch. Account for the ellipsoid, sole
    // and toe rim so the ankle can roll without driving the toe into the floor.
    const pitch=(s<0?m.leftRock:m.rightRock)+m.dash*.31;
    const yaw=s*.085+(s<0?m.ltoe:m.rtoe),c=cos(pitch),h=sin(pitch);
    const lift=max(Math.hypot(.108*c,.205*h)+.074*h,.0635*c+.19*h+.095*Math.abs(h),.0895*c+.057*h+.142*Math.abs(h));
    const roll=.057*(1-c)+.0895*h;
    const ax=(stance?s*stance[0]:s<0?m.lx:m.rx)+sin(yaw)*roll,az=(stance?s*stance[1]:s<0?m.lz:m.rz)+cos(yaw)*roll;
    const ay=lift+(s<0?m.ly:m.ry);
    const hx=s*.181+shift,hy=.479+m.extension-lower+.012*s*m.pelvis;
    const hz=.021*s*m.pelvis;
    const dx=ax-hx,dy=ay-hy,dz=az-hz,raw=Math.hypot(dx,dy,dz),r=max(.0001,raw);
    const u=.252+.45*m.extension,v=.243+.45*m.extension,d=min(u+v-.002,max(.07,r));
    const X=dx/r,Y=dy/r,Z=dz/r,along=(u*u+d*d-v*v)/(2*d),bend=Math.sqrt(max(0,u*u-along*along));
    const perp=Math.sqrt(max(.01,1-Z*Z));
    const kx=hx+X*along-X*Z*bend/perp+s*.045*bend,ky=hy+Y*along-Y*Z*bend/perp,kz=hz+Z*along+perp*bend;
    link(g,hx,hy,hz,kx,ky,kz,.114,trouser?.[1]||armor);
    // Keep the contact fixed even at full extension, with the knee taking the slack.
    link(g,kx,ky,kz,ax,ay,az,.105,armor);
    g.push(ax,ay,az,pitch,yaw,0);
    if(g.contacts){
      const i=s<0?0:3,a=g.m;
      g.contacts[i]=a[9]+.057*a[6];g.contacts[i+1]=s<0?m.ly:m.ry;
      g.contacts[i+2]=a[11]+.057*a[8];
    }
    g.tube(0,.094,-.027,.125,.127,.055,trim,7);
    g.ball(0,0,.074,.132,.108,.205,armor,g.closeup?14:7,g.closeup?7:4);
    if(g.closeup){
      g.ball(0,.014,.178,.124,.069,.098,trim,12,6);
      g.tube(0,.106,-.027,.138,.132,.026,'#593c41',12);
      g.tube(0,.126,-.027,.135,.127,.021,trim,12);
      for(let i=-1;i<=1;i+=2)g.ball(i*.081,.036,.183,.015,.013,.04,'#ab6232',7,3);
    }
    g.tube(0,-.016,.19,.101,.095,.079,trim,6);
    g.box(0,-.067,.057,.207,.045,.284,trim);
    g.pop();
  }
  function poseEase(t){
    t=max(0,min(1,t));return t*t*(3-2*t);
  }
  // Chest space: +Z forward, +Y up. Each hand and the prop share one grip frame.
  // The renderer draws one hero at a time, so these joints can be reused without allocating per frame.
  const handL={},handR={};
  function wield(kind,p,m,run,air,stride,strike,backstroke,load,cast,dash,reach,fan,rest,frame){
    const a=handR,b=handL,combo=p.combo||1,sign=combo===2?-1:1;
    const flex=m?.elbow||0,tilt=m?.pitch||0,snap=m?.snapCast||0;
    const lift=m?.raise||0,drop=m?.returnCast||0,roll=m?.wrist||0;
    const work=strike-.33*backstroke,raise=air*.66+.04*run+.09*rest;
    const slack=(.11*stride+.04*flex)*(1-.8*cast);
    const impulse=.92*reach-.09*dash+.065*cast;
    const liftArm=.74*lift+.095*cast+.056*roll;
    const sway=.12*roll-.09*(m?.drive||0)+.06*run;
    a.x=.5+.10*fan+.03*rest;a.y=.146+raise+liftArm;a.z=.29+impulse-slack;
    b.x=-.439-.34*fan-.08*rest;b.y=.11+raise+.085*run+.18*cast+.44*rest-.03*flex;
    b.z=.23+slack+.136*cast+.15*rest-.10*dash;
    a.rx=.36+sway+tilt;a.ry=.04;a.rz=-.61;
    b.rx=.53-sway;b.ry=0;b.rz=.88;
    a.offX=a.offY=a.offZ=b.offX=b.offY=b.offZ=0;
    a.scale=b.scale=1;
    a.draw=0;a.bend=0;a.loaded=true;a.spread=1;a.brush=0;a.ripple=0;a.spin=0;b.has=false;
    switch(kind){
      case 'hammer':case 'maul':case 'axe':case 'scythe':{
        const wide=kind==='scythe'||kind==='axe',mass=kind==='maul'?1:kind==='hammer'?.83:.64;
        // Rest across the hip, lift into the backswing and let the head lead the drop.
        // Let the head clear the cheek as the loaded guard rises; the hands
        // remain locked to the same haft frame below.
        a.x=.235+.106*load-.095*strike+.05*sign*backstroke;
        a.y=.17+raise+.226*load+.145*strike-.067*backstroke+.55*liftArm;
        a.z=.547-.033*load+.204*strike+.074*backstroke+.08*run+.09*cast-.021*stride+.126*dash;
        a.rx=.48+.13*run+(wide?.76:1.03)*strike+.39*backstroke-.49*load+.21*tilt-.22*dash;
        a.ry=.04+(wide?.49:.19)*sign*work-.18*load;
        a.rz=-1.04+.27*load+(wide?.64:1.04)*strike+.37*backstroke-.095*mass-.10*run;
        a.offY=kind==='scythe'?-.14:-.155;
        if(kind==='scythe')a.rz+=.143;
        if(kind==='maul'){
          // The forearm stops before the heavy head. Fall through the impact
          // and rebound on the lower hand without moving the planted boots.
          const hit=(m?.reduced?.45:1)*(.79*strike+.31*backstroke);
          a.y+=.054*load-.135*hit;
          a.z+=.067*hit+.043*load;
          a.rx+=.237*hit-.128*load;
          a.rz+=.107*backstroke;
          a.scale=.96;
        }
        levelWrist(a,frame,wide?1.38:1.37,.605);
        shaftGrip(a,b,kind==='scythe'?.425:.354);break;
      }
      case 'spear':{
        // The front grip slides up the shaft as the butt draws back, both hands staying on the pole.
        a.x=.205+.045*load-.104*strike;
        a.y=.19+raise+.067*load+.104*strike+.52*liftArm-.052*backstroke;
        a.z=.596+.217*strike-.065*load+.05*cast-.023*stride;
        a.rx=.94+.13*run+.54*strike-.24*load+.21*tilt+.09*dash;
        a.ry=.045-.12*strike+.04*sign*backstroke;
        a.rz=-.96+.94*strike-.12*load-.21*dash;
        a.offY=-.08-.11*load+.075*strike;
        levelWrist(a,frame,1.59,.58);
        shaftGrip(a,b,.437+.026*load-.054*strike);break;
      }
      case 'bow':{
        // The bow arm extends, the draw elbow folds back to the cheek.
        // Only the string flies forward; the loose hand follows it later.
        const t=m?.shotFrame||60,seat=m?.gunSeat||0;
        const loose=poseEase((t-4)/1.43)*(1-poseEase((t-8.4)/4.8));
        const tension=max(seat,.61*load);
        const draw=.354+.335*tension;
        a.draw=draw-(draw-.133)*loose;
        a.loaded=t<=4.05||t>=13.2;
        a.rx=.49+.126*run+.41*dash-.16*load-.37*seat;
        a.ry=-.353-.092*load-.083*cast;a.rz=-.087+.064*load;
        if(seat>0){
          // Local X is the arrow axis; retain bow cant while aligning it to the shot.
          const u=sin(m.bore),v=cos(m.bore),x=u*frame[0]+v*frame[2],
            y=u*frame[3]+v*frame[5],z=u*frame[6]+v*frame[8];
          const bank=Math.asin(max(-1,min(1,y/cos(a.rx))));
          const yaw=Math.atan2(sin(a.rx)*sin(bank),cos(bank))-Math.atan2(z,x);
          a.ry+=Math.atan2(sin(yaw-a.ry),cos(yaw-a.ry))*seat;
          a.rz+=(bank-a.rz)*seat;
        }
        a.x=.313+.018*load+.111*seat+.028*loose;
        a.y=.188+raise+.067*load+.118*seat+.19*liftArm-.021*loose;
        a.z=.598+.109*load+.19*seat+.039*cast-.014*stride;
        liftWrist(a,frame,.754-.038*run-.074*dash);
        gripPoint(a,b,-draw-.055*loose,0,0);
        b.x-=.102*loose;b.y+=.038*loose;
        break;
      }
      case 'crossbow':{
        const t=m?.shotFrame||60,seat=m?.gunSeat||0,kick=m?.gunKick||0;
        // A flat bolt rail, a braced foregrip and a winding lever, never a bow draw.
        a.draw=poseEase((t-3.98)/1.38)*(1-poseEase((t-5)/7.5));
        a.loaded=t<4.06||t>=12.5;
        a.x=.235;a.y=.154+raise+.039*load+.24*liftArm-.028*a.draw;
        a.z=.503+.024*run+.052*load-.041*kick+.032*cast+.11*dash;
        a.rx=.045+.049*run-.28*dash-.103*load;
        a.ry=-1.02+.163*load+.49*dash;
        a.rz=.172-.051*run-.117*load+.061*a.draw+.046*dash;
        liftWrist(a,frame,.54);
        if(seat>0){
          const u=sin(m.bore),v=cos(m.bore),x=u*frame[0]+v*frame[2],
            y=u*frame[3]+v*frame[5],z=u*frame[6]+v*frame[8];
          const yaw=Math.atan2(x,z);
          a.rx+=(Math.atan2(-y,Math.hypot(x,z))-a.rx)*seat;
          a.ry+=Math.atan2(sin(yaw-a.ry),cos(yaw-a.ry))*seat;
          a.rz*=1-seat;
          gripPoint(a,b,0,.115,-.272);
          a.x+=(.39-b.x)*seat;a.y+=(.24+.017*m.chest-b.y)*seat;
          a.z+=(.137+.032*m.chest-.026*kick-b.z)*seat;
        }
        gripPoint(a,b,0,.025,.418);break;
      }
      case 'lute':{
        // The fretting hand follows the neck, the other brushes the strings across the soundboard.
        a.x=.224+.034*run;a.y=.126+raise+.23*liftArm;a.z=.636+.033*cast+.092*dash;
        liftWrist(a,frame,.47);
        a.rx=.09+.14*strike+.12*cast;a.ry=.09;a.rz=1.2-.10*load+.04*backstroke;
        a.scale=.94;
        a.offX=.116*work-.087*load;a.offY=-.29-.025*strike;a.offZ=-.145;
        gripPoint(a,b,a.offX,a.offY+.904,a.offZ);break;
      }
      case 'book':{
        a.rx=.95-.32*cast-.203*load+.26*strike;a.ry=.04*work;a.rz=.021*flex;
        a.x=.305;a.y=.13+raise+.06*load+.03*strike+.5*liftArm;a.z=.476+.063*strike+.057*cast;
        a.offX=-.305;a.offY=-.27;a.offZ=.045;
        gripPoint(a,b,-.61,0,0);break;
      }
      case 'bamboo':{
        const seat=m?.gunSeat||0,kick=m?.gunKick||0;
        a.flash=m?.gunFlash||0;
        a.x=.259-.03*seat+.027*kick;
        a.y=.074+.42*raise+.023*load+.011*strike+.082*liftArm+.01*seat+.012*kick;
        a.z=.399+.017*run+.035*seat-.054*kick+.028*cast;
        a.rx=1.636+.051*run-.111*load-.39*dash;
        a.ry=-.973+.14*load;a.rz=0;
        levelWrist(a,frame,1.762,.384);
        if(seat>0){
          // Resolve the shot's world-space unit vector in the moving chest frame.
          const u=sin(m.bore),v=cos(m.bore),x=u*frame[0]+v*frame[2],
            y=u*frame[3]+v*frame[5],z=u*frame[6]+v*frame[8];
          const yaw=Math.atan2(x,z);
          a.rx+=(Math.atan2(Math.hypot(x,z),y)-a.rx)*seat;
          a.ry+=Math.atan2(sin(yaw-a.ry),cos(yaw-a.ry))*seat;
          // Seat the butt plate against the lower right pauldron; recoil
          // compresses the shoulder, not the distance between the two hands.
          gripPoint(a,b,0,-.294,-.147);
          a.x+=(.402+.014*kick-b.x)*seat;
          a.y+=(.236+.023*m.chest+.006*kick-b.y)*seat;
          a.z+=(.146+.031*m.chest-.025*kick-b.z)*seat;
        }
        gripPoint(a,b,0,.466,.018);break;
      }
      case 'brush':{
        // Write with the wrist. The third stroke dips towards the ink line.
        const pass=sign*(strike-.71*backstroke),last=combo===3;
        a.brush=pass-.32*load;a.ripple=m?.reduced?0:max(0,strike-.12*backstroke);
        a.x=.516-.145*pass+.065*load+.042*run;
        a.y=.206+raise+.134*load+.09*backstroke+.42*liftArm-.024*strike;
        a.z=.477+.198*strike+.119*cast-.026*stride;
        a.rx=1.806-.74*load+(last?.323:-.275)*strike-.251*backstroke+.13*tilt;
        a.ry=.054-.96*pass+.077*roll;
        a.rz=-.694+.754*pass-.106*run;
        a.scale=.885;a.offY=-.23;
        levelWrist(a,frame,2.005,.637);
        b.x=-.271-.135*strike;b.y=.271+raise+.037*load+.08*backstroke;
        b.z=.343+.136*load-.088*strike+.047*cast;break;
      }
      case 'staff':case 'crystal':{
        const crystal=kind==='crystal';
        a.x=.563+.06*work+.04*fan+.141*dash;
        a.y=.178+raise+.032*load+.068*strike+.76*liftArm;
        a.z=.235+.31*strike-.073*load+.64*impulse-.67*slack+.064*dash;
        a.rx=(crystal?.349:.145)+(crystal?.801:.96)*strike-.38*load+.18*backstroke+sway+.57*tilt-.54*dash;
        a.ry=(crystal?.311*sign:.17)*work+.082*fan;
        a.rz=(crystal?-.505:-.52)-.155*run-.079*roll+(crystal?.16*sign:.08)*strike;
        // The support paw is fitted after limiting the upper wrist.
        break;
      }
      case 'twin':case 'duals':{
        const left=kind==='duals'?!!p.dualLeft:combo===2;
        for(let i=0;i<2;i++){
          const h=i?a:b,side=i?1:-1,use=left?!i:!!i;
          const swing=use?strike:combo===3?.67*strike:.12*strike;
          h.x=side*(.481+.04*load-.18*swing+.10*fan);
          h.y=.164+raise+(i?.02:-.038)+.17*swing+.107*load+.58*liftArm;
          h.z=.28-side*.72*slack+.36*swing+.55*impulse-(use?.076:.036)*load-.06*backstroke;
          h.rx=(i?.62:1.026)+.957*swing-.48*load+side*sway+.44*tilt-.64*dash;
          h.ry=side*(.218-.85*swing+.15*backstroke);
          h.rz=side*(-.79+.47*swing-.19*dash);
          h.scale=kind==='twin'?.82:.94;
          if(kind==='duals'){
            const trail=(m?.reduced?.52:1)*(use?-load*.45:backstroke*.62-strike*.18);
            h.rx+=.33*trail-(i?.11:.23);h.ry+=side*(.18+.27*trail);
            h.rz+=side*(.11*trail-.052);
            h.z+=.13*trail+(use?.068:-.041);
            h.y+=(i?.06:-.024)+.06*trail;
          }
        }
        b.has=true;break;
      }
      case 'claw':
        a.x=.453-.124*strike;a.y+=.057+.058*strike;
        a.z=.478+.261*strike+.42*impulse-.076*load-.041*stride;
        a.rx=1.18+.31*strike+.31*tilt;a.ry=-.13-.27*strike;a.rz=-.32+.24*strike;
        b.y+=.155+.091*load;b.z+=.182-.081*strike;break;
      case 'buckler':
        a.x=.38-.158*strike;
        a.y=.005+raise+.065*load+.034*strike+.089*dash;
        a.z=.493+.23*strike+.047*cast-.025*stride;
        a.rx=.135+.24*strike;a.ry=.345-.34*strike;a.rz=-.23;
        a.scale=.93;b.y+=.102;b.z+=.092;break;
      case 'fan':{
        // The peacock fan pulls on beat three. Wind fans pull on beats one and two.
        const close=p.style?.fair?combo===3:combo!==3;
        const accent=max(strike,.55*cast),ready=.765-.205*run-.286*load;
        a.spread=max(.092,min(1,ready+((close?.079:1.09)-ready)*accent+.069*backstroke));
        a.x=.604+.054*load+.063*fan-.165*sign*work;
        a.y=.133+raise+.142*load+.108*strike+.43*liftArm;
        a.z=.421+.32*strike+.48*impulse-.032*stride+.164*dash;
        a.rx=.254+(close?.866:.562)*strike-.15*load+.39*tilt-.114*dash;
        a.ry=.175+.61*sign*strike+.074*cast+.395*dash;
        a.rz=-.915+.136*load+.417*sign*work-.15*run;
        a.scale=.843;
        b.x=-.331-.133*work;b.y+=.152+.119*load;b.z+=.106+.093*load;break;
      }
      case 'umbrella':
        a.x=.62-.082*strike;
        a.y=.20+raise+.091*load+.39*liftArm;
        a.z=.27+.255*strike+.09*cast-.041*stride;
        a.rx=-.12+.17*run+1.19*strike+.11*cast+.056*roll;
        a.ry=.092+.235*work;a.rz=-.63+.26*strike-.12*run;
        a.offY=.196;b.y+=.118;b.z+=.085;break;
      case 'lamp':
        a.x=.588+.037*work;a.y=.132+raise+.148*strike+.65*liftArm;
        a.z=.347+.214*strike+.58*impulse-.06*stride;
        a.rx=.124+.12*work-.076*roll+.14*cast;a.ry=.12+.19*work;a.rz=-.37-.102*stride;
        b.y+=.141;b.z+=.104;break;
      case 'disc':
        a.x+=.058*dash;a.y+=.019+.12*strike;a.z+=.195*strike-.11*load+.126*dash;
        a.rx=.54+1.11*strike+.48*tilt-.46*dash;a.ry=.24-.64*sign*strike;
        a.rz=-.87+.92*work-.11*run;a.scale=.91;b.y+=.07;break;
      case 'whip':
        a.rx=.84+.80*strike-.46*load+.59*tilt;a.ry=.19-.31*strike;
        a.rz=-1.13+.71*strike+.204*load;a.bend=.71-.67*strike+.23*load+.18*backstroke;
        a.z+=.19*strike-.07*load;a.y+=.105*strike+.13*load;b.y+=.073;b.z+=.08;break;
      default:{
        const stab=kind==='saber'&&combo===3;
        a.x+=.047*load-.066*strike+.067*sign*work+.018;
        a.y+=.122*strike+.15*load-.042*backstroke;
        a.z+=.28*strike-.115*load+.057*backstroke+.061;
        a.rx=(kind==='saber'?.68:.48)+(stab?1.03:1.19)*strike-.72*load+.21*backstroke+.6*tilt+sway-.74*dash;
        a.ry=.091-.12*load-(stab?.07:.51*sign)*strike;
        a.rz=(kind==='saber'?-.60:-.76)+.14*cast+.13*roll+.35*strike-.21*dash;
        b.z+=.104-.125*strike;b.y+=.065+.072*load;break;
      }
    }
    if(kind==='sword'||kind==='saber'||kind==='blade')levelWrist(a,frame,1.717,.514);
    else if(kind==='disc'||kind==='umbrella'||kind==='fan')levelWrist(a,frame,kind==='umbrella'?1.30:1.495,kind==='umbrella'?.633:kind==='fan'?.647:.552);
    else if(kind==='staff'||kind==='crystal'){
      levelWrist(a,frame,1.527,.512);
      shaftGrip(a,b,kind==='crystal'?.43:.39);
    }
    else if(kind==='twin'||kind==='duals'){
      levelWrist(a,frame,1.75,.47);levelWrist(b,frame,1.75,.47);
    }
  }
  // Limit the downstroke in world space, including the pitch of the chest
  // while braking, casting and dashing. Set both grips after correcting the shaft.
  function liftWrist(a,f,low){
    const short=low-(f[10]+f[1]*a.x+f[4]*a.y+f[7]*a.z);
    if(short<=0)return;
    a.x+=short*f[1];a.y+=short*f[4];a.z+=short*f[7];
  }
  function levelWrist(a,f,limit,low){
    const cap=limit+Math.atan2(f[1]*sin(a.ry)+f[7]*cos(a.ry),f[4]);
    if(a.rx>cap-.19)a.rx=cap-.19+.19*Math.tanh((a.rx-cap+.19)/.19);
    liftWrist(a,f,low);
  }
  function shaftGrip(a,b,distance){
    gripPoint(a,b,0,-distance,0);
  }
  function gripPoint(a,b,x,y,z){
    const u=cos(a.rx),v=sin(a.rx),w=cos(a.ry),q=sin(a.ry),c=cos(a.rz),s=sin(a.rz);
    const h=x*c-y*s,k=x*s+y*c,j=k*v+z*u;
    b.x=a.x+(w*h+q*j)*a.scale;
    b.y=a.y+(u*k-v*z)*a.scale;
    b.z=a.z+(w*j-q*h)*a.scale;
  }
  // Width, lead foot (+right), chest turn, forward lean, crouch, hip shift,
  // time to extension and end of the follow-through. Distance units are metres.
  const stances={
    sword:   [.214, .076,-.108,.055,.028,-.013,.115,.46],
    twin:    [.248,-.081, .18, .106,.062,-.017,.102,.36],
    hammer:  [.268,-.134, .25, .052,.075,-.022,.176,.62],
    maul:    [.284,-.164, .37, .14, .11, -.046,.213,.74],
    axe:     [.269, .154,-.205,.075,.068, .037,.147,.66],
    scythe:  [.248, .145,-.34, .095,.072, .018,.163,.55],
    spear:   [.244, .164,-.29, .082,.042, .027,.131,.37],
    bow:     [.242, .149,-.52, .045,.035, .024,.151,.35],
    crossbow:[.255,-.111, .31, .12, .067,-.022,.108,.39],
    bamboo:  [.29, -.159, .41, .105,.10, -.047,.164,.68],
    staff:   [.185,-.057, .12, -.055,.008, .034,.104,.42],
    crystal: [.214, .084,-.22, -.075,.015,-.029,.132,.52],
    fan:     [.205, .121,-.25, -.055,.015, .037,.124,.43],
    brush:   [.223,-.095, .28, .075,.03, -.025,.143,.49],
    disc:    [.239,-.114, .34, .055,.03, -.044,.112,.48],
    buckler: [.268, .155,-.32, .14, .085, .034,.162,.54],
    whip:    [.252,-.142, .26, .05, .035,-.022,.179,.57],
    lamp:    [.184, .042,-.13, -.09,.005, .033,.128,.34],
    saber:   [.212, .156,-.34, .09, .04, .032,.091,.35],
    duals:   [.267, .091,-.29, .16, .075, .021,.088,.295],
    claw:    [.28, .158,-.43, .18, .11, .042,.074,.29],
    book:    [.184,-.039, .12, -.05,.008,-.015,.136,.56],
    umbrella:[.216,-.076, .22, -.045,.025,-.037,.131,.62],
    lute:    [.205,-.081, .31, .034,.025, .021,.104,.396]
  };
  const stillFeet={leftRock:0,rightRock:0,dash:0,ltoe:0,rtoe:0,lx:-.189,rx:.189,
    lz:0,rz:0,ly:0,ry:0,extension:0,pelvis:0};
  // Sew the scarf in two continuous strips. The free end lags the knot and
  // splits into two tips. The stitched edges never slide across the fabric.
  const tailoring=new Map(),clothPatterns=new Map();
  function silk(tone){
    let piece=clothPatterns.get(tone);if(piece)return piece;
    const edge=mixDye(tone,'#380e34',.39),hot=mixDye(tone,'#ffe1b8',.26);
    const across=[-1,-.89,-.8,-.46,-.13,.16,.53,.79,.9,1];
    const along=[0,.10,.19,.28,.37,.46,.55,.64,.73,.8,.83,.86,.89,.94,1];
    const mesh=enamel(along.length-1,across.length-1,(u,v,j,i)=>{
      const base=i===0||i===9?edge:i===1?'#ffc068':i===8?'#ffd87a':i===4?hot:mixDye(edge,tone,.45+.52*sin(u*PI));
      return [0,0,0,(j===10||j===11)&&i>0&&i<9?i===4?light:gold:base];
    });
    piece={mesh,along,across};clothPatterns.set(tone,piece);return piece;
  }
  function pennant(g,coat,t,s,lag,run,pace,quiet,tone){
    const cloth=silk(tone),{mesh,along,across}=cloth,xyz=mesh.v;
    const phase=quiet?.27:3.44*t+s*1.46-.41*lag;
    let index=0;
    for(let j=0;j<along.length;j++){
      const u=along[j],p=u*u,angle=phase-u*3.8;
      const drift=.071*sin(angle)+.04*run*sin(pace-3.6*u),wave=p*(.117*sin(angle-.49)-.075*lag);
      const x=p*(.109*run-.07*s)+u*drift;
      const y=(s?.886:1.04)*u;
      const z=(s?-.07:.082)*sin(PI*u)+wave;
      const tw=.22*sin(angle+.63)+.23*u,ct=cos(tw),st=sin(tw);
      const width=(s?.081:.092)*(1-.17*u+.13*sin(PI*u));
      for(let i=0;i<across.length;i++){
        const v=across[i],crease=(1-v*v)*.022-.009*max(0,1-Math.abs(v-.25)*3);
        xyz[index++]=x+width*st*v+crease;
        xyz[index++]=y+(j===along.length-1?.108*Math.abs(v)-.063:0);
        xyz[index++]=z+width*ct*v;
      }
    }
    g.lacquer(mesh);
    if(coat===lunar){const k=xyz.length-56;star(g,xyz[k-1],xyz[k],xyz[k+1],.047,gold)}
  }
  function collar(coat){
    let patch=tailoring.get(coat);if(patch)return patch;
    const {ruby,red}=coat,hem=mixDye(red,'#461333',.52);
    const rows=[[.357,.346,hem],[.373,.368,'#feac4f'],[.381,.371,'#ffdc82'],[.385,.376,red],
      [.407,.395,ruby],[.438,.377,red],[.443,.366,hem],[.462,.394,red],
      [.498,.399,mixDye(ruby,'#ffe1ae',.16)],[.524,.365,ruby],[.538,.317,hem]];
    patch=enamel(rows.length-1,24,(u,v,j)=>{
      const [y,r,col]=rows[j],a=u*2*PI,skew=sin(a+.52),fold=.016*sin(a*3+v*2-.4);
      const depth=r+fold;
      return [depth*sin(a),y+.035*skew*(v-.9)+.022*sin(a*2+v*1.6),.968*depth*cos(a),
        mixDye(col,hem,.32*max(0,sin(a-.3))+.16*(1-cos(a)))];
    });tailoring.set(coat,patch);return patch;
  }
  const tails=new Map();
  function tailStrip(g,coat,n,final){
    let strip=tails.get(coat);
    if(!strip){
      strip=enamel(24,10,(u,v,j)=>{
        const q=j/3,i=Math.floor(q),side=cos(PI*2*u-.71),color=q>=6?coat.cream:(i%2?coat.stripe:coat.fur);
        return [0,0,0,mixDye(color,'#522036',.16*(1-side))];
      });tails.set(coat,strip);
    }
    // Cross sections follow the existing seven joints and share their seams.
    const m=g.m,v=strip.v;
    for(let j=0;j<(final?7:3);j++){
      const u=n+j/3,tip=final&&j>=3,depth=tip?.156+.084*sin((j-3)*PI/6):.052*j;
      const r=(.066+.029*sin(u*.32))*(tip?cos((j-3)*PI/6):1);
      let ix=(n*3+j)*33;
      for(let k=0;k<=10;k++){
        const x=r*sin(PI*k/5),z=r*cos(PI*k/5);
        for(let i=0;i<3;i++)v[ix++]=m[9+i]+x*m[i]+depth*m[i+3]+z*m[i+6];
      }
    }
    if(final){
      const saved=g.m;g.m=g.stack[0];g.lacquer(strip);g.m=saved;
    }
  }
  function pawClasp(g,size,base,stone){
    g.push(0,0,0,PI/2,0,0,size);
    g.tube(0,0,0,.104,.124,.047,'#70332a',8);
    g.tube(0,.026,0,.132,.113,.045,base,8);
    g.tube(0,.053,0,.099,.089,.027,stone,8);
    g.pop();
    g.push(0,0,.069*size,0,0,0,size);
    g.ball(0,-.025,0,.047,.035,.013,light,8,4);
    for(let j=-1;j<=1;j++)g.ball(j*.046,.037-.017*j*j,0,.017,.022,.011,light,7,3);
    g.pop();
  }
  function lamellar(g,coat,sea,teal){
    for(let s=-1;s<=1;s+=2){
      g.push(.178*s,.229,.255,0,.637*s,.339*s);
      g.box(0,.012,-.003,.067,.234,.029,teal);
      g.box(0,.012,.016,.043,.231,.014,sea);
      g.box(-s*.025,.009,.025,.009,.224,.01,'#ffcc79');
      for(let i=-1;i<=1;i++)g.ball(0,i*.076,.033,.012,.012,.011,light,6,3);
      g.pop();
      // Overlapping lower skirt plates. Each facet repeats on the rear.
      for(let j=-1;j<=1;j++){
        g.push(0,0,0,0,s*(1.37+j*.78));
        g.push(0,-.015,.317,-.21,0,.11*s);
        g.box(0,.004,0,.223,.148,.032,teal);
        g.box(0,.003,.019,.195,.133,.017,sea);
        g.box(0,-.047,.031,.161,.012,.008,gold);
        for(let k=-1;k<=1;k+=2)g.ball(.075*k,.04,.032,.012,.012,.009,'#edb758',6,3);
        g.pop();g.pop();
      }
    }
    if(coat===dawn){g.push(0,.291,.319);pawClasp(g,.94,gold,'#155361');g.pop()}
  }
  function hero(g,p,t,run=0,lounge=null){
    const coat=p.skin==='pilot'?pilot:p.skin==='courier'?courier:p.skin==='festival'?festival:p.skin==='jade'?jade:p.skin==='lunar'?lunar:dawn;
    const {fur,stripe,cream,teal,red,ruby}=coat;
    const crown=p.armor==='crown',chain=p.armor==='chain';
    const ids=p.kitIds||p.gearIds,weaponId=equippedVisual(p,'weapon');
    const form=globalThis.TamGioi?.weaponForm?.(weaponId,p.style)||p.style?.family||p.weapon;
    const stance=stances[form]||stances.sword;
    const braced=form==='hammer'||form==='axe'||form==='maul'||form==='scythe';
    const sight=form==='bow'||form==='crossbow'||form==='bamboo';
    const armorTone=gearTone[ids?.armor||p.armor],bootsTone=gearTone[ids?.boot||p.boot],
          trouser=gearTone[ids?.pants||p.pants],band=gearTone[ids?.ring||p.ring],
          wristTone=gearTone[ids?.glove||p.glove],capeTone=gearTone[ids?.cape],hatTone=gearTone[ids?.helm];
    const sea=armorTone?.[1]||(crown?'#17b886':chain?'#df4840':coat.sea);
    const m=lounge||p.motion,quiet=!!m?.reduced,bank=quiet?0:m?.bank||0,lag=quiet?0:m?.lag||0;
    const phase=m?.phase??t*13.4,hit=m?.hurt??(p.hit||0)/.18,dash=m?.dash??+!!p.dashing;
    const combo=p.combo||1,cast=m?.cast??sin((p.cast||0)*PI),prep=m?.prep||0,brake=m?.brake||0;
    const strike=m?.swing??(p.swing?1-p.swing:0);
    const staff=['staff','crystal','brush'].includes(form);
    const heavy=['hammer','maul','axe','bamboo'].includes(form);
    // A sharp extension, a weighted follow-through, then a smooth return.
    const contact=stance[6],sign=combo===2?-1:1;
    const extension=strike<=contact?poseEase(strike/contact):1-poseEase((strike-contact)/(1-contact));
    const carry=stance[7];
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
    const ready=(1-poseEase(run*2.4))*(1-dash)*(1-.76*slash)*(1-.74*cast);
    const shift=weight-.035*bank+(lounge?.shift||0)+stance[5]*ready;
    // The torso leads a turn while a cut travels through the shoulder and
    // elbow. Keep the weapon's arc distinct from the player's travel heading.
    const steer=m?.steer||0,heading=m?.heading||0;
    const lead=(m?.lead||0)*(1-.76*steer)+.66*steer*heading;
    // A turning strike travels through the waist, shoulders, wrist and neck.
    // The boots stay in their planted frame even when the hit is behind us.
    const back=sight?0:m?.strikeTurn||0,overShoulder=Math.abs(back)/2.69;
    const cut=(.56*sweep+finisher-.31*load*sign)*(1-.78*overShoulder);
    const seat=sight?m?.gunSeat||0:0,bias=form==='bow'?-.96:form==='crossbow'?.53:.59;
    const turn=lead+stance[2]*ready+(.096*chest+.075*counter-.14*lag)*(1-.47*steer)
      +cut*(1-.38*steer)+cast*.29+aim+twist+(lounge?.pivot||0);
    const brace=seat*(seat?m.bore+bias-m.yaw-turn-.61*back-.063*chest:0);
    const tilt=(1-.77*seat)*(stance[3]*ready+(braced?.061:sight?.034:0)*run+.19*run+.141*drive+.478*dash-.35*recoil+.15*settle-(heavy?.26:.13)*load+(heavy?.23:.115)*slash-.13*brake+.29*reachArm-.088*gather+(lounge?.lean||0))-.06*(m?.gunKick||0);
    const lower=stance[4]*(1-.55*run)*(1-dash)+(m?.cushion||0)+max(m?.hipDrop||0,.067*dash+.046*load+.034*brake+.022*recoil+contactDrop);
    const bob=air-lower-.024*rebound+(quiet?0:(m?.stepLift||0)*.21);
    const accent=gearTone[ids?.skill]?.[0]||(coat!==dawn?coat.gem:p.skill==='fire'?'#ff7029':p.skill==='ice'?'#85cbff':aqua);
    g.push(0,0,0);
    for(let s=-1;s<=1;s+=2){
      if(m||!run)plantedBoot(g,s,m||stillFeet,bootsTone?.[1]||teal,bootsTone?.[0]||gold,lower,shift,trouser,lounge||!m?stance:null);
      else boots(g,s,phase,run,bootsTone?.[1]||teal,bootsTone?.[0]||gold,dash,bank,trouser);
    }
    const idle=lounge?-.67*shift:quiet?0:.032*sin(t*2)*(1-run);
    const attention=quiet?0:max(0,1-run*2.3-(dash+hit+prep+slash+cast)*1.2);
    const look=lounge?lounge.look:attention*.145*poseEase((sin(t*.76)-.55)*2.24);
    g.push(shift,.49+bob+(m?.extension||0),.097*slash-.105*recoil+.041*settle+.024*drive,tilt-.058*thrust,turn-.17*pelvis-.28*twist+.22*back+.49*brace,idle+recoil*.135-.134*bank-weight*.51-.021*hipRoll);
    // Đuôi uốn theo từng đốt, hạ thấp khi lướt.
    g.push(-.109,.024,-.182,-1.88+(quiet?0:.14*sin(t*3))-.42*dash,1.19+(quiet?0:.17*sin(t*2.6))-.72*travel-.44*cloth-.72*aim-.20*back-.31*twist+.35*drag+.22*(m?.tip||0)+(lounge?.tail||0),.40);
    for(let n=0;n<7;n++){
      g.push(0,n ? .156 : 0,0,.286-dash*.19-.066*run,.043+.017*cloth*n+.035*hipRoll-.028*(m?.tip||0),
        (quiet?0:.055*cos(t*2.46-.41*n))+.039*run*sin(phase-.55*n)+.026*elbow);
      if(g.closeup)tailStrip(g,coat,n,n===6);
      else g.tube(0,.08,0,.075,.085,.185,n===6?cream:n%2?stripe:fur,7);
    }
    if(!g.closeup)g.ball(0,.157,0,.082,.087,.082,cream,7,4);
    for(let n=0;n<8;n++)g.pop();
    // The belt follows the hips. Shoulder armour, scarf and arms follow the chest.
    g.push(0,.096,0,.079*thrust-.049*returning,.17*pelvis+.28*twist+.063*chest+.39*back+.51*brace,.052*hipRoll);
    g.push(0,-.096,0);
    g.tube(0,.212,0,.288,.328,.469,teal,10);
    for(let i=0;i<3;i++){
      const r=.342-i*.012;
      g.tube(0,-.012+i*.134,0,r,r-.035,.138,i===0&&trouser?trouser[1]:sea,10);
      g.tube(0,-.075+i*.134,0,r+.003,r,.025,i===0?(trouser?.[0]||gold):teal,10);
    }
    g.pop();g.pop();
    g.tube(0,.084,0,.343,.331,.074,gearTone[ids?.belt]?.[1]||'#53233a',10);
    g.box(0,.085,.31,.141,.111,.089,gold);
    if(g.closeup){
      g.box(0,.085,.356,.115,.082,.009,'#8c4530');
      g.ball(0,.071,.366,.031,.021,.009,light,7,3);
      for(let j=-1;j<=1;j++)g.ball(j*.028,.10+(j===0?.011:0),.366,.009,.012,.007,light,5,3);
      lamellar(g,coat,sea,teal);
    }
    g.push(0,.096,0,.079*thrust-.049*returning,.17*pelvis+.28*twist+.063*chest+.39*back+.51*brace,.052*hipRoll);
    g.push(0,-.096,0);
    if(!g.closeup||coat!==dawn||ids?.armor!=='armor'){
      jewel(g,0,.285,.312,.116,.261,gold);
      jewel(g,0,.285,.389,.07,.171,armorTone?.[0]||(crown?'#8dffd2':chain?'#ff672a':accent));
    }
    if(ids?.armor==='duskcarapace'){
      star(g,0,.261,.36,.18,gold);g.ball(0,.264,.404,.083,.086,.042,ink,8,4);
    }else if(ids?.armor==='armor1'){
      g.push(0,.263,.335,PI/2);g.tube(0,0,0,.146,.133,.083,gold,6);g.tube(0,.064,0,.111,.088,.06,'#176551',6);g.pop();
    }else if(crown||chain){
      for(let s=-1;s<=1;s+=2){
        g.push(.168*s,.219,.254,0,s*.56,s*.44);
        g.box(0,0,0,.059,.28,.034,crown?gold:'#ffb480');g.pop();
      }
    }
    for(let s=-1;s<=1;s+=2){
      g.push(s*.32,.372+.023*s*chest+.053*restReach,.031*s*chest,(.38*arms*(1-.65*cast)-.46*reachArm+.19*gather)*s,-.19*s,-s*.362);
      g.tube(0,-.087,0,.111,.127,.286,teal,7);
      g.tube(0,0,0,.174,.12,.145,sea,7);
      g.tube(0,-.077,0,.176,.172,.045,gold,g.closeup?11:7);
      if(g.closeup){
        g.ball(0,.027,0,.164,.105,.155,sea,12,6);
        g.tube(0,.036,0,.176,.159,.029,'#ffd477',12);
        g.ball(.058*s,-.021,.151,.039,.039,.019,gold,9,4);
        g.ball(.058*s,-.021,.168,.023,.023,.011,coat.gem,7,4);
      }
      if(ids?.armor==='armor0'||ids?.armor==='armor2'||ids?.armor==='iceguard'){
        const crystal=ids.armor==='iceguard';
        for(let j=0;j<3;j++){
          g.push(s*(.072+j*.047),.043-j*.041,.031,0,0,-s*(.93+.31*j));
          jewel(g,0,.09,0,.073,.267,j===1?sea:armorTone[0]);g.pop();
        }
        if(crystal)star(g,0,.036,.157,.104,white);
      }else if(ids?.armor==='armor3'){
        g.ball(.063*s,.043,.083,.145,.154,.138,'#f43119',7,4);
        g.tube(.063*s,.045,.083,.147,.147,.033,gold,7);
      }else if(crown||chain){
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
    // Distal accents keep the planted feet and target turn untouched.
    wield(form,p,m,run,air,arms,slash,rebound,windup,cast,dash,reachArm,fan,restReach,g.m);
    for(let s=-1;s<=1;s+=2){
      const main=s>0,h=main?handR:handL;
      const {x,y,z}=h;
      // Shoulder and wrist stay clear of the torso. The elbow folds out
      // and back on recovery, then straightens as the weapon extends.
      const reach=poseEase((z-.22)/.46),fold=1-reach;
      const drawing=form==='bow'&&!main?seat:0;
      const ex=(x+s*.357)*.5+s*(.044+.085*fold+.071*gather+.052*restReach+.044*returning+.157*drawing);
      const ey=(y+.317)*.5-.155*fold+.039*elbow*s-.037*returning+.036*thrust+.128*drawing;
      const ez=z*.47-.115*fold+.044*chest*s-.065*gather-.116*drawing;
      link(g,s*.357,.317,0,ex,ey,ez,.108,teal);
      link(g,ex,ey,ez,x,y,z,.103,wristTone?.[1]||sea);
      const palm=main?(1.08-.24*steer)*(1-.7*overShoulder)*sweep+.24*back:0;
      g.push(x,y,z,0,palm);
      g.ball(0,0,0,.118,.129,.113,wristTone?.[1]||cream,g.closeup?13:8,g.closeup?8:4);
      if(g.closeup){
        for(let j=-1;j<=1;j++)g.ball(j*.054,.019,.073-.009*j*j,.047,.075,.05,wristTone?.[1]||cream,9,5);
        g.ball(-s*.075,.04,.068,.057,.065,.054,wristTone?.[1]||cream,10,5);
        g.tube(0,-.070,-.045,.131,.138,.039,wristTone?.[0]||gold,10);
      }
      g.tube(0,-.03,-.045,.126,.112,.135,wristTone?.[1]||teal,8);
      if(wristTone){
        g.tube(0,-.08,-.045,.127,.129,.042,wristTone[0],7);
        jewel(g,s*.033,.022,.102,.052,.127,wristTone[0]);
        if(g.closeup){
          for(let j=-1;j<=1;j++)g.tube(s*.06+j*.045,-.054,.066,.012,.027,.083,gold,5);
        }
      }
      if(!main&&band){
        g.tube(0,-.013,-.012,.137,.137,.056,gold,8);
        jewel(g,-.063,-.009,.119,.084,.171,gold);
        jewel(g,-.063,-.009,.156,.068,.141,band[1]);
        jewel(g,-.063,.014,.183,.039,.072,band[0]);
      }
      if(main||h.has){
        // Wrist yaw carries the fist. Subtracting it here keeps both grips on one shared axis.
        g.push(0,0,0,h.rx,h.ry-palm,h.rz,h.scale);
        g.push(h.offX,h.offY,h.offZ);
        relic(g,main?p.weapon:'blade',quiet?0:t,weaponId,h);
        g.pop();g.pop();
      }
      g.pop();
    }
    if(g.closeup)g.lacquer(collar(coat));
    else {
      g.tube(0,.451,0,.344,.377,.153,red,10);
      g.tube(0,.492,0,.38,.351,.072,ruby,10);
      g.tube(0,.393,0,.354,.358,.025,'#ffb557',10);
    }
    g.ball(-.289,.44,-.177,.142,.116,.133,ruby,g.closeup?14:7,g.closeup?8:4);
    for(let s=0;s<2;s++){
      g.push(-.281,.46,-.194,-1.371+.267*s+.25*travel,1.391-.348*s-.62*travel-.39*cloth,0);
      const tone=capeTone?.[s]||(s?red:ruby);
      if(g.closeup)pennant(g,coat,t,s,cloth,run,phase,quiet,tone);
      else{
        for(let j=0;j<5;j++){
          g.push(0,j?.19:0,0,(quiet?0:.074*sin(4*t-.74*j+s))+.05*run*sin(phase-.8*j),j?.052-.039*cloth:0,quiet?0:.074*cos(4*t-.6*j+s));
          g.box(0,.096,0,.049,.207,.178-.011*j,tone);
          if(j===4){g.box(0,.187,0,.051,.023,.136,'#ffc470');g.tri([-.025,.176,-.065],[-.025,.186,.066],[-.024,.242,.048],tone)}
          if(coat===lunar&&j===4)star(g,0,.171,.077,.069,gold);
          if(j===3)g.box(0,.14,0,.054,.032,.149,gold);
        }
        for(let n=0;n<5;n++)g.pop();
      }
      g.pop();
    }
    // Counter-rotate the neck against the chest, so a long combo cannot
    // pin the face to the previous target. The moving head leads the hips.
    const gaze=m?.lookAt||0;
    const restYaw=look-turn*.37-stance[2]*ready*.26+.215*bank+.54*gaze-.42*twist-.132*chest;
    const movingYaw=max(-.74,min(.74,heading-.84*turn+.08*bank+.35*gaze-.06*chest));
    const neck=(1-seat)*max(-1.17,min(1.17,restYaw+(movingYaw-restYaw)*steer+.39*back))-bias*seat;
    g.push(0,.911,.033,-.128-.57*tilt+(quiet?0:.017*sin(t*2.5))+.94*nod+(lounge?.glanceDown||0)-.064*thrust+.039*returning,(quiet?0:.034*cos(t*1.56))+neck,(quiet?0:-.028*sin(t*1.38))-look*.39+.096*lag+.044*hipRoll);
    face(g,t,hit,cast,coat,attention,(m?.ear||0)+(quiet?0:1.28*nod+.077*lagArm)+(lounge?.restEar||0),lounge?.blink);
    if(coat!==dawn)headpiece(g,quiet?0:t,coat,lag);
    else if(hatTone){
      g.tube(0,.355,0,.512,.464,.087,hatTone[1],11);
      for(const s of [-1,1])link(g,0,.362,.49,.314*s,.433,.327,.025,hatTone[0]);
      jewel(g,0,.38,.508,.067,.139,hatTone[0]);
    }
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
  // The helmet, face and carried weapon share the same bones and attack timing
  // as the original rig. Large masses stay legible in an angled 30 px view.
  function kilnHead(g,wind,hot,steel,trim,eye){
    const coal='#351e31',cinder='#b33820',glow=wind>.56?'#fff197':'#ff922b';
    g.box(0,.02,-.015,.81,.56,.69,steel);
    g.tube(0,.265,0,.522,.383,.189,coal,8);
    g.tube(0,.34,0,.393,.36,.056,trim,8);
    g.box(0,-.002,.35,.698,.285,.103,'#201327');
    g.box(0,-.201,.289,.595,.157,.249,cinder);
    g.box(0,-.277,.303,.639,.122,.243,coal);
    g.box(0,-.069,.415,.097,.217,.066,hot);
    for(const s of [-1,1]){
      g.push(.22*s,.103,.405,0,.16*s,.25*s);
      g.box(0,0,0,.413,.092,.097,trim);
      g.box(-s*.044,-.092,0,.187,.072,.046,glow);
      g.box(-s*.044,-.092,.025,.09,.048,.025,eye);g.pop();
      g.push(s*.392,-.036,.044,0,0,.14*s);
      g.box(0,0,0,.174,.469,.59,coal);
      g.box(-.009*s,-.181,0,.193,.045,.615,cinder);
      g.box(0,.085,.288,.18,.044,.062,hot);g.pop();
      g.push(s*.388,.22,.237,0,0,-.8*s);
      g.tube(0,.115,0,.133,.061,.249,trim,5);
      g.tube(0,.27,0,.066,0,.148,light,5);g.pop();
      g.push(s*.228,-.155,.398,.24,0,-s*.29);
      g.tube(0,0,0,.07,0,.195,cream,5);g.pop();
    }
    for(let i=-1;i<=1;i++){
      const h=(i?.29:.46)+wind*(i?.13:.19);
      g.push(i*.164,.344,-.013,-.32,0,-.34*i+.08);
      g.tube(0,h*.43,0,.151,.084,h*.91,hot,6);
      g.push(0,h*.81,0,.09,0,.35);g.tube(0,h*.23,0,.106,0,h*.62,glow,5);g.pop();
      g.tube(0,h*.26,.091,.093,0,h*.7,'#ffdb47',5);g.pop();
    }
  }
  function frostHead(g,wind,eye){
    const hair='#d5eeff',snow='#fffaff',blue='#64c5fd',shade='#6057b8';
    g.ball(0,.018,-.025,.483,.409,.392,hair,12,7);
    g.ball(0,.006,.118,.427,.336,.331,'#4d3b99',12,7);
    g.ball(0,-.147,.223,.362,.189,.244,'#b7b5ee',10,5);
    for(const side of [-1,1]){
      g.push(0,-.009,0,0,0,0,.87);
      ear(g,side,hair,shade,-.23);g.pop();
      g.push(.175*side,.023,.398,0,.37*side,.32*side);
      g.ball(0,0,0,.17,.086,.061,'#151531',8,4);
      g.ball(0,-.012,.035,.139,.056+wind*.018,.044,'#76faff',8,4);
      g.ball(-.022*side,-.009,.077,.019,.047,.012,'#183966',6,3);
      g.tri([side*.076,.02,.049],[side*.255,.111,.005],[side*.138,-.03,.026],black);
      g.tri([-.14*side,.092,.008],[.154*side,.162,-.01],[.071*side,.083,.008],snow);g.pop();
      // Curled cheek tufts and flowing locks, clear of the crown in profile.
      g.push(.366*side,.109,.084,.047,.24*side,-.48*side);
      g.tube(0,-.193,0,.063,.138,.58,hair,6);
      g.tube(0,-.464,0,.01,.084,.205,blue,6);g.pop();
      g.tri([.268*side,-.117,.39],[.543*side,-.069,.09],[.321*side,-.227,.242],snow);
      g.tri([.037*side,.2,.374],[.45*side,.121,.163],[.245*side,.355,.22],hair);
      g.tri([.134*side,-.199,.461],[.098*side,-.251,.438],[.071*side,-.187,.474],snow);
    }
    g.ball(0,-.177,.449,.105,.05,.033,'#42143e',8,4);
    g.ball(0,-.091,.472,.051,.032,.024,'#7a2b70',6,3);
    g.tube(0,.294,0,.359,.367,.063,'#609deb',10);
    for(let i=-2;i<=2;i++){
      g.push(i*.118,.278,.044,-.05,0,-.31*i);
      const h=.451-.084*Math.abs(i);
      jewel(g,0,h*.53,0,.097,h,i%2?blue:eye);g.pop();
    }
    jewel(g,0,.251,.349,.094,.261,'#69eeff');
  }
  function forgeHammer(g,trim,hot){
    g.push(0,.03,.077,.49,.13,-.68);
    g.tube(0,.199,0,.053,.059,.87,'#59354a',6);
    g.tube(0,.44,0,.092,.085,.106,trim,6);
    g.box(0,.697,0,.72,.423,.403,'#3a283c');
    for(const d of [-1,1]){
      g.box(d*.34,.697,0,.123,.489,.471,'#70404a');
      g.box(d*.26,.697,0,.046,.452,.434,hot);
    }
    g.push(0,.695,.218,0,0,PI/4);
    g.box(0,0,0,.227,.227,.047,trim);g.box(0,0,.026,.147,.147,.038,hot);
    g.pop();g.pop();
  }
  function mask(g,boss,brute,archer,map,body,high,plate,trim,eye,wind){
    if(boss&&map===1)return kilnHead(g,wind,high,plate,trim,eye);
    if(boss&&map===2)return frostHead(g,wind,eye);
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
      // The general wears a gilt eclipse disk and a winged lacquer helmet.
      g.push(0,.051,-.31,PI/2);
      g.ring(0,0,0,.625,.076,gold,0,PI*2,28);
      g.ring(0,.006,0,.58,.021,light,0,PI*2,28);g.pop();
      g.tube(0,.187,-.042,.476,.418,.083,red,9);
      g.ball(0,-.069,.407,.12,.071,.071,'#d83335',8,4);
      for(const s of [-1,1]){
        g.push(s*.396,.074,.009,.033,0,-s*.09);
        g.tri([0,.15,-.24],[s*.328,.092,-.08],[s*.056,-.183,.25],red);
        g.tri([s*.056,-.183,.25],[s*.328,.092,-.08],[s*.299,.025,-.064],trim);
        g.pop();
      }
    }
  }

  // A cap and a crest seen from above carry the local motif. The shared
  // body, reach, flinch colour and wind-up remain recognisable on every island.
  const jelly=['#8546cf','#722943','#4544a8','#862750'];
  function jellyCrest(g,map,pulse){
    g.push(0,.6+pulse,-.046);
    if(map===0){
      for(let j=0;j<5;j++){
        g.push(0,0,0,0,j*1.257);
        g.tri([0,0,0],[-.125,.04,.201],[0,.126,.287],'#ff77a2');
        g.tri([0,0,0],[0,.126,.287],[.125,.04,.201],'#ffdfdb');g.pop();
      }
      g.tube(0,.086,0,.103,.081,.09,'#ffdd4e',6);
    }else if(map===1){
      g.tube(0,.018,0,.279,.178,.188,'#402442',6);
      for(let j=-1;j<=1;j++){
        g.push(.134*j,.069,-.02,0,0,-j*.35);
        g.tube(0,.091,0,.13,0,j?.29:.48,j?'#ff6824':'#ffe258',4);g.pop();
      }
    }else if(map===2){
      for(let j=-1;j<=1;j++){
        g.push(.145*j,.078,0,0,.42,-j*.59);
        g.tube(0,.082,0,.119,.011,j?.298:.416,j?'#50dbff':'#dcfcff',4);g.pop();
      }
      g.tube(0,0,0,.255,.231,.064,'#b0fbff',6);
    }else{
      g.tube(0,0,0,.206,.173,.121,'#ec873b',6);
      g.tube(0,.079,0,.214,.197,.063,'#ffe98b',7);
      g.push(0,.191,0,PI/2);
      g.ring(0,0,0,.138,.051,'#ffca51',0,PI*2,8);g.pop();
      for(const side of [-1,1]){
        g.tri([side*.155,.029,0],[side*.42,.195,-.088],[side*.329,-.089,.017],'#ff5465');
        g.tri([side*.155,.029,0],[side*.231,.014,.013],[side*.42,.195,-.088],'#ffdc77');
      }
    }
    g.pop();
  }
  function blob(g,e,t,run,map){
    const m=e.motion,wind=e.wind||0,hit=m?.hurt??(e.hit||0)/.18;
    const hop=Math.abs(sin(m?.phase??t*7))*run*(m?.reduced?.58:1),bank=m?.reduced?0:m?.bank||0;
    const lunge=sin(PI*(m?.swing??(e.swing||0)));
    const pulse=(m?.reduced?0:.04*sin(t*5))+.105*hop-.089*hit-.09*wind-.056*lunge-.035*(m?.brake||0);
    const main=e.slow?'#55b4ff':hit>.6?'#fff2f4':e.elite?'#ee5273':jelly[map]||jelly[0];
    g.push(0,.219+.22*hop+pulse,.177*lunge-.085*hit,.1*run+.168*lunge-.217*hit,0,
      (m?.reduced?0:.075*cos(t*5))-.20*bank,e.elite?1.21:1);
    g.ball(0,.15,0,.567-pulse,.479+pulse,.499-pulse,main,10,6);
    for(let s=-1;s<=1;s+=2){
      g.ball(.319*s,-.077,.071,.28,.16,.415,main,7,4);
      g.push(.176*s,.203,.441-pulse,0,.287*s,.32*s);
      g.ball(0,0,0,.069,.115,.051,ink,6,4);
      g.ball(-.018,.041,.042,.025,.032,.016,white,5,3);
      g.pop();
      if(map===0){
        g.push(0,.56+pulse,0,0,0,1.28*s);
        g.ball(0,.208,0,.065,.197,.102,s>0?'#80e859':'#44bc65',5,3);g.pop();
      }
    }
    jellyCrest(g,map,pulse);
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
  // Creases stay solid from behind. Each strip has a lit fold and a darker
  // return, so the counter cue still reads when particles are switched off.
  function lionRibbon(g,s,furl,fall,flutter){
    g.push(s*(.81+.136*fall),.326,-.164,-1.74+.214*flutter+.31*furl-1.19*fall,s*.25,-s*(.77-.46*fall));
    for(let j=0;j<4;j++){
      g.push(0,j?.319:0,0,.181-.079*fall+.068*flutter,0,s*(.092*flutter+.069*fall));
      const a=j===3?.035:.124;
      g.tri([-.125,0,0],[0,0,.037],[-a,.335,0],fall>.42?'#47f5c3':'#e73c32');
      g.tri([0,0,.037],[-a,.335,0],[0,.335,.038],fall>.42?'#47f5c3':'#e73c32');
      g.tri([0,0,.037],[.125,0,0],[0,.335,.038],fall>.42?'#137b83':'#9c2042');
      g.tri([.125,0,0],[a,.335,0],[0,.335,.038],fall>.42?'#137b83':'#9c2042');
      g.tri([-.124,.02,.006],[.124,.019,.006],[0,.087,.054],light);
    }
    for(let n=0;n<5;n++)g.pop();
  }
  function paperLion(g,e,t,run,counter=0,reduce=false){
    const m=e.motion,phase=m?.phase??t*7.6,quiet=reduce||m?.reduced;
    const blow=e.plan?.name==='blackout'||e.plan?.name==='dim';
    const puff=m?.breath??(blow?poseEase((e.wind-.08)/.77):0);
    const fall=m?.bowed??(counter>0?1:0);
    if(quiet)t=0;
    const stride=sin(phase)*run,step=Math.abs(stride),bank=m?.bank||0,lag=m?.lag||0;
    const hit=m?.hurt??(e.hit||0)/.18,wind=e.wind||0;
    const swing=m?.swing??(e.swing?1-e.swing:0),snap=sin(PI*Math.pow(swing,.59));
    const spring=quiet?0:.071*cos(2*phase)*run+.047*sin(3.34*t);
    const lift=wind*.47-snap*.23-.073*fall,bodyY=1.03+spring+.073*step+.39*lift;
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
    for(let s=-1;s<=1;s+=2)lionRibbon(g,s,puff,fall,quiet?0:sin(t*4.6+s)*.49+step*.46);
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
    g.push(0,.792+.184*wind-.161*snap-.253*fall,.542+.206*snap-.076*hit-.116*puff,
      -.34-.24*wind+.46*snap+.069*step+.37*fall,-.211*stride,-.072*sin(t*3)-.16*hit+.139*fall);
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
    // A folded horn instead of a smooth cone. The ridge shifts towards the
    // brow before the inhalation ends. It remains visible from every azimuth.
    const peak=[0,1.225,-.127-.096*puff];
    for(let j=0;j<8;j++){
      const u=j*PI/4,v=u+PI/4;
      const a=[.17*sin(u),.555,.17*cos(u)],b=[.17*sin(v),.555,.17*cos(v)];
      const ridge=[.113*sin(u+.39),.833,-.036+.113*cos(u+.39)];
      g.tri(a,b,ridge,j%2?gold:paper);
      g.tri(a,ridge,peak,j%2?paper:'#e4902d');
      g.tri(b,ridge,peak,wind>.64?jade:light);
    }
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
    g.push(0,-.469,.449,.059+.41*wind+.28*snap-.296*puff+.092*fall);
    g.ball(0,-.169,.348,.693,.242,.404,coat,9,5);
    g.ball(0,-.052,.378,.607,.176,.372,dark,9,5);
    g.ball(0,-.101,.623,.327,.094,.16,ruby,8,4);
    for(let j=-2;j<=2;j++){
      g.push(.191*j,-.297,.423,.27+.155*sin(t*4+j),0,PI+.185*j);
      fold(g,.738-.143*Math.abs(j),.156,paper,gold);g.pop();
    }
    g.pop();
    for(const s of [-1,1]){
      g.ball((.279+.107*puff)*s,-.268,.885+.065*puff,.409+.136*puff,.246+.144*puff,.29+.067*puff,paper,9,5);
      if(puff>.03){
        const x=(.526+.19*puff)*s;
        g.tri([x,-.19,1.137],[x+.154*s*puff,-.315,1.082],[x,-.42,1.139],gold);
        g.tri([x,-.19,1.137],[x,-.42,1.139],[x-.114*s,-.314,1.29],light);
      }
      g.tube(s*.363,-.514,.997,0,.114,.28,light,5);
      g.push((.409+.157*puff)*s,-.316,1.03+.146*puff,.082,-s*.422,-s*(1.41-.305*puff));
      fold(g,.811,.112,gold,light);g.pop();
    }
    g.ball(0,-.168,1.089,.269,.164,.189,pine,9,5);
    g.ball(-.066,-.103,1.217,.086,.043,.041,jade,6,3);
    g.pop();g.pop();
  }
  function foe(g,e,t,run=0,map=0,counter=0,reduced=false){
    t+=(e.id||0)*.733;
    run=e.motion?.run??run;
    if(e.dummy){
      g.tube(0,.75,0,.12,.105,1.48,'#835339',7);
      g.tube(0,.12,0,.56,.44,.19,'#694338',8);
      g.push(0,1.33,0,Math.PI/2+(e.hit||0),.72);
      for(let i=0;i<5;i++)g.tube(0,i*.034,0,.72-i*.14,.72-i*.14,.08,i%2?'#ffefd0':i===4?'#e34325':'#a73426',16);
      g.pop();return;
    }
    if(map===3&&e.type==='boss'){paperLion(g,e,t,run,counter,reduced);return}
    if(e.type==='slime'){blob(g,e,t,run,map);return}
    const foeHit=e.motion?.hurt??min(1,(e.hit||0)/.18),swing=e.motion?.swing??(e.swing?1-e.swing:0);
    if(e.type==='spider'){
      const phase=t*8.8+(e.id||0),lift=.055*Math.max(0,Math.sin(phase*2));
      g.push(0,.12+lift,0,0,0,0,1.03);
      for(let i=0;i<4;i++)for(const side of [-1,1]){
        const a=i*Math.PI/4,front=Math.cos(a),wide=side*(.34+.08*Math.sin(phase+i));
        const kneeX=wide+side*(.31+.06*Math.sin(phase+i)),kneeZ=front*.38+(i-1.5)*.11;
        const toeX=side*(.79+.08*Math.cos(phase+i)),toeZ=front*.77+(i-1.5)*.17;
        link(g,side*.22,.34,front*.2,kneeX,.23,kneeZ,.045,foeHit>.6?'#f8e8ff':'#3b2945');
        link(g,kneeX,.23,kneeZ,toeX,.035,toeZ,.035,'#b8a0bf');
        g.ball(kneeX,.23,kneeZ,.062,.056,.062,'#68466d',6,3);
      }
      g.ball(0,.39,0,.38,.31,.43,foeHit>.6?'#ffd8eb':'#513b5d',8,5);
      g.ball(0,.54,.28,.29,.23,.27,'#352942',8,5);
      for(let i=-1;i<=1;i++){
        g.ball(i*.105,.59,.492,.046,.054,.035,i===0?'#ffe682':'#ff764e',6,3);
        if(!g.simple)g.ball(i*.105,.59,.515,.016,.021,.012,'#231e31',5,3);
      }
      g.pop();return;
    }
    if(e.type==='bat'){
      const flap=Math.sin(t*12)*(.42+(e.wind||0)*.45),hover=.58+.12*Math.sin(t*5.5);
      g.push(0,hover,0,0,0,0,.94);
      g.ball(0,.39,0,.29,.39,.25,foeHit>.6?'#f2d4ff':'#514064',8,5);
      g.ball(0,.66,.17,.25,.24,.23,'#302640',8,5);
      for(const side of [-1,1]){
        g.push(side*.13,.56,.04,0,side*(.22+flap));
        g.tri([0,.02,0],[side*(.71+.08*Math.abs(flap)),.21,.02],[side*(.92+.18*flap),-.13,-.02],foeHit>.6?'#ffe1ee':'#7b527e');
        g.tri([0,.02,0],[side*(.36+.08*flap),-.05,.06],[side*(.78+.11*flap),-.37,-.05],'#493853');
        g.pop();
      }
      for(const side of [-1,1]){
        g.ball(side*.086,.69,.35,.038,.043,.026,e.wind>.7?'#fff1a1':'#ffc557',5,3);
        link(g,side*.11,.19,.04,side*.19,.035,.11,.025,'#bd8d8c');
      }
      g.pop();return;
    }
    if(e.type==='zombie'){
      const phase=t*6.8+(e.id||0),stagger=Math.sin(phase)*run;
      g.push(0,0,0,0,0,0,1.02);
      for(const side of [-1,1]){
        const step=stagger*side;
        link(g,side*.16,.49,0,side*(.19+step*.09),.24,step*.08,.105,'#627253');
        link(g,side*(.19+step*.09),.24,step*.08,side*(.23-step*.07),.045,step*.19,.08,'#8c9570');
        g.push(side*.31,.54,0,side*(.27+.12*run),.16*side,.12*side);
        g.tube(0,-.15,0,.102,.125,.37,side>0?'#858364':'#525444',6);
        g.ball(0,-.35,.04,.14,.13,.14,'#68724e',6,4);g.pop();
      }
      g.push(0,.51,0,.18+.12*run,0,-.07);
      g.tube(0,.13,0,.24,.29,.46,foeHit>.6?'#e4dbcf':'#646c4c',7);
      g.tube(0,-.04,0,.25,.23,.09,'#79694f',7);
      g.ball(0,.47,.035,.28,.28,.27,'#89906a',7,4);
      g.ball(.105,.51,.276,.043,.047,.032,'#ee9a55',5,3);
      g.ball(-.095,.51,.276,.032,.038,.028,'#394433',5,3);
      if(!g.simple)for(let i=0;i<3;i++)g.box((i-1)*.18,-.24-i%2*.1,-.21,.14,.23,.035,'#454b3d');
      g.pop();g.pop();return; // torso, then actor scale
    }
    if(e.type==='skeleton'){
      const phase=t*10+(e.id||0),stride=Math.sin(phase)*run,brace=e.wind||0;
      g.push(0,0,0,0,0,0,.99);
      for(const side of [-1,1]){
        const leg=side*stride;
        link(g,side*.13,.47,0,side*(.16+leg*.08),.24,leg*.13,.054,'#d8d1bb');
        link(g,side*(.16+leg*.08),.24,leg*.13,side*(.19-leg*.1),.042,leg*.28,.045,'#e6ddc8');
        g.ball(side*.19,.041,leg*.28,.13,.065,.22,'#65534b',6,3);
        link(g,side*.28,.42,0,side*.43,.29,.04,.038,'#d8d1bb');
        link(g,side*.43,.29,.04,side*.47,.42,.13,.03,'#d8d1bb');
        g.ball(side*.48,.43,.14,.068,.069,.07,'#e6ddc8',5,3);
      }
      g.tube(0,.37,0,.18,.2,.28,'#e5ddc9',7);
      if(!g.simple)for(let i=0;i<4;i++){
        const y=.26+i*.09,w=.22+.02*(i%2);
        g.tube(0,y,.09,w,w,.042,'#c8bda7',8);
        link(g,-w,y,.09,-.1,y-.04,.17,.018,'#c8bda7');link(g,w,y,.09,.1,y-.04,.17,.018,'#c8bda7');
      }
      g.ball(0,.78,.01,.24,.24,.23,'#ddd3bd',7,4);
      for(const side of [-1,1]){
        g.ball(side*.091,.8,.207,.044,.043,.029,brace>.65?'#fff3a5':'#fb7650',5,3);
        g.tube(side*.16,.98,-.01,.032,0,.15,'#b5aa97',5);
      }
      // One-handed chipped blade plus a buckler make its silhouette readable.
      g.push(.55,.36,.18,-.22-.82*swing,0,-.18-.72*brace);
      g.tube(0,.34,0,.034,.052,.74,'#d7e1d8',6);g.tube(0,-.02,0,.047,.041,.11,'#916c47',5);
      g.box(0,.12,0,.22,.045,.06,'#b28a50');g.pop();
      g.push(-.52,.39,.18,.08,.12,.08);
      g.tube(0,.08,0,.16,.19,.13,'#86929a',7);g.tube(0,.08,.08,.11,.13,.025,'#d5b869',6);g.pop();
      g.pop();return;
    }
    if(e.type==='chitauri'){
      const phase=t*8.4+(e.id||0),stride=Math.sin(phase)*run,thrust=e.wind||0;
      g.push(0,0,0,0,0,0,1.04);
      for(const side of [-1,1]){
        const step=stride*side;
        link(g,side*.14,.47,0,side*(.18+step*.08),.24,step*.13,.064,'#314550');
        link(g,side*(.18+step*.08),.24,step*.13,side*(.21-step*.09),.045,step*.24,.048,'#788892');
        g.box(side*.21,.04,step*.24+.04,.24,.095,.36,'#263846');
        g.ball(side*.21,.07,step*.24+.17,.12,.043,.12,'#be7445',6,3);
      }
      g.push(.035*Math.sin(phase)*run,.52-.025*stride*stride-.07*thrust,.02*stride,.08*run-.2*thrust,0,-.06*stride);
      g.tube(0,.12,0,.26,.22,.42,'#354e5a',8);
      g.box(0,.17,.21,.34,.33,.14,'#b36c45');
      g.ball(0,.18,.296,.11,.1,.026,'#82e7ed',6,3);
      for(const side of [-1,1]){
        g.ball(side*.29,.57,.04,.15,.14,.16,'#24343e',6,4);
        g.box(side*.29,.59,.11,.22,.12,.16,'#a85842');
        link(g,side*.3,.57,.04,side*.4,.38,.14,.052,'#70838a');
      }
      g.tube(0,.57,0,.19,.2,.24,'#74858a',7);
      g.ball(0,.6,.204,.145,.14,.09,'#d1c7b4',7,4);
      g.box(0,.59,.274,.16,.08,.035,'#273744');
      for(const side of [-1,1]){
        g.ball(side*.058,.615,.302,.028,.025,.014,thrust>.7?'#9ff9ff':'#ffb15e',5,3);
        g.tube(side*.105,.75,.02,.024,.008,.19,'#bf784c',5);
      }
      // Distinct held spear: wrapped grip, long haft, split luminous point.
      g.push(.48,.43,.14,-.27-.68*thrust,.11,-.16-.48*thrust);
      g.tube(0,.26,0,.027,.035,.74,'#65515c',6);
      g.tube(0,.24,.014,.044,.036,.34,'#b77b50',6);
      g.tube(0,.66,0,.082,.013,.23,'#77eaff',5);
      g.tri([0,.79,.005],[-.13,.58,.005],[0,.61,.005],'#b4faff');
      g.tri([0,.79,.005],[.13,.58,.005],[0,.61,.005],'#5cd6eb');
      g.pop();g.pop();g.pop();return; // spear, torso, then actor scale
    }
    if(e.type==='ultron'){
      const hover=.63+.09*Math.sin(t*4.5+(e.id||0)),pulse=.07*Math.sin(t*13),charge=e.wind||0;
      g.push(0,hover,0,0,.08*Math.sin(t*1.7),0,1.02);
      g.ball(0,.1,0,.38,.34,.32,'#77868a',8,5);
      g.box(0,.13,.21,.42,.3,.18,'#b1ada1');
      g.tube(0,.12,.311,.12,.1,.025,'#cb514c',6);
      g.ball(0,.12,.34,.048+.018*charge,.049+.018*charge,.022,'#ff6a58',6,3);
      g.ball(0,.48,.07,.25,.22,.23,'#8f9c9a',8,5);
      g.box(0,.46,.248,.27,.13,.052,'#3b4048');
      g.ball(0,.46,.283,.053,.042,.02,charge>.7?'#faffca':'#ee625a',6,3);
      for(const side of [-1,1]){
        g.tube(side*.26,.18,0,.12,.105,.21,'#c1b5a5',7);
        g.push(side*.38,.17,.01,0,0,side*.11);
        g.tri([0,.11,0],[side*.36,.29,-.04],[side*.31,-.11,-.03],'#65767b');
        g.tube(side*.23,0,.03,.09,.08,.14,'#d4c9b5',6);
        g.pop();
      }
      // A short forearm cannon makes the three-shot volley readable before launch.
      g.push(.47,.16,.18,-.1-.24*charge,.03,-.06);
      g.tube(0,0,.14,.11,.105,.31,'#485c65',7);
      g.tube(0,0,.31,.075,.075,.035,charge>.7?'#c6fbff':'#f1a366',6);
      g.pop();
      g.tube(0,-.3,0,.19,.14,.11,'#66777c',7);
      g.tube(0,-.4,.02,.11,.1,.12,'#e67c57',6);
      g.pop();return;
    }
    if(e.type==='hydra'){
      const phase=t*5.3+(e.id||0),sway=run*.12;
      g.push(0,0,0,0,0,0,1.08);
      g.tube(0,.31,0,.38,.32,.38,foeHit>.6?'#f6c7a1':'#80505a',8);
      for(let side=-1;side<=1;side++){
        const rise=.08*Math.sin(phase+side*1.8),x=side*.34;
        g.push(x,.39+rise,0,.03*Math.sin(phase+side),side*sway,-side*.14);
        g.tube(0,.28,0,.14,.13,.32,'#9c5b56',7);
        g.tube(0,.57,0,.105,.095,.31,'#b37561',7);
        g.ball(0,.76,.13,.16,.15,.19,'#bd7b69',7,4);
        g.ball(-.055,.79,.29,.026,.032,.024,'#ffdf79',5,3);
        g.ball(.055,.79,.29,.026,.032,.024,'#ffdf79',5,3);
        g.tube(0,.68,.29,.085,.055,.085,'#433243',5);
        if(!g.simple)for(const h of [-1,1])g.tube(h*.13,.86,.05,.044,0,.19,'#e3c97b',5);
        g.pop();
      }
      for(const side of [-1,1])link(g,side*.2,.22,0,side*.29,.045,.08,.075,'#71505a');
      g.pop();return;
    }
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
      }else if(boss&&s>0&&map===1){
        forgeHammer(g,trim,'#ff7625');
      }else if(boss&&s>0&&map===2){
        g.push(0,.042,.092,.255,.24,-.52);
        g.tube(0,.198,0,.033,.043,1.15,'#aadfff',6);
        jewel(g,0,.79,0,.152,.438,'#68ebff');
        g.push(0,.786,0,PI/2);g.ring(0,0,0,.227,.037,'#d9fff9',0,PI*2,12);g.pop();g.pop();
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
    g.push(0,.785,.019,(boss?-.365:-.106)+.127*wind-.115*slash-.153*hit,-.128*stride+.21*bank,.097*lag);
    mask(g,boss,brute,archer,map,body,high,plate,trim,eye,wind);
    g.pop();g.pop();g.pop();
  }

  // Một thân nhỏ dùng chung, ghép chi và phụ kiện theo loài. Chuyển động chỉ theo đồng hồ vẽ.
  function fairBuddy(g,i,t,pace,fly,main,pose){
    const snow='#fff8e5',dark='#3a2330',blue='#247da2',rose='#ff8786';
    const moth=i===1,bird=i===5||i===16,wing=moth||bird||i===10||i===11;
    const crab=i===14,panda=i===4,frog=i===18,koi=i===7,fish=koi||i===13;
    const faceTone=i===2||i===8||i===17||bird||i===11||crab?cream:main;
    const bob=.021*sin(t*5+i);
    g.push(0,bob+.045,0);
    if(i===19){
      for(let j=0;j<4;j++)g.ball(.098*cos(t*4-j*.65),-.1+.024*j,-.18-j*.146,.165-.026*j,.165-.026*j,.18,main,6,4);
    }else if(!moth){
      g.ball(0,-.024,-.101,crab?.39:.295,crab?.15:.253,fish?.483:.318,main,8,5);
      if(!wing&&!fish&&!crab&&i!==12){
        for(const d of [-1,1])g.ball(d*.168,-.212,.117+d*pace*.063,.099,.067,.125,i===4?dark:main,6,4);
      }
    }
    g.ball(0,.061,.128,moth?.216:.314,moth?.19:crab?.175:.258,.276,faceTone,10,6);
    if(i===2){
      for(let j=-3;j<=3;j++){
        g.push(0,0,-.085,-.49-.33*(pose?.fold||0),0,(.527+.05*(pose?.hit||0))*j);g.tube(0,.331,0,.142,0,.318,j%2?main:stripe,5);g.pop();
      }
      star(g,.234,.302,.137,.136,gold);
    }else if(i===3||i===8){
      for(let j=0;j<5;j++)g.ball(.18*sin(j*.92+t*2),.057*j,-.235-.106*j,.146-.015*j,.142-.015*j,.149,j%2?main:i===3?blue:gold,6,4);
      if(i===8)g.tube(0,.316,.047,.089,0,.243,red,5);
      if(i===3){
        g.push(.36,.025,-.12,PI/2);g.ring(0,0,0,.189,.057,main,0,PI*1.86,10);g.pop();
        g.tube(0,-.113,.057,.279,.269,.051,red,8);
      }
    }else if(i===16){
      for(let j=-1;j<=1;j++){
        g.push(.094*j,.272,.021,-.46,0,-.47*j);
        jewel(g,0,.117,0,.097,.37,j===0?red:gold);g.pop();
      }
    }else if(i===6||frog){
      g.tube(0,.282,.103,.378,.156,.108,'#519739',8);
      if(i===6){
        for(let j=0;j<5;j++)g.ball(.092*sin(1.257*j),.39+.092*cos(1.257*j),.109,.07,.077,.049,rose,6,4);
        g.ball(0,.391,.153,.06,.064,.05,gold,6,4);
      }else{
        g.tube(0,-.122,.368,.22,.238,.203,red,8);g.tube(0,-.004,.368,.236,.24,.044,light,8);
      }
    }else if(i===11){
      for(let j=1;j<3;j++){g.push(0,0,-.136*j,PI/2);g.tube(0,0,0,.29-.029*j,.281-.029*j,.07,dark,9);g.pop()}
    }else if(i===12||crab){
      if(i===12){
        for(let j=0;j<7;j++)g.ball(.283*sin(j*.898),-.15+.043*sin(t*4+j),.28*cos(j*.898),.099,.073,.116,'#b895ff',6,4);
        g.tube(0,.312,.068,.276,.19,.131,white,7);g.tube(0,.26,.068,.274,.277,.047,blue,7);
      }else{
        g.tube(0,.266,.071,.252,.146,.174,'#b37036',7);g.tube(0,.367,.071,.246,.09,.079,gold,7);
        g.ball(0,.42,.071,.072,.047,.072,gold,6,4);
      }
    }else if(i===13){
      for(let j=-1;j<=1;j++)jewel(g,.117*j,.342-.043*Math.abs(j),.106,.079,.235,aqua);
    }else if(i===17){
      g.push(0,-.093,.389,PI/2);g.tube(0,0,0,.137,.137,.064,blue,8);g.pop();
      star(g,0,-.088,.427,.109,aqua);
    }else if(i===19)star(g,0,.233,.345,.113,light);
    for(let s=-1;s<=1;s+=2){
      if(i===9){
        g.push(.27*s,.153,.147,-.23,0,s*.35);
        g.ball(.061*s,-.05,0,.096,.212,.105,'#ab572e',7,5);g.pop();
        g.ball(.061*s,.034,.341,.087,.072,.077,cream,6,4);
      }else if(i===0||i===10||i===19){
        const bunny=i===0,h=bunny?.436:.251;
        g.push(s*.167,.214,.066,0,0,-s*((bunny?.26:.41)+.066*sin(t*3+.4*s)));
        if(bunny){
          g.ball(0,h*.457,0,.109,h*.67,.086,main,7,5);
          g.ball(0,h*.467,.044,.061,h*.52,.054,rose,6,4);
        }else{
          g.tube(0,.107,0,.14,0,h,main,5);
          g.tri([-.063,.036,.097],[.063,.036,.097],[0,.205,.046],rose);
        }g.pop();
      }else if(panda||i===17){
        g.ball(s*.237,.249,.016,.123,.131,.111,panda?ink:main,7,4);
        if(panda)g.ball(.152*s,.099,.324,.086,.1,.049,ink,7,4);
      }else if(i===8||i===15){
        if(i===15){
          g.push(.258*s,.187,.192,PI/2);g.ring(0,0,0,.127,.073,'#d48a35',0,PI*1.76,12);g.pop();
          g.ball(.185*s,.233,.071,.166,.16,.14,snow,7,5);
        }else{
          link(g,.173*s,.214,.079,.29*s,.451,-.13,.052,gold);
          link(g,.217*s,.3,0,.356*s,.339,.011,.032,gold);
        }
      }
      if(wing){
        const hue=i===16?gold:i===10?'#b94083':moth?'#467ce2':i===11?'#a9f6ff':main;
        g.push(.17*s,.064,-.088,0,-.14*s,-s*((moth||i===11?.82:1.16)+.32*fly));
        if(moth||i===11){
          g.ball(0,.279,0,.201,.329,.062,hue,7,5);g.ball(0,.325,.043,.121,.189,.043,white,6,4);
          if(moth)g.ball(.194*s,.159,-.041,.146,.181,.054,main,6,4);
          link(g,.01*s,.083,0,-s*.283,.371,0,.015,dark);
        }else{
          for(let j=0;j<3;j++){
            g.tri([0,0,0],[s*(j*.093-.14),.562-.063*j,-j*.11],[s*.263,.16,-.114],j===1&&bird?cream:hue);
          }
        }g.pop();
      }else if(fish||i===8){
        g.tri([0,-.063,-.345],[s*(koi?.55:.362)+.07*fly,koi?.321:.135,-.882],[.036*s,-.138,-.704],koi?light:main);
        if(koi)g.ball(.284*s,.065,-.637,.158,.19,.067,'#7bdcc9',6,4);
        g.ball(.313*s,-.096,-.155,.128,.052,.18,koi?light:main,6,4);
      }else if(crab){
        g.push(.432*s,.059+.048*fly+.13*(pose?.load||0),.14+.23*(pose?.hit||0));
        g.ball(0,0,0,.167,.166,.111,main,6,4);g.tube(0,.144,0,.09,0,.167,gold,5);g.pop();
      }
      const dx=s*(moth?.092:.139),dz=panda?.379:moth?.368:.369;
      g.ball(dx,.104,dz,.047,.064,.036,ink,6,4);g.ball(dx-.01,.126,dz+.031,.016,.019,.012,white,5,3);
      if(!moth&&!panda)g.ball(.196*s,.032,.322,.042,.023,.035,rose,5,3);
      if(bird)g.tri([0,0,-.237],[.213*s,.022,-.74],[0,-.077,-.48],i===16?gold:main);
    }
    if(i===19)for(let j=0;j<4;j++)g.ball(.21+.075*j,-.073+.043*j*j,-.071,.109-.012*j,.114-.012*j,.094,'#d7adff',6,4);
    if(i===0||i===9||i===5||i===10)g.tube(0,-.105,.107,.313,.307,.064,i===5?gold:red,9);
    jewel(g,0,.034,moth?.394:.408,bird?.064:.041,bird?.108:.057,bird?gold:dark);
    g.pop();
  }
  // Cùng một mẫu thú ở sảnh, đảo và mẫu xoay. Khi ở xa bỏ các nét khảm nhỏ.
  function buddyEyes(g,x,y,z,r){
    for(let s=-1;s<=1;s+=2){
      g.ball(x*s,y,z,r,r*1.22,r*.64,ink,6,3);
      if(g.closeup)g.ball(x*s-r*.22,y+r*.31,z+r*.56,r*.27,r*.28,r*.2,white,5,3);
    }
  }
  // Cáo Lửa. The cream bib and flame follow different joints. Paint the
  // curved boundary on the mesh instead of overlapping two opaque shells.
  const foxFlame=enamel(9,16,(u,v,k)=>{
    const a=u*2*PI,swirl=.033*cos(a*4+v*2.1),r=[.183,.191,.192,.182,.176,.176,.131,.086,.047,0][k];
    const h=[-.028,.01,.068,.112,.158,.158,.24,.323,.396,.48][k];
    const col=k<5?mixDye('#db371c','#ffb536',.29+.5*v+.29*cos(a)):mixDye('#ffc75b','#fff6da',v+.18*cos(a));
    return [r*sin(a)+.11*v*v,h+(k===4||k===5?swirl:0),r*cos(a)-.081*v*v,col];
  });
  const foxBib=enamel(4,16,(u,v)=>{
    const a=(u-.5)*2.82,h=.127-.222*v+.071*v*(1-cos(a))+.018*v*cos(a*12);
    return [.226*sin(a)*(1-.24*v),h,.071+(.239-.041*v*v)*cos(a),mixDye('#f7af63',cream,.3+.7*cos(a)-.37*v)];
  });
  function fireFox(g,t,run,main,pose){
    const phase=pose?.phase??t*15,bend=pose?.bend||0,tail=pose?.tail||0;
    const load=pose?.load||0,hit=pose?.hit||0,fold=pose?.fold||0;
    const step=sin(phase)*run,bank=min(1,Math.abs(bend)*3.6);
    const body=.282+.045*Math.abs(step)+.012*sin(3.1*t)-.057*bank-.051*load+.091*hit;
    const reach=.49*(pose?.push||0),sole=g.closeup?-.019:-.032;
    const stride=poseEase(run*2.1)*.23;
    // The paws are outside the chest transform. A weight shift / bank
    // therefore never lifts the supporting diagonal pair through the floor.
    for(let s=-1;s<=1;s+=2)for(let j=-1;j<=1;j+=2){
      const u=(phase/PI+(s*j>0?0:1))%2,free=max(0,u-1);
      const plant=u<=1?1-2*u:2*poseEase(free)-1;
      const x=s*.133,z=j*.176-.079,ankle=z+stride*plant;
      const y=sole+.055+.134*sin(free*PI)*run+.031*hit;
      const knee=z+.42*(ankle-z)+.048*j-.043*bank;
      const mid=(body+y)*.5-.022+.034*run*sin(free*PI);
      link(g,x,body-.026,z+reach,x,mid,knee,.069,main);
      link(g,x,mid,knee,x,y,ankle,.054,'#943521');
      g.ball(x,y,ankle+.029,.066,.055,.096,cream,6,3);
    }
    g.push(0,body,reach,.058*run-.21*load+.23*hit-.091*fold,.11*bend,-.28*bend);
    g.ball(0,0,-.078,.237,.202,.344,main,8,5);
    g.ball(0,-.07,.017,.218,.151,.225,'#ffd592',7,4);
    // The white flame is on a delayed second joint, so the tail trails a turn.
    g.push(0,.014,-.339,-1.18+.145*step, .71+.13*sin(t*2.5)-tail*1.49);
    g.tube(0,.164,0,.07,.182,.388,'#e94b16',7);
    g.push(0,.328,0,.41+.132*sin(phase-.81)*run+.103*sin(t*3.1),-.83*tail);
    if(g.closeup)g.lacquer(foxFlame);else{
    g.tube(0,.097,0,.182,.155,.229,main,7);
    g.tube(0,.32,0,.157,.012,.244,'#ffdc76',7);
    for(let j=-1;j<=1;j+=2){
      g.tri([j*.106,.109,.137],[j*.22,.282,.024],[j*.016,.311,.103],cream);
      g.tri([j*.106,.109,-.137],[j*.22,.282,.024],[j*.016,.311,-.103],'#ffae39');
    }
    }
    g.pop();g.pop();
    if(g.closeup){
      g.lacquer(foxBib);
      g.tube(0,.076,.064,.243,.244,.065,red,16);
      g.tube(0,.045,.064,.245,.245,.011,gold,16);
      g.ball(0,.018,.324,.06,.066,.047,gold,13,8);
      g.tube(0,.014,.326,.062,.062,.014,light,12);
      g.ball(0,-.008,.366,.013,.015,.008,ink,7,4);
      g.box(0,-.02,.357,.007,.026,.009,ink);
    }else{
      g.tube(0,.114,.07,.229,.195,.118,red,8);
      g.ball(0,.057,.298,.068,.074,.064,gold,6,3);
    }
    g.push(0,.244,.162,-.143-.11*load-.028*step,.33*bend,.134*bend);
    g.ball(0,0,0,.318,.262,.283,main,g.closeup?21:9,g.closeup?12:6);
    for(let s=-1;s<=1;s+=2){
      g.push(0,0,0,0,0,0,.582);
      ear(g,s,main,'#bd3740',.28*tail-.16*bend+.078*run*sin(phase-.3*s));g.pop();
      g.ball(s*.116,-.061,.201,.151,.117,.099,cream,g.closeup?12:7,g.closeup?8:4);
      g.tri([s*.179,-.14,.206],[s*.369,-.059,.049],[s*.258,-.021,.163],cream);
      g.tri([s*.079,.072,.267],[s*.214,.116,.206],[s*.131,.122,.241],'#ffde8b');
    }
    if(g.closeup){
      for(let s=-1;s<=1;s+=2){
        g.push(.131*s,.027,.269,0,.393*s,s*.095,.501);
        lens(g,portrait(dawn),0,t,0);g.pop();
        g.tri([s*.13,-.104,.245],[s*.257,-.035,.189],[s*.312,-.019,.145],cream);
      }
      g.push(0,.142,.241,-.52);jewel(g,0,0,0,.036,.108,light);g.pop();
      g.ball(0,-.048,.308,.047,.034,.03,ink,9,6);
      g.ball(-.011,-.041,.335,.012,.007,.006,'#dc8991',6,4);
      for(const s of [-1,1]){
        g.push(.029*s,-.098,.301,0,.11*s,.34*s);
        g.ball(0,0,0,.039,.009,.01,ink,9,3);g.pop();
      }
    }else{
      buddyEyes(g,.128,.009,.263,.062);
      g.tube(0,-.062,.302,.013,.055,.089,ink,5);
    }
    g.pop();g.pop();
  }
  function pet(g,type,t,run=0,variant,pose=null){
    const id=variant||type,palette=gearTone[id],owl=type==='owl',main=palette?.[1]||(owl?'#645cdd':fur);
    if(id==='fox'){fireFox(g,t,run,main,pose);return}
    const wind=pose?.load||0,pounce=pose?.hit||0,fold=pose?.fold||0,drum=pose?.drum||0;
    const rim=palette?.[0]||cream,fly=sin(11*t+.9*fold)+.62*wind-.54*pounce,pace=sin(pose?.phase??15*t)*run;
    const y=owl?.956+.113*sin(t*4):.271+.086*Math.abs(pace);
    g.push(0,y+(pose?.lift||0)+.078*drum,pose?.push||0,
      .149*run-.27*wind+.33*pounce-.12*fold+.18*drum,0,.054*sin(t*4)+(pose?.roll||0));
    const fairIndex=globalThis.TamGioi?.fairPetIndex?.[id];
    if(fairIndex!=null){fairBuddy(g,fairIndex,t,pace,fly,main,pose);g.pop();return}
    if(id==='crab'){
      g.ball(0,0,0,.349,.187,.279,main,8,4);g.ball(0,-.058,.152,.261,.105,.162,rim,7,4);
      for(let s=-1;s<=1;s+=2){
        for(let j=-1;j<=1;j++)link(g,s*.228,-.048,.144*j,s*(.394+.039*j),-.222,.177*j+.047*pace,.046,main);
        link(g,s*.231,.05,.196,s*.427,.19,.209,.056,rim);
        g.push(s*(.417-.13*pounce),.205+fly*.044+.083*wind,.218+.22*pounce,0,0,s*(.53*fold-.29));
        g.ball(0,0,0,.169,.142,.144,main,7,4);
        for(let j=-1;j<=1;j+=2)g.tube(j*.097,.108,0,.081,.012,.225,main,5);
        g.pop();
      }
      buddyEyes(g,.141,.085,.249,.054);jewel(g,0,.159,.144,.059,.12,gold);
    }else if(id==='turtle'){
      g.ball(0,-.043,0,.363,.182,.372,'#8fac40',8,4);
      g.tube(0,.161,-.042,.425,.12,.373,main,5);
      g.tube(0,-.011,-.042,.41,.414,.058,gold,5);
      for(let s=-1;s<=1;s+=2){
        link(g,0,.357,-.042,s*.294,.035,.192,.024,light);
        link(g,0,.357,-.042,s*.283,.035,-.267,.024,light);
        for(let j=-1;j<=1;j+=2)g.ball(.262*s,-.159,.231*j+.037*pace*j*s,.099,.101,.129,rim,6,3);
      }
      jewel(g,0,.342,-.04,.078,.13,gold);
      g.ball(0,.014,.337,.222,.182,.189,rim,8,4);
      buddyEyes(g,.091,.042,.484,.046);
    }else if(id==='bat'){
      g.ball(0,.026,0,.279,.263,.239,main,8,4);
      g.ball(0,-.024,.14,.218,.137,.115,'#b991dd',7,4);
      for(let s=-1;s<=1;s+=2){
        g.push(s*.171,.235,0,0,0,-s*.434);
        g.ball(0,.089,0,.115,.241,.087,main,6,4);
        g.ball(0,.078,.059,.078,.172,.04,rim,6,3);g.pop();
        g.push(.207*s,.009,0,0,0,s*(.13+.44*fly));
        const crest=[.338*s,.247,-.091],tip=[.59*s,.079,-.093];
        g.tri([0,0,0],crest,[s*.163,-.211,0],main);
        g.tri([s*.163,-.211,0],crest,[s*.355,-.124,0],'#9036be');
        g.tri([s*.355,-.124,0],crest,tip,main);
        link(g,0,0,0,...crest,.024,gold);link(g,...crest,...tip,.02,main);g.pop();
      }
      buddyEyes(g,.109,.038,.234,.053);
      g.tube(0,-.143,.037,.245,.246,.056,red,8);
      g.ball(0,-.24,.202,.113,.126,.113,gold,7,4);
      g.tube(0,-.269,.202,.115,.113,.021,'#955023',8);
    }else if(id==='fish'){
      g.push(0,0,-.247,0,.479*fly);
      for(let s=-1;s<=1;s+=2){
        g.push(0,0,-.216,s*.57,0,0);
        g.ball(0,.045*s,-.134,.155,.128,.293,'#ab7afd',7,4);g.pop();
        g.ball(0,.099*s,-.365,.134,.136,.15,rim,6,3);
      }g.pop();
      g.ball(0,0,0,.236,.273,.424,main,9,5);
      g.ball(0,-.056,.151,.222,.202,.288,cream,8,4);
      for(let s=-1;s<=1;s+=2){
        g.push(.175*s,0,0,0,-s*.706,0);
        g.ball(0,-.028,-.074,.105,.141,.231,'#bcb5ff',6,3);g.pop();
      }
      buddyEyes(g,.127,.051,.343,.058);jewel(g,0,.202,.274,.061,.158,gold);
    }else if(id==='firefly'){
      g.ball(0,-.061,-.206,.207,.221,.313,rim,8,4);
      g.tube(0,-.039,-.032,.193,.204,.069,gold,7);
      g.ball(0,.093,.149,.234,.239,.219,main,7,5);
      g.ball(0,.057,.227,.198,.171,.157,light,7,4);
      for(let s=-1;s<=1;s+=2){
        g.push(.154*s,.108,-.092,.32,0,-s*(1.089+.57*fly));
        g.ball(0,.213,0,.153,.297,.055,'#b9ff96',7,4);
        g.ball(0,.174,.033,.105,.217,.039,cream,6,3);g.pop();
        link(g,s*.087,.273,.161,s*.221,.455,.183,.021,ink);
        g.ball(s*.221,.455,.183,.052,.056,.052,gold,5,3);
      }
      buddyEyes(g,.087,.098,.357,.047);
    }else if(id==='mole'){
      g.ball(0,.02,-.05,.314,.261,.344,main,8,5);
      g.ball(0,.17,.136,.298,.242,.26,main,8,4);
      g.ball(0,.115,.286,.221,.144,.181,'#f3b895',7,4);
      g.ball(0,.144,.453,.097,.07,.066,pink,6,4);
      buddyEyes(g,.148,.201,.336,.046);
      for(let s=-1;s<=1;s+=2){
        g.push(s*.141,.348,.251,.944,0,0);g.tube(0,0,0,.132,.128,.091,gold,7);
        g.tube(0,.052,0,.092,.094,.014,'#33bdef',7);g.pop();
        g.push(s*.244,-.107,.204,-.2+pace*s*.31);
        g.ball(0,0,0,.141,.114,.146,'#dc8d80',6,4);
        for(let j=-1;j<=1;j++)g.tube(.071*j,-.068,.111,0,.042,.182,cream,5);
        g.pop();
      }
    }else if(owl){
      const sun=id==='sunowl';
      g.ball(0,0,0,.322,.356,.272,main,8,6);
      for(let s=-1;s<=1;s+=2){
        g.push(.236*s,.046,0,0,0,-s*(1.588+.609*fly));
        g.ball(0,.182,0,.172,.284,.071,main,7,4);
        g.ball(0,.156,.04,.118,.237,.071,rim,6,4);
        g.tube(0,.355,0,.104,.004,.249,sun?gold:'#b881ee',6);g.pop();
        g.tube(.103*s,-.31,.05,.054,.07,.133,gold,5);
      }
      g.ball(0,.125,.031,.335,.276,.279,main,9,5);
      if(sun){
        for(let j=-3;j<=3;j++){
          g.push(0,.124,0,0,0,j*.503);g.tube(0,.346,0,.137,0,.295,gold,5);g.pop();
        }
      }else{
        for(let s=-1;s<=1;s+=2){g.push(.212*s,.322,.132,0,0,-s*.77);jewel(g,0,.023,0,.101,.305,gold);g.pop()}
      }
      for(let s=-1;s<=1;s+=2)g.ball(s*.123,.141,.235,.159,.164,.093,cream,8,4);
      buddyEyes(g,.121,.15,.308,.069);g.tube(0,.071,.341,.008,.062,.125,'#f8821c',5);
      jewel(g,0,.349,.229,.066,.153,rim);jewel(g,0,-.116,.275,.074,.153,sun?red:aqua);
    }else{
      const lynx=id==='lynx',ferret=id==='ferret',jade=id==='jadefox',frost=id==='frostfox';
      g.ball(0,0,-.117,.232,.214,.344,main,7,5);
      for(let s=-1;s<=1;s+=2){
        for(let j=-1;j<=1;j+=2){
          g.push(.129*s,-.047,.168*j-.103,.68*pace*j*s);
          g.tube(0,-.086,0,.066,.087,.196,main,6);g.pop();
        }
      }
      for(let i=jade?-1:0;i<=(jade?1:0);i++){
        g.push(0,0,-.321,-.969+pace*.217,1.01+.125*sin(t*3)+i*.84,0,lynx?.61:jade?.82:1);
        g.tube(0,.16,0,.071,.186,.424,main,7);
        g.tube(0,.513,0,.187,0,.315,lynx?ink:rim,7);g.pop();
      }
      g.tube(0,.103,.048,.239,.204,.126,ferret||lynx?'#217342':frost?'#2673cb':jade?gold:red,8);
      if(ferret){g.push(-.155,.134,.08,-2.4,1.09,.63);leaf(g,.58,.219);g.pop()}
      g.push(0,.247,.129,-.14);
      g.ball(0,0,0,.331,.267,.29,main,9,5);
      for(let s=-1;s<=1;s+=2){
        if(ferret)g.ball(.239*s,.164,0,.121,.112,.101,main,7,4);
        else{g.push(0,0,0,0,0,0,.547);ear(g,s,main,lynx?ink:pink);g.pop()}
        if(lynx){
          g.push(.288*s,.323,0,0,0,-.541*s);g.tube(0,.061,0,.061,0,.173,ink,5);g.pop();
          for(let j=0;j<2;j++)g.ball(.275*s,.011+j*.06,.131-j*.024,.037,.026,.039,ink,5,3);
        }
        g.ball(s*.121,-.059,.206,.153,.125,.091,cream,7,4);
      }
      buddyEyes(g,.128,.008,.266,.064);
      g.tube(0,-.063,.299,.008,.055,.093,ink,5);
      if(frost)star(g,0,.174,.229,.119,aqua);
      if(jade||lynx)jewel(g,0,.172,.218,.057,.132,gold);
      g.pop();
      g.ball(0,.059,.32,.074,.08,.071,gold,6,3);
    }
    g.pop();
  }

  return {hero,foe,pet,stances};
})();
