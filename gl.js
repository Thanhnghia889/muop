'use strict';
// Một lưới tĩnh cho đảo, một lưới động dùng lại cho nhân vật và hiệu ứng.
class Geometry {
  constructor(){
    this.v=new Float32Array(9*200000);
    this.n=0;
    this.stack=[];
    this.m=[1,0,0,0,1,0,0,0,1,0,0,0];
    this.colors=new Map();this.surfaces=new Map();
    this.flash=0;
    this.opacity=1;
  }
  push(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){
    const m=this.m;this.stack.push(m);
    const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
    const n=[(c*e+d*b*f)*s,a*f*s,(c*b*f-d*e)*s,(d*b*e-c*f)*s,a*e*s,(d*f+c*b*e)*s,d*a*s,-b*s,c*a*s,x,y,z];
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
    mesh={sin,cos,indices,xyz:new Float32Array((center+2)*3)};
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
  expand(mesh,col){
    const {xyz,indices}=mesh,v=this.v,c=this.color(col);
    const r=c[0]+this.flash,g=c[1]+this.flash,b=c[2]+this.flash,o=this.opacity;
    let k=this.n;
    for(let i=0;i<indices.length;i++){
      const j=indices[i]*3;
      v[k++]=xyz[j];v[k++]=xyz[j+1];v[k++]=xyz[j+2];
      v[k++]=r;v[k++]=g;v[k++]=b;v[k++]=o;
    }
    this.n=k;
  }
  tube(x,y,z,rb,rt,h,col,n=8){
    if(!rb&&!rt)return;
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
    const mesh=this.surface(n,r,0);
    this.row(mesh,0,x,y-ry,z,0,0);
    for(let j=1;j<=r;j++){
      const theta=Math.PI*j/r,rd=Math.sin(theta);
      this.row(mesh,j,x,y-ry*Math.cos(theta),z,rx*rd,rz*rd);
    }
    this.expand(mesh,col);
  }

  ring(x,y,z,r,thick,col,start=0,end=Math.PI*2,n=48){
    const c=this.color(col),d=(end-start)/n,q=r-thick;
    let a=Math.sin(start),b=Math.cos(start);
    for(let i=1;i<=n;i++){
      const s=Math.sin(start+d*i),t=Math.cos(start+d*i);
      this.point(x+r*a,y,z+r*b,c);this.point(x+r*s,y,z+r*t,c);this.point(x+q*a,y,z+q*b,c);
      this.point(x+q*a,y,z+q*b,c);this.point(x+q*s,y,z+q*t,c);this.point(x+r*s,y,z+r*t,c);
      a=s;b=t;
    }
  }
}
class Stage3D{
  constructor(canvas){
    const gl=this.gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'high-performance'});
    if(!gl)throw Error('Cần bật WebGL để chơi. Hãy cập nhật trình duyệt hoặc Android System WebView.');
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
        pos=vertex;tint=color;fog=turn.z>0.?smoothstep(11.,45.,depth-camera.x):.46*smoothstep(1.,14.,depth-camera.x)+.54*smoothstep(11.,52.,depth-camera.x);
      }`);
    shader(gl.FRAGMENT_SHADER,(ext?'#extension GL_OES_standard_derivatives : enable\n':'')+`
      precision ${precision} float;
      varying vec4 tint; varying vec3 pos; varying float fog;
      uniform vec3 mist;
      void main(){
        vec3 n=`+(ext?'normalize(cross(dFdx(pos),dFdy(pos)))':'vec3(0.,1.,0.)')+`;
        float l=dot(n,vec3(-.48,.75,.46));
        vec3 c=tint.rgb*(vec3(.66,.68,.8)+max(l,0.)*vec3(.54,.49,.37));
        c+=vec3(.17,.095,.025)*pow(max(dot(n,vec3(.77,.42,-.46)),0.),3.);
        gl_FragColor=vec4(mix(c,mist,fog*.96),tint.a);
      }`);
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    this.geo=new Geometry();
    this.base=gl.createBuffer();this.moving=gl.createBuffer();
    this.attrs=['vertex','color'].map(s=>gl.getAttribLocation(p,s));
    this.loc=Object.fromEntries(['target','camera','screenPos','mist','turn'].map(s=>[s,gl.getUniformLocation(p,s)]));
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);
    canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
    canvas.addEventListener('webglcontextrestored',()=>location.reload());
  }
  upload(buffer,mode){
    const gl=this.gl,g=this.geo;
    if(g.n>g.v.length)throw Error('Vượt giới hạn số đỉnh');
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,g.v.subarray(0,g.n),mode);
    const count=g.n/7;g.n=0;return count;
  }
  bake(){this.count=this.upload(this.base,this.gl.STATIC_DRAW)}
  draw(buffer,count,start=0){
    const gl=this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    this.attrs.forEach((a,i)=>{gl.vertexAttribPointer(a,i?4:3,gl.FLOAT,false,28,i*12);gl.enableVertexAttribArray(a)});
    gl.drawArrays(gl.TRIANGLES,start,count);
  }
  camera(x,y,z,dist,angle,focal,sx,sy,mist,ortho=false){
    const gl=this.gl,l=this.loc;
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const s=Math.sin(angle),c=Math.cos(angle);
    const ca=ortho?Math.cos(ISO):1,sa=ortho?Math.sin(ISO):0;
    gl.uniform3f(l.turn,ca,sa,Number(ortho));
    gl.uniform3f(l.target,x,y,z);
    gl.uniform4f(l.camera,dist,s,c,focal);
    gl.uniform3f(l.screenPos,sx,sy,gl.canvas.height/gl.canvas.width);
    gl.uniform3fv(l.mist,this.geo.color(mist));
    this.project=(u,v,w)=>{
      const scale=.5*focal*innerHeight/(ortho?dist:dist-s*(v-y)-c*(w-z));
      return [(1+sx)*innerWidth*.5+((u-x)*ca-(w-z)*sa)*scale,(1-sy)*innerHeight*.5+(((w-z)*ca+(u-x)*sa)*s-(v-y)*c)*scale];
    };
    this.draw(this.base,this.count);
  }
  end(solid){
    const gl=this.gl,total=this.upload(this.moving,gl.STREAM_DRAW);
    this.draw(this.moving,solid);
    if(total>solid){
      // The opaque pass already bound the moving buffer and its attributes.
      gl.depthMask(false);
      gl.drawArrays(gl.TRIANGLES,solid,total-solid);
      gl.depthMask(true);
    }
  }
}
