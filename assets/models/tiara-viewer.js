/* Local WebGL2 viewer for the collection's uncompressed GLB models. */
(()=>{'use strict';
window.RamcesTiara={async mount(canvas,url,{signal}={}){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});if(!gl)throw Error('WebGL 2 no disponible');
 let alive=true,frame=0,resources=[],observer,events=[];
 const bind=(el,n,f,o)=>{el.addEventListener(n,f,o);events.push([el,n,f,o]);};
 const dispose=()=>{alive=false;cancelAnimationFrame(frame);observer?.disconnect();events.forEach(([el,n,f,o])=>el.removeEventListener(n,f,o));resources.forEach(([fn,r])=>gl[fn](r));};
 try{
 const res=await fetch(url,{signal});if(!res.ok)throw Error('Modelo HTTP '+res.status);const bytes=await res.arrayBuffer(),dv=new DataView(bytes);if(dv.getUint32(0,true)!==0x46546c67)throw Error('GLB inválido');const len=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len))),bin=28+len;
 const shader=(kind,src)=>{const s=gl.createShader(kind);resources.push(['deleteShader',s]);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const prog=gl.createProgram();resources.push(['deleteProgram',prog]);gl.attachShader(prog,shader(gl.VERTEX_SHADER,`#version 300 es
 in vec3 p;in vec3 n;in vec2 uv;uniform mat3 rot;uniform vec3 center;uniform float scale;uniform float aspect;out vec3 N;out vec3 P;out vec2 U;void main(){P=rot*(p-center)*scale;N=rot*n;U=uv;gl_Position=vec4(P.x*min(1.0,1.0/aspect),P.y*min(aspect,1.0),-P.z*.3,1.0);}`));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;in vec3 N;in vec3 P;in vec2 U;uniform sampler2D col;uniform sampler2D nm;uniform sampler2D mr;uniform vec3 tint;uniform float roughFactor;uniform float metalFactor;uniform float normalStrength;out vec4 outColor;
 float panel(vec3 r,vec3 d,float sharp){return pow(max(dot(r,normalize(d)),0.0),sharp);}
 void main(){vec3 normal=normalize(N);vec3 base=texture(col,U).rgb*tint;vec2 du=dFdx(U),dv=dFdy(U);vec3 dp=dFdx(P),dq=dFdy(P);float det=du.x*dv.y-du.y*dv.x;if(abs(det)>1e-10){vec3 t=(dp*dv.y-dq*du.y)/det;vec3 b=(-dp*dv.x+dq*du.x)/det;t=normalize(t-normal*dot(normal,t));b=normalize(b-normal*dot(normal,b));vec3 map=texture(nm,U).rgb*2.0-1.0;normal=normalize(normal+normalStrength*(t*map.x+b*map.y));}float rough=clamp(texture(mr,U).g*roughFactor,.04,1.);vec3 r=reflect(vec3(0.,0.,-1.),normal);float sharp=mix(65.,9.,rough);float l=.30+.58*panel(r,vec3(-.6,.9,1.),3.)+.48*panel(r,vec3(.9,.15,.7),10.)+.25*panel(r,vec3(-.8,-.5,.5),6.)+.32*panel(r,vec3(0.,1.,.1),4.);float hi=.55*panel(r,vec3(-.4,.7,1.),sharp)+.4*panel(r,vec3(.8,.1,1.),sharp);vec3 color=base*(l+.25*abs(normal.z))+vec3(hi)*mix(.45,1.,metalFactor);outColor=vec4(clamp(color,0.,1.),1.);}`));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const u=n=>gl.getUniformLocation(prog,n),a=n=>gl.getAttribLocation(prog,n);
 const componentArrays={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
 const acc=i=>{
   const ac=j.accessors[i],v=j.bufferViews[ac.bufferView];
   const offset=bin+(v.byteOffset||0)+(ac.byteOffset||0);
   const size={SCALAR:1,VEC2:2,VEC3:3}[ac.type];
   return new componentArrays[ac.componentType](bytes,offset,ac.count*size);
 };
 const draws=[];
 for(const mesh of j.meshes)for(const primitive of mesh.primitives){
   const vao=gl.createVertexArray();resources.push(['deleteVertexArray',vao]);gl.bindVertexArray(vao);
   for(const [name,key,size] of [['p','POSITION',3],['n','NORMAL',3],['uv','TEXCOORD_0',2]]){
     const index=primitive.attributes[key];
     if(index===undefined&&key==='TEXCOORD_0')continue;
     const buffer=gl.createBuffer();resources.push(['deleteBuffer',buffer]);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
     gl.bufferData(gl.ARRAY_BUFFER,acc(index),gl.STATIC_DRAW);gl.enableVertexAttribArray(a(name));
     gl.vertexAttribPointer(a(name),size,gl.FLOAT,false,0,0);
   }
   const buffer=gl.createBuffer();resources.push(['deleteBuffer',buffer]);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
   const indices=acc(primitive.indices);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
   draws.push([vao,indices.length,primitive.material||0,j.accessors[primitive.indices].componentType]);
 }
 gl.bindVertexArray(null);
 const makeTex=(bitmap,pixel)=>{const tex=gl.createTexture();resources.push(['deleteTexture',tex]);gl.bindTexture(gl.TEXTURE_2D,tex);if(bitmap){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixel));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);}gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;};
 const white=makeTex(null,[255,255,255,255]),normal=makeTex(null,[128,128,255,255]);const textures=[];
 for(const t of j.textures||[]){const im=j.images[t.source],v=j.bufferViews[im.bufferView];const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes,bin+(v.byteOffset||0),v.byteLength)],{type:im.mimeType}));try{signal?.throwIfAborted();textures.push(makeTex(bitmap));}finally{bitmap.close();}}
 const materials=j.materials.map(m=>{const p=m.pbrMetallicRoughness||{};return {color:textures[p.baseColorTexture?.index]||white,normal:textures[m.normalTexture?.index]||normal,mr:textures[p.metallicRoughnessTexture?.index]||white,tint:(p.baseColorFactor||[1,1,1,1]).slice(0,3),rough:p.roughnessFactor??1,metal:p.metallicFactor??1,normalStrength:m.normalTexture?.scale??0};});
 const uniforms=Object.fromEntries(['col','nm','mr','tint','roughFactor','metalFactor','normalStrength','rot','scale','aspect'].map(k=>[k,u(k)]));gl.uniform1i(uniforms.col,0);gl.uniform1i(uniforms.nm,1);gl.uniform1i(uniforms.mr,2);
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const m of j.meshes)for(const p of m.primitives){const ac=j.accessors[p.attributes.POSITION];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],ac.min[i]);hi[i]=Math.max(hi[i],ac.max[i]);}}gl.uniform3fv(u('center'),lo.map((v,i)=>(v+hi[i])/2));const baseScale=1.65/Math.max(...hi.map((v,i)=>v-lo[i]));gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 let x=-.12,y=.12,zoom=1,auto=false,last=0,dirty=true;const pointers=new Map();let pinch=0;
 function draw(t){if(!alive)return;frame=requestAnimationFrame(draw);if(auto&&last){y+=Math.min(t-last,60)*.00033;dirty=true;}last=t;if(!dirty)return;dirty=false;const dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);gl.uniformMatrix3fv(u('rot'),false,new Float32Array([cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]));gl.uniform1f(u('scale'),baseScale*zoom);gl.uniform1f(u('aspect'),w/h);for(const [vao,count,mi,indexType] of draws){const m=materials[mi];for(const [unit,tex] of [[0,m.color],[1,m.normal],[2,m.mr]]){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);}gl.uniform3fv(uniforms.tint,m.tint);gl.uniform1f(uniforms.roughFactor,m.rough);gl.uniform1f(uniforms.metalFactor,m.metal);gl.uniform1f(uniforms.normalStrength,m.normalStrength);gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,count,indexType,0);}}
 const adjust=z=>{zoom=Math.max(.55,Math.min(2.8,z));dirty=true;};const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1]);};bind(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2)pinch=distance();});bind(canvas,'pointermove',e=>{const old=pointers.get(e.pointerId);if(!old)return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const next=distance();if(pinch>0)adjust(zoom*next/pinch);pinch=next;}else{y+=(e.clientX-old[0])*.012;x+=(e.clientY-old[1])*.012;dirty=true;}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])bind(canvas,ev,e=>{pointers.delete(e.pointerId);pinch=0;});bind(canvas,'wheel',e=>{e.preventDefault();adjust(zoom*Math.exp(-e.deltaY*.001));},{passive:false});bind(canvas,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')y-=.2;if(e.key==='ArrowRight')y+=.2;if(e.key==='ArrowUp')x-=.2;if(e.key==='ArrowDown')x+=.2;if(e.key==='+')adjust(zoom*1.1);if(e.key==='-')adjust(zoom/1.1);if(e.key==='Home'){x=-.12;y=.12;zoom=1;}dirty=true;});observer=new ResizeObserver(()=>dirty=true);observer.observe(canvas);frame=requestAnimationFrame(draw);
 return {dispose,rotate(d){y+=d*.25;dirty=true;},zoom(d){adjust(zoom+d);},reset(){x=-.12;y=.12;zoom=1;dirty=true;},setAuto(on){auto=on;}};
 }catch(e){dispose();throw e;}
}};
})();
