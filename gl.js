'use strict';
// Một lưới tĩnh cho đảo, một lưới động dùng lại cho nhân vật và hiệu ứng.
class Geometry {
  constructor(packed=false){
    this.v=new Float32Array(packed?4*180000:9*200000);
    this.matrices=[];
    this.n=0;
    this.stack=[];
    this.m=[1,0,0,0,1,0,0,0,1,0,0,0];
    this.colors=new Map();this.surfaces=new Map();
    this.flash=0;
    this.opacity=1;
  }
  get count(){return this.n/7}
  region(zone){
    if(!this.regions)this.regions=[{start:0,zone:null}];
    this.regions.push({start:this.count,zone});
  }
  push(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){
    const m=this.m;this.stack.push(m);
    const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
    const depth=this.stack.length,n=this.matrices[depth]||(this.matrices[depth]=new Float64Array(12));
    n[0]=(c*e+d*b*f)*s;n[1]=a*f*s;n[2]=(c*b*f-d*e)*s;n[3]=(d*b*e-c*f)*s;
    n[4]=a*e*s;n[5]=(d*f+c*b*e)*s;n[6]=d*a*s;n[7]=-b*s;n[8]=c*a*s;n[9]=x;n[10]=y;n[11]=z;
    for(let i=0;i<12;i+=3){
      const u=n[i],v=n[i+1],w=n[i+2];
      for(let k=0;k<3;k++)n[i+k]=u*m[k]+v*m[3+k]+w*m[6+k]+(i===9?m[9+k]:0);
    }
    this.m=n;
  }
  pop(){this.m=this.stack.pop()}
  color(hex){
    let c=this.colors.get(hex);
    if(!c){
      const a=parseInt(hex.slice(1),16);
      c=[(a>>16)/255,((a>>8)&255)/255,(a&255)/255];
      this.colors.set(hex,c);
    }
    return c;
  }
  point(x,y,z,col){
    const m=this.m,v=this.v,f=this.flash;
    let i=this.n;
    v[i++]=m[0]*x+m[3]*y+m[6]*z+m[9];
    v[i++]=m[1]*x+m[4]*y+m[7]*z+m[10];
    v[i++]=m[2]*x+m[5]*y+m[8]*z+m[11];
    v[i++]=col[0]+f;v[i++]=col[1]+f;v[i++]=col[2]+f;
    v[i++]=this.opacity;
    this.n=i;
  }
  tri(a,b,c,color){
    const co=this.color(color);
    this.point(a[0],a[1],a[2],co);this.point(b[0],b[1],b[2],co);this.point(c[0],c[1],c[2],co);
  }
  shape(vertices,indices,col){
    const c=this.color(col);
    for(let j=0;j<indices.length;j++){
      const p=vertices[indices[j]];
      this.point(p[0],p[1],p[2],c);
    }
  }
  box(x,y,z,w,h,d,col){
    const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,k=z+d/2;
    this.shape([[a,c,f],[a,c,k],[a,e,k],[a,e,f],[b,c,f],[b,c,k],[b,e,k],[b,e,f]],
      [0,1,2,0,2,3,4,5,6,4,6,7,0,3,4,3,4,7,1,2,5,2,5,6,0,1,4,1,4,5,2,3,6,3,6,7],col);
  }
// Keep the original triangle order and float precision. Adjacent faces
  // share transformed corners, including the separate seam at the last slice.
  surface(n,rows,caps){
    const key=n*65536+rows*4+caps;
    let mesh=this.surfaces.get(key);
    if(mesh)return mesh;
    const ring=n+1,sn=Math.sin(2*Math.PI/n),cs=Math.cos(2*Math.PI/n);
    const sin=[0],cos=[1],indices=[];
    for(let i=0;i<n;i++){
      sin.push(sin[i]*cs+cos[i]*sn);
      cos.push(cos[i]*cs-sin[i]*sn);
    }
    const center=ring*(rows+1);
    for(let j=1;j<=rows;j++){
      for(let i=0;i<n;i++){
        const lo=(j-1)*ring+i,hi=lo+ring;
        if(caps?caps&1:j>1){
          indices.push(lo,lo+1,hi);
          if(caps)indices.push(center,lo,lo+1);
        }
        if(caps?caps&2:j<rows){
          indices.push(hi,hi+1,lo+1);
          if(caps)indices.push(center+1,hi,hi+1);
        }
      }
    }
    const radius=[],latitude=[];
    if(!caps)for(let j=0;j<=rows;j++){
      radius.push(Math.sin(Math.PI*j/rows));latitude.push(Math.cos(Math.PI*j/rows));
    }
    mesh={sin,cos,indices,xyz:new Float32Array((center+2)*3),radius,latitude};
    this.surfaces.set(key,mesh);
    return mesh;
  }
  row(mesh,j,x,y,z,rx,rz){
    const {sin,cos,xyz}=mesh,m=this.m;
    let k=j*sin.length*3;
    for(let i=0;i<sin.length;i++){
      const a=x+rx*sin[i],b=z+rz*cos[i];
      xyz[k++]=m[0]*a+m[3]*y+m[6]*b+m[9];
      xyz[k++]=m[1]*a+m[4]*y+m[7]*b+m[10];
      xyz[k++]=m[2]*a+m[5]*y+m[8]*b+m[11];
    }
  }
  expand(mesh,col,ramp){
    const {xyz,indices}=mesh,v=this.v,c=this.color(col);
    const r=c[0]+this.flash,g=c[1]+this.flash,b=c[2]+this.flash,o=this.opacity;
    let k=this.n;
    for(let i=0;i<indices.length;i++){
      const j=indices[i]*3;
      v[k++]=xyz[j];v[k++]=xyz[j+1];v[k++]=xyz[j+2];
      if(ramp){
        const rgb=ramp[mesh.shade[indices[i]]];v[k++]=rgb[0];v[k++]=rgb[1];v[k++]=rgb[2];
      }else{v[k++]=r;v[k++]=g;v[k++]=b}
      v[k++]=ramp?254/255:o;
    }
    this.n=k;
  }
  tube(x,y,z,rb,rt,h,col,n=8){
    if(!rb&&!rt)return;
    if(this.simple&&n>5)n=5;
    const mesh=this.surface(n,1,(rb?1:0)+(rt?2:0)),m=this.m,q=mesh.xyz;
    this.row(mesh,0,x,y-h/2,z,rb,rb);
    this.row(mesh,1,x,y+h/2,z,rt,rt);
    let k=q.length-6;
    for(let i=0;i<2;i++){
      const a=i?y+h/2:y-h/2;
      for(let j=0;j<3;j++)q[k++]=m[j]*x+m[j+3]*a+m[j+6]*z+m[j+9];
    }
    this.expand(mesh,col);
  }
  ball(x,y,z,rx,ry,rz,col,n=8,r=5){
    if(this.simple){n=Math.min(n,6);r=Math.min(r,3)}
    const mesh=this.surface(n,r,0);
    this.row(mesh,0,x,y-ry,z,0,0);
    for(let j=1;j<=r;j++){
      const rd=mesh.radius[j];
      this.row(mesh,j,x,y-ry*mesh.latitude[j],z,rx*rd,rz*rd);
    }
    const ramp=this.closeup&&n>=7&&this.opacity===1&&!this.flash?this.roundLight(mesh,col):null;
    this.expand(mesh,col,ramp);
  }
  // A painted patch is a curved mesh with per-vertex colour. The same mesh
  // works on the packed and fallback path. Keep it in the actor's draw call.
  lacquer(part){
    const {v,ix,c}=part,o=this.opacity;
    if(this.closeup&&o===1)this.opacity=254/255;
    if(this.ix){
      const base=this.n>>2;
      for(let j=0,k=0;j<c.length;j++,k+=3)this.vert(v[k],v[k+1],v[k+2],this.tint(c[j]));
      this.addFaces(base,ix);
    }else{
      for(let j=0;j<ix.length;j++){
        const i=ix[j],k=i*3;this.point(v[k],v[k+1],v[k+2],c[i]);
      }
    }
    this.opacity=o;
  }
  // Approximate the smooth normal on a unit sphere, rotate the light once per
  // joint and share a small ramp per material. No per-frame vertex allocations.
  roundLight(mesh,col){
    const ramps=this.ramps||=new Map();
    let ramp=ramps.get(col);
    if(!ramp){
      const c=this.color(col);ramp=[];
      for(let i=0;i<32;i++){
        // Warm key and a cool fill on white fur. Reserve alpha byte 254 for a
        // fully opaque pre-lit curved surface in close-ups only.
        const f=i/31,glint=f*f*f*.042,light=[c[0]*(.602+.472*f)+glint,c[1]*(.576+.473*f)+.017*(1-f)+glint,c[2]*(.704+.29*f)+.066*(1-f)+.42*glint];
        ramp.push(this.rgba?this.tint(light)&0xfeffffff:light);
      }
      ramps.set(col,ramp);
    }
    const {sin,cos,radius,latitude}=mesh,m=this.m;
    const shade=mesh.shade||=new Uint8Array(radius.length*sin.length);
    const k=1/Math.max(.001,Math.sqrt(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]));
    const x=(-.46*m[0]+.72*m[1]+.51*m[2])*k;
    const y=(-.46*m[3]+.72*m[4]+.51*m[5])*k;
    const z=(-.46*m[6]+.72*m[7]+.51*m[8])*k;
    let n=0;
    for(let j=0;j<radius.length;j++){
      const v=.424-.56*y*latitude[j],h=.56*radius[j];
      for(let i=0;i<sin.length;i++){
        const f=Math.max(0,Math.min(1,v+h*(x*sin[i]+z*cos[i])));
        shade[n++]=Math.round(f*f*(3-2*f)*31);
      }
    }
    return ramp;
  }

  // One soft contact patch is a fan with interpolated vertex alpha.
  // Cache unit circles and submit with the existing mesh.
  static discs=new Map();
  static disc(n){
    let unit=Geometry.discs.get(n);
    if(!unit){
      unit=new Float32Array(2*(n+1));
      for(let i=0;i<=n;i++){
        unit[i*2]=Math.cos(i*2*Math.PI/n);unit[i*2+1]=Math.sin(i*2*Math.PI/n);
      }
      Geometry.discs.set(n,unit);
    }
    return unit;
  }
  pool(x,y,z,rx,rz,col,alpha,n=12){
    const unit=Geometry.disc(n);
    const old=this.opacity,c=this.color(col);
    for(let i=0;i<2*n;i+=2){
      this.opacity=alpha;this.point(x,y,z,c);
      this.opacity=0;this.point(x+unit[i]*rx,y,z+unit[i+1]*rz,c);
      this.point(x+unit[i+2]*rx,y,z+unit[i+3]*rz,c);
    }
    this.opacity=old;
  }
  ring(x,y,z,r,thick,col,start=0,end=Math.PI*2,n=48){
    const c=this.color(col),d=(end-start)/n,q=r-thick;
    let a=Math.sin(start),b=Math.cos(start);
    for(let i=1;i<=n;i++){
      const s=Math.sin(start+d*i),t=Math.cos(start+d*i);
      this.point(x+r*a,y,z+r*b,c);this.point(x+r*s,y,z+r*t,c);this.point(x+q*a,y,z+q*b,c);
      // On a solid disc the inner edge collapses to a single point.
      // Match the indexed fan and omit its zero-area second triangle.
      if(q){this.point(x+q*a,y,z+q*b,c);this.point(x+q*s,y,z+q*t,c);this.point(x+r*s,y,z+r*t,c)}
      a=s;b=t;
    }
  }
}
// Each corner travels to the GPU once. Flat face lighting still uses screen derivatives.
// Legacy WebGL implementations lacking 32-bit indices retain the triangle-list path.
class DrawMesh extends Geometry{
  constructor(){
    super(true);
    this.ix=new Uint32Array(360000);
    this.rgba=new Uint32Array(this.v.buffer);
    this.ni=0;
  }
  get count(){return this.ni}
  tint(c){
    // Store half-range RGB to preserve the overbright part of hit flashes.
    const f=this.flash,byte=127.5;
    return (Math.min(255,(c[0]+f)*byte+.5)|0)|
      (Math.min(255,(c[1]+f)*byte+.5)<<8)|(Math.min(255,(c[2]+f)*byte+.5)<<16)|
      (Math.max(0,Math.min(255,this.opacity*255+.5))<<24);
  }
  vert(x,y,z,color){
    const v=this.v,m=this.m;let i=this.n;
    v[i++]=m[0]*x+m[3]*y+m[6]*z+m[9];
    v[i++]=m[1]*x+m[4]*y+m[7]*z+m[10];
    v[i++]=m[2]*x+m[5]*y+m[8]*z+m[11];
    this.rgba[i++]=color;this.n=i;
  }
  point(x,y,z,col){
    this.ix[this.ni++]=this.n>>2;
    this.vert(x,y,z,this.tint(col));
  }
  box(x,y,z,w,h,d,col){
    const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,k=z+d/2;
    const rgb=this.tint(this.color(col)),start=this.n>>2;
    this.vert(a,c,f,rgb);this.vert(a,c,k,rgb);this.vert(a,e,k,rgb);this.vert(a,e,f,rgb);
    this.vert(b,c,f,rgb);this.vert(b,c,k,rgb);this.vert(b,e,k,rgb);this.vert(b,e,f,rgb);
    this.addFaces(start,DrawMesh.cube);
  }
  shape(vertices,indices,col){
    const start=this.n>>2,rgb=this.tint(this.color(col));
    for(let i=0;i<vertices.length;i++){
      const p=vertices[i];this.vert(p[0],p[1],p[2],rgb);
    }
    this.addFaces(start,indices);
  }
  pool(x,y,z,rx,rz,col,alpha,n=12){
    const unit=Geometry.disc(n),old=this.opacity,center=this.n>>2,ix=this.ix;
    this.opacity=alpha;
    const tint=this.tint(this.color(col)),edge=tint&0xffffff;
    this.opacity=old;
    this.vert(x,y,z,tint);
    let k=this.ni;
    for(let i=0;i<=n;i++){
      this.vert(x+unit[2*i]*rx,y,z+unit[2*i+1]*rz,edge);
      if(!i)continue;
      ix[k++]=center;ix[k++]=center+i;ix[k++]=center+i+1;
    }
    this.ni=k;
  }
  static cube=new Uint8Array([0,1,2,0,2,3,4,5,6,4,6,7,0,3,4,3,4,7,1,2,5,2,5,6,0,1,4,1,4,5,2,3,6,3,6,7]);
  addFaces(start,indices){
    let p=this.ni;const dst=this.ix;
    for(let i=0;i<indices.length;i++)dst[p++]=start+indices[i];
    this.ni=p;
  }
  expand(mesh,col,ramp){
    const v=this.v,rgb=this.tint(this.color(col)),src=mesh.xyz,start=this.n>>2;
    const limit=mesh.radius.length?src.length-6:src.length;
    let p=this.n;
    for(let i=0;i<limit;i+=3){
      v[p++]=src[i];v[p++]=src[i+1];v[p++]=src[i+2];this.rgba[p++]=ramp?ramp[mesh.shade[i/3]]:rgb;
    }
    this.n=p;this.addFaces(start,mesh.indices);
  }
  ring(x,y,z,r,thick,col,start=0,end=Math.PI*2,n=48){
    const rgb=this.tint(this.color(col)),d=(end-start)/n,q=r-thick,ix=this.ix;
    let j=this.ni;
    const center=this.n>>2;
    if(!q)this.vert(x,y,z,rgb);
    for(let i=0;i<=n;i++){
      const a=Math.sin(start+i*d),b=Math.cos(start+i*d),p=this.n>>2;
      this.vert(x+r*a,y,z+r*b,rgb);
      if(q)this.vert(x+q*a,y,z+q*b,rgb);
      if(!i)continue;
      if(!q){ix[j++]=p-1;ix[j++]=p;ix[j++]=center}
      else{ix[j++]=p-2;ix[j++]=p;ix[j++]=p-1;ix[j++]=p-1;ix[j++]=p+1;ix[j++]=p}
    }
    this.ni=j;
  }
}
class Stage3D{
  constructor(canvas){
    const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'high-performance'});
    if(!gl)throw Error('Cần bật WebGL để chơi. Hãy cập nhật trình duyệt hoặc Android System WebView.');
    this.indexed=!!gl.getExtension('OES_element_index_uint');
    const p=this.program=gl.createProgram(),ext=gl.getExtension('OES_standard_derivatives');
    function shader(type,src){
      const s=gl.createShader(type);
      gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump';
    shader(gl.VERTEX_SHADER,`
      precision ${precision} float;
      uniform vec3 target;
      uniform vec4 camera;
      uniform vec3 screenPos;
      uniform vec3 turn;
      attribute vec3 vertex; attribute vec4 color;
      varying vec3 pos; varying vec4 tint; varying float fog;
      void main(){
        vec3 v = vertex-target;
        v.xz = vec2(turn.x*v.x-turn.y*v.z,turn.y*v.x+turn.x*v.z);
        float depth = camera.x-camera.y*v.y-camera.z*v.z;
        vec2 xy=vec2(v.x*screenPos.z,camera.z*v.y-camera.y*v.z)*camera.w;
        if(turn.z>0.)gl_Position=vec4(xy/camera.x+screenPos.xy,(depth-camera.x)*.012,1.);
        else gl_Position=vec4(xy+screenPos.xy*depth,depth*1.0016-0.2,depth);
        pos=vertex;tint=color;${this.indexed?'tint.rgb*=2.;':''}fog=turn.z>0.?smoothstep(11.,45.,depth-camera.x):.46*smoothstep(1.,14.,depth-camera.x)+.54*smoothstep(11.,52.,depth-camera.x);
        // Only ground geometry receives depth haze and lamp attenuation.
        // Characters, aiming guides and red warnings keep their contrast.
        if(turn.z>1.5){
          fog=.19*smoothstep(1.,12.,depth-camera.x)+.81*fog;
          // RGB on the static floor quads holds (2u, 2v, 2); dynamic colors never enter here.
          if(tint.b>1.5){
            tint=vec4(tint.rg*.5,turn.z>2.5?.34:1.,tint.b>1.9?-1.:-2.);
            if(turn.z>2.5)fog*=.27;
          }else if(turn.z>2.5){
            if(tint.r>tint.b){
              tint.rgb*=vec3(.68,.71,.82);
              if(tint.a<.99)tint.a=0.;
            }
            tint.rgb*=vec3(.56,.61,.72);fog*=.32;
          }
        }
      }`);
    shader(gl.FRAGMENT_SHADER,(ext?'#extension GL_OES_standard_derivatives : enable\n':'')+`
      precision ${precision} float;
      varying vec4 tint; varying vec3 pos; varying float fog;
      uniform vec3 mist;
      uniform sampler2D paving,deck;
      uniform vec3 portraitLight;
      void main(){
        vec3 n=`+(ext?'normalize(cross(dFdx(pos),dFdy(pos)))':'vec3(0.,1.,0.)')+`;
        // Occluded parts of Mướp only. A single flat output keeps the colour
        // independent of overlapping fur, armour and weapon triangles.
        if(portraitLight.r<0.){
          vec3 jade=mix(vec3(.043,.44,.49),vec3(.58,1.,.88),smoothstep(.16,2.07,pos.y));
          gl_FragColor=vec4(jade,1.);
          return;
        }
        if(portraitLight.r>0.&&tint.a>.994&&tint.a<.998){
          gl_FragColor=vec4(mix(tint.rgb*portraitLight,mist,fog*.96),1.);
          return;
        }
        // Polished facets use a broad band of reflected sky, a narrow edge
        // and a warm bounce. Byte 253 is reserved for solid showroom metal.
        if(portraitLight.r>0.&&tint.a>.9900&&tint.a<.994){
          float d=dot(n,vec3(-.34,.73,.59));
          float horizon=smoothstep(-.15,.34,d);
          float edge=pow(max(0.,1.-abs(n.z)),3.);
          float band=1.-smoothstep(.03,.17,abs(d-.72));
          vec3 m=tint.rgb*(vec3(.55,.53,.66)+horizon*vec3(.56,.51,.41));
          m+=vec3(.22,.245,.25)*band+vec3(.24,.151,.062)*edge;
          gl_FragColor=vec4(mix(m*portraitLight,mist,fog*.96),1.);
          return;
        }
        if(tint.a<-.5){
          vec3 stone=tint.a< -1.5?texture2D(deck,tint.rg).rgb:texture2D(paving,tint.rg).rgb;
          vec2 edge=abs(tint.rg-.5);
          stone*=1.-.095*smoothstep(.34,.51,max(edge.x,edge.y));
          if(tint.b<.5)stone*=vec3(.43,.49,.63);
          gl_FragColor=vec4(mix(stone,mist,.48*fog),1.);
          return;
        }
        float l=dot(n,vec3(-.48,.75,.46));
        float sun=smoothstep(-.22,.79,l);
        vec3 c=tint.rgb*(vec3(.76,.79,.87)+sun*vec3(.37,.31,.23));
        float rim=max(dot(n,vec3(.77,.42,-.46)),0.);
        c+=vec3(.13,.082,.036)*rim*rim*rim;
        if(portraitLight.r>0.){
          // A warm key, cool bounce and a narrow grazing light. Only the close-up
          // receives this treatment. Glints and warning areas in a fight do not.
          float wrap=smoothstep(-.52,.68,l);
          float edge=1.-clamp(n.z*.99+n.y*.12,0.,1.);
          vec3 lit=tint.rgb*(vec3(.75,.755,.824)+vec3(.29,.26,.196)*wrap);
          lit+=edge*edge*vec3(.12,.079,.042)*(.6+.4*n.y);
          lit+=smoothstep(.82,1.,l)*vec3(.037,.027,.014);
          c=lit*portraitLight;
        }
        gl_FragColor=vec4(mix(c,mist,fog*.96),tint.a);
      }`);
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    this.geo=this.indexed?new DrawMesh():new Geometry();
    if(this.indexed){this.baseIndices=gl.createBuffer();this.movingIndices=gl.createBuffer()}
    this.base=gl.createBuffer();this.moving=gl.createBuffer();
    this.attrs=['vertex','color'].map(s=>gl.getAttribLocation(p,s));
    this.loc=Object.fromEntries(['target','camera','screenPos','mist','turn','portraitLight'].map(s=>[s,gl.getUniformLocation(p,s)]));
    for(const attr of this.attrs)gl.enableVertexAttribArray(attr);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);// Source RGB is straight. Keep covered destinations opaque when layering a
    // soft cast shadow on top of the floor and the alpha canvas over the mural.
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    // Bind neutral texels for studio and for devices using the geometric fallback.
    this.sheet=this.sheetAt(0);this.bridgeSheet=this.sheetAt(1);
    gl.uniform1i(gl.getUniformLocation(p,'deck'),1);
    gl.clearColor(0,0,0,0);
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
  }
  sheetAt(unit){
    const gl=this.gl,sheet=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,sheet);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([140,172,158,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    return sheet;
  }
  prepareFloor(map){
    if(typeof Image==='undefined'||location.protocol==='file:')return;
    if(this.floorWanted===map&&this.bridgePending)return;
    this.floorWanted=map;
    const request=(unit,name)=>{
      const pic=new Image(),gl=this.gl;
      const stale=()=>!unit&&this.floorWanted!==map;
      const fail=()=>{if(unit)this.bridgePending=false;else if(!stale())this.floorWanted=null};
      pic.decoding='async';pic.fetchPriority='low';
      pic.onload=()=>{
        if(stale()||gl.isContextLost())return;
        // Only power-of-two sheets: mipmaps are valid even on a WebGL 1 phone.
        if(pic.naturalWidth!==1024||pic.naturalHeight!==(unit?512:1024))return fail();
        try{
          gl.activeTexture(gl.TEXTURE0+unit);
          gl.bindTexture(gl.TEXTURE_2D,unit?this.bridgeSheet:this.sheet);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          if(unit)this.bridgeReady=true;else this.floorMap=map;
        }catch{fail()}finally{gl.activeTexture(gl.TEXTURE0)}
      };
      pic.onerror=fail;pic.src=name;
    };
    if(!this.bridgePending){this.bridgePending=true;request(1,'cau.webp')}
    if(this.floorMap!==map)request(0,'nen-'+map+'.webp');
  }
  upload(buffer,mode){
    const gl=this.gl,g=this.geo,count=g.count;
    if(g.n>g.v.length||this.indexed&&g.ni>g.ix.length)throw Error('Vượt giới hạn số đỉnh');
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,g.v.subarray(0,g.n),mode);
    if(this.indexed){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer===this.base?this.baseIndices:this.movingIndices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.ix.subarray(0,g.ni),mode);
      g.ni=0;
    }
    g.n=0;return count;
  }
  bake(){
    this.count=this.upload(this.base,this.gl.STATIC_DRAW);
    this.groups=this.geo.regions;
    this.geo.regions=null;
  }
  bind(buffer){
    const gl=this.gl,packed=this.indexed;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.vertexAttribPointer(this.attrs[0],3,gl.FLOAT,false,packed?16:28,0);
    gl.vertexAttribPointer(this.attrs[1],4,packed?gl.UNSIGNED_BYTE:gl.FLOAT,packed,packed?16:28,12);
    if(packed)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer===this.base?this.baseIndices:this.movingIndices);
  }
  submit(start,count){
    if(!count)return;
    const gl=this.gl;
    if(this.indexed)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,start*4);
    else gl.drawArrays(gl.TRIANGLES,start,count);
  }
  draw(buffer,count,start=0){this.bind(buffer);this.submit(start,count)}
  camera(x,y,z,dist,angle,focal,sx,sy,mist,ortho=false){
    const gl=this.gl,l=this.loc;
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const s=Math.sin(angle),c=Math.cos(angle);
    const ca=ortho?Math.cos(ISO):1,sa=ortho?Math.sin(ISO):0;
    const light=ortho&&this.landscape;
    gl.uniform3f(l.turn,ca,sa,light?(this.blackout?3:2):Number(ortho));
    gl.uniform3f(l.target,x,y,z);
    gl.uniform4f(l.camera,dist,s,c,focal);
    gl.uniform3f(l.screenPos,sx,sy,gl.canvas.height/gl.canvas.width);
    gl.uniform3fv(l.mist,this.geo.color(mist));
    if(ortho)gl.uniform3f(l.portraitLight,0,0,0);
    else if(this.floorWanted===3)gl.uniform3f(l.portraitLight,1.01,.93,1.03);
    else if(this.floorWanted===1)gl.uniform3f(l.portraitLight,1.03,.94,.9);
    else if(this.floorWanted===2)gl.uniform3f(l.portraitLight,.95,1.,1.06);
    else gl.uniform3f(l.portraitLight,1.,1.,1.);
    this.project=(u,v,w)=>{
      const scale=.5*focal*innerHeight/(ortho?dist:dist-s*(v-y)-c*(w-z));
      return [(1+sx)*innerWidth*.5+((u-x)*ca-(w-z)*sa)*scale,(1-sy)*innerHeight*.5+(((w-z)*ca+(u-x)*sa)*s-(v-y)*c)*scale];
    };
    if(!this.count)return;
    this.bind(this.base);
    if(!ortho||!this.groups){
      this.submit(0,this.count);if(light)gl.uniform3f(l.turn,ca,sa,1);return;
    }
    // Conservative orthographic extents. A bridge remains visible from either shore.
    const halfH=dist/focal,halfW=halfH*gl.canvas.width/gl.canvas.height;
    let first=0,last=0;
    for(let i=0;i<this.groups.length;i++){
      const {zone:q,start}=this.groups[i],end=this.groups[i+1]?.start??this.count;
      if(q){
        const dx=q.x-x,dz=q.z-z;
        if(Math.abs(ca*dx-sa*dz)>halfW+Math.abs(ca)*q.hx+Math.abs(sa)*q.hz+5||
           Math.abs(sa*dx+ca*dz)>(halfH+5)/s+Math.abs(sa)*q.hx+Math.abs(ca)*q.hz+5)continue;
      }
      if(start!==last){this.submit(first,last-first);first=start}
      last=end;
    }
    this.submit(first,last-first);
    if(light)gl.uniform3f(l.turn,ca,sa,1);
  }
  end(solid,heroStart=0,heroEnd=0){
    const gl=this.gl,total=this.upload(this.moving,gl.STREAM_DRAW);
    if(heroStart&&heroEnd>heroStart){
      // Keep the actual foreground depth. Draw only hidden triangles in jade,
      // then draw the visible hero, pet and effects normally. No extra FBO.
      this.draw(this.moving,heroStart);
      gl.depthMask(false);gl.depthFunc(gl.GREATER);
      gl.uniform3f(this.loc.portraitLight,-1,0,0);
      this.submit(heroStart,heroEnd-heroStart);
      gl.uniform3f(this.loc.portraitLight,0,0,0);
      gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
      this.submit(heroStart,solid-heroStart);
    }else this.draw(this.moving,solid);
    if(total>solid){
      // The opaque pass already bound the moving buffer and its attributes.
      gl.depthMask(false);
      this.submit(solid,total-solid);
      gl.depthMask(true);
    }
  }
}
