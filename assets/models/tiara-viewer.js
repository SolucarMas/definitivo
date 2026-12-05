/* Local WebGL2 viewer for the collection's uncompressed GLB models. */
(()=>{'use strict';
const workerUrl=new URL('subdivide.js?v=1',document.currentScript.src);
window.RamcesTiara={async mount(canvas,url,{signal,highDetail=false,initialScale=1}={}){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});if(!gl)throw Error('WebGL 2 no disponible');
 let alive=true,frame=0,resources=[],observer,events=[],cancelTessellation,settleTimer=0;
 const bind=(el,n,f,o)=>{el.addEventListener(n,f,o);events.push([el,n,f,o]);};
 const dispose=()=>{alive=false;cancelAnimationFrame(frame);clearTimeout(settleTimer);cancelTessellation?.();observer?.disconnect();events.forEach(([el,n,f,o])=>el.removeEventListener(n,f,o));resources.forEach(([fn,r])=>gl[fn](r));};
 try{
 const res=await fetch(url,{signal});if(!res.ok)throw Error('Modelo HTTP '+res.status);const bytes=await res.arrayBuffer(),dv=new DataView(bytes);if(dv.getUint32(0,true)!==0x46546c67)throw Error('GLB inválido');const len=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len))),bin=28+len;
 const shader=(kind,src)=>{const s=gl.createShader(kind);resources.push(['deleteShader',s]);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const prog=gl.createProgram();resources.push(['deleteProgram',prog]);gl.attachShader(prog,shader(gl.VERTEX_SHADER,`#version 300 es
 in vec3 p;in vec3 n;in vec2 uv;uniform mat3 rot;uniform vec3 center;uniform float scale;uniform float aspect;out vec3 N;out vec3 P;out vec2 U;void main(){P=rot*(p-center)*scale;N=rot*n;U=uv;gl_Position=vec4(P.x*min(1.0,1.0/aspect),P.y*min(aspect,1.0),-P.z*.3,1.0);}`));
 gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 N;
 in vec3 P;
 in vec2 U;
 uniform sampler2D col,nm,mr;
 uniform vec3 tint;
 uniform float roughFactor,metalFactor,normalStrength,gemIor;
 out vec4 outColor;

 float softbox(vec3 ray,vec3 direction,vec2 dimensions,float blur){
   vec3 axis=normalize(direction);
   vec3 side=normalize(cross(vec3(0.,1.,0.),axis));
   vec3 up=cross(axis,side);
   float face=dot(ray,axis);
   vec2 offset=abs(vec2(dot(ray,side),dot(ray,up)))/max(face,.1);
   vec2 mask=1.-smoothstep(dimensions-vec2(blur*.4),dimensions+vec2(blur),offset);
   return max(face,0.)*mask.x*mask.y;
 }
 vec3 studio(vec3 ray,float roughness){
   float blur=.026+roughness*.52;
   float key=softbox(ray,vec3(-.47,.48,.91),vec2(.24,.45),blur);
   float fill=softbox(ray,vec3(.81,.16,.59),vec2(.12,.63),blur);
   float top=softbox(ray,vec3(.07,1.,-.23),vec2(.57,.32),blur);
   float rim=softbox(ray,vec3(-.74,.18,-.67),vec2(.14,.56),blur);
   float card=softbox(ray,vec3(.18,-.65,.74),vec2(.56,.26),blur);
   vec3 room=mix(vec3(.062,.063,.072),vec3(.38,.37,.35),smoothstep(-.77,.86,ray.y));
   return room+vec3(2.9,2.73,2.44)*key+vec3(1.54,1.64,1.78)*fill
     +vec3(1.12)*top+vec3(.96,1.09,1.18)*rim+vec3(.35,.29,.23)*card;
 }
 vec3 tone(vec3 color){
   return pow(clamp(color*(2.51*color+.03)/(color*(2.43*color+.59)+.14),0.,1.),vec3(1./2.2));
 }
 void main(){
   vec3 normal=normalize(N);
   vec3 view=vec3(0.,0.,1.);
   vec3 base=pow(texture(col,U).rgb,vec3(2.2))*tint;
   vec2 du=dFdx(U),dv=dFdy(U);
   vec3 dp=dFdx(P),dq=dFdy(P);
   float det=du.x*dv.y-du.y*dv.x;
   if(abs(det)>1e-10&&normalStrength>0.){
     vec3 tangent=(dp*dv.y-dq*du.y)/det;
     vec3 bitangent=(-dp*dv.x+dq*du.x)/det;
     tangent=normalize(tangent-normal*dot(normal,tangent));
     bitangent=normalize(bitangent-normal*dot(normal,bitangent));
     vec3 map=texture(nm,U).rgb*2.-1.;
     normal=normalize(normal+normalStrength*(tangent*map.x+bitangent*map.y));
   }
   if(dot(normal,view)<0.)normal=-normal;
   float roughness=clamp(texture(mr,U).g*roughFactor,.045,.68);
   float grazing=pow(1.-max(dot(view,normal),0.),5.);
   vec3 ray=reflect(-view,normal);
   vec3 reflection=studio(ray,roughness);
   vec3 color;
   if(gemIor>1.){
     float f0=pow((gemIor-1.)/(gemIor+1.),2.);
     float fresnel=f0+(1.-f0)*grazing;
     vec3 entry=refract(-view,normal,1./gemIor);
     vec3 inside=normalize(reflect(entry,normalize(vec3(normal.xy*.65,normal.z+.46))));
     vec3 through=studio(entry,roughness*.73);
     vec3 bounce=studio(inside,roughness*.63);
     vec3 hue=pow(max(base,vec3(.012)),vec3(.56));
     float split=clamp(abs(normal.x*normal.y)*.075,0.,.037);
     vec3 dispersion=vec3(studio(normalize(inside+vec3(split,0.,0.)),roughness).r,
                          bounce.g,studio(normalize(inside-vec3(split,0.,0.)),roughness).b);
     color=mix((through*.46+dispersion*.66)*hue,reflection,fresnel)+hue*.042;
   }else{
     vec3 f0=mix(vec3(.04),base,metalFactor);
     vec3 fresnel=f0+(1.-f0)*grazing;
     vec3 diffuse=base*(.24+.39*max(dot(normal,normalize(vec3(-.43,.6,.8))),0.));
     color=reflection*fresnel+diffuse*(1.-metalFactor);
   }
   outColor=vec4(tone(color),1.);
 }`));
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const u=n=>gl.getUniformLocation(prog,n),a=n=>gl.getAttribLocation(prog,n);
 const componentArrays={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
 const acc=i=>{
   const ac=j.accessors[i],v=j.bufferViews[ac.bufferView];
   const offset=bin+(v.byteOffset||0)+(ac.byteOffset||0);
   const size={SCALAR:1,VEC2:2,VEC3:3}[ac.type];
   return new componentArrays[ac.componentType](bytes,offset,ac.count*size);
 };
 const draws=[],primitives=[];
 const attribute=(name,size,stride=0,offset=0)=>{
   const location=a(name);
   gl.enableVertexAttribArray(location);
   gl.vertexAttribPointer(location,size,gl.FLOAT,false,stride,offset);
 };
 const buffer=(target,data)=>{
   const handle=gl.createBuffer();
   resources.push(['deleteBuffer',handle]);gl.bindBuffer(target,handle);
   gl.bufferData(target,data,gl.STATIC_DRAW);
 };
 for(const mesh of j.meshes)for(const primitive of mesh.primitives){
   const vao=gl.createVertexArray();resources.push(['deleteVertexArray',vao]);gl.bindVertexArray(vao);
   const {POSITION,NORMAL,TEXCOORD_0}=primitive.attributes;
   const positions=acc(POSITION),normals=acc(NORMAL);
   const coordinates=TEXCOORD_0===undefined?null:acc(TEXCOORD_0);
   const indices=acc(primitive.indices);
   const material=primitive.material||0;
   for(const [name,data,size] of [['p',positions,3],['n',normals,3],['uv',coordinates,2]]){
     if(!data)continue;
     buffer(gl.ARRAY_BUFFER,data);
     attribute(name,size);
   }
   buffer(gl.ELEMENT_ARRAY_BUFFER,indices);
   draws.push([vao,indices.length,material,j.accessors[primitive.indices].componentType]);
   if(highDetail)primitives.push({positions,normals,coordinates,indices});
 }
 gl.bindVertexArray(null);
 const makeTex=(bitmap,pixel)=>{const tex=gl.createTexture();resources.push(['deleteTexture',tex]);gl.bindTexture(gl.TEXTURE_2D,tex);if(bitmap){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(pixel));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);}gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;};
 const white=makeTex(null,[255,255,255,255]),normal=makeTex(null,[128,128,255,255]);const textures=[];
 for(const t of j.textures||[]){const im=j.images[t.source],v=j.bufferViews[im.bufferView];const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes,bin+(v.byteOffset||0),v.byteLength)],{type:im.mimeType}));try{signal?.throwIfAborted();textures.push(makeTex(bitmap));}finally{bitmap.close();}}
 const materials=j.materials.map(material=>{
   const p=material.pbrMetallicRoughness||{};
   const metal=p.metallicFactor??1;
   const tint=(p.baseColorFactor||[1,1,1,1]).slice(0,3);
   return {
     color:textures[p.baseColorTexture?.index]||white,normal:textures[material.normalTexture?.index]||normal,
     mr:textures[p.metallicRoughnessTexture?.index]||white,tint,
     rough:(p.roughnessFactor??1)*(metal>.65?.76:1),metal,
     normalStrength:material.normalTexture?(material.normalTexture.scale??1):0,
     gemIor:/circ[oó]n|zircon|cristal/i.test(material.name)?1.93:/violeta|rub[ií]/i.test(material.name)?1.57:0
   };
 });
 const uniforms=Object.fromEntries(['col','nm','mr','tint','roughFactor','metalFactor','normalStrength','gemIor','rot','scale','aspect'].map(k=>[k,u(k)]));gl.uniform1i(uniforms.col,0);gl.uniform1i(uniforms.nm,1);gl.uniform1i(uniforms.mr,2);
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const m of j.meshes)for(const p of m.primitives){const ac=j.accessors[p.attributes.POSITION];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],ac.min[i]);hi[i]=Math.max(hi[i],ac.max[i]);}}gl.uniform3fv(u('center'),lo.map((v,i)=>(v+hi[i])/2));const baseScale=1.65*initialScale/Math.max(...hi.map((v,i)=>v-lo[i]));gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const baseFaces=draws.reduce((total,[,count])=>total+count/3,0);
 let enhancedDraws,enhancedRequested=false,interaction=false;
 let x=-.12,y=.12,zoom=1,auto=false,last=0;
 const pointers=new Map();
 let pinch=0;
 function requestDraw(){if(alive&&!frame)frame=requestAnimationFrame(draw);}
 function draw(t){
   frame=0;
   if(!alive||gl.isContextLost())return;
   if(auto){
     if(last)y+=Math.min(t-last,60)*.00033;
     last=t;
     requestDraw();
   }
   const dpr=Math.min(devicePixelRatio||1,2);
   const w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);
   gl.uniformMatrix3fv(u('rot'),false,new Float32Array([cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]));
   gl.uniform1f(u('scale'),baseScale*zoom);gl.uniform1f(u('aspect'),w/h);
   const render=enhancedRequested&&!interaction&&!auto&&enhancedDraws?enhancedDraws:draws;
   let visibleFaces=0;
   for(const [vao,count,mi,indexType] of render){
     const m=materials[mi];
     for(const [unit,tex] of [[0,m.color],[1,m.normal],[2,m.mr]]){
       gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
     }
     gl.uniform3fv(uniforms.tint,m.tint);gl.uniform1f(uniforms.roughFactor,m.rough);
     gl.uniform1f(uniforms.metalFactor,m.metal);gl.uniform1f(uniforms.normalStrength,m.normalStrength);
     gl.uniform1f(uniforms.gemIor,m.gemIor);gl.bindVertexArray(vao);
     gl.drawElements(gl.TRIANGLES,count,indexType,0);
     visibleFaces+=count/3;
   }
   canvas.dataset.triangles=visibleFaces;
 }
 function prepareHighDetail(){
   const segments=Math.ceil(Math.sqrt(1000001/baseFaces));
   return new Promise((resolve,reject)=>{
     const worker=new Worker(workerUrl);
     function finish(){
       worker.terminate();
       cancelTessellation=null;
     }
     cancelTessellation=()=>{
       finish();
       reject(new DOMException('Carga cancelada','AbortError'));
     };
     worker.onerror=()=>{
       finish();
       reject(new Error('No se pudo preparar la malla de alta definición'));
     };
     worker.onmessage=({data})=>{
       finish();
       try{
         enhancedDraws=data.map(({vertices,triangles,stride},index)=>{
           const vao=gl.createVertexArray();resources.push(['deleteVertexArray',vao]);
           gl.bindVertexArray(vao);buffer(gl.ARRAY_BUFFER,vertices);buffer(gl.ELEMENT_ARRAY_BUFFER,triangles);
           attribute('p',3,stride*4);attribute('n',3,stride*4,12);
           if(stride===8)attribute('uv',2,stride*4,24);
           return [vao,triangles.length,draws[index][2],gl.UNSIGNED_INT];
         });
         gl.bindVertexArray(null);
         if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw new Error('La malla excede la memoria gráfica disponible');
         resolve();
       }catch(error){enhancedDraws=null;reject(error);}
     };
     const inputs=primitives.map(({positions,normals,coordinates,indices})=>({
       positions:positions.slice(),
       normals:normals.slice(),
       coordinates:coordinates?.slice(),
       indices:indices.slice()
     }));
     const transfers=inputs.flatMap(({positions,normals,coordinates,indices})=>
       coordinates?[positions.buffer,normals.buffer,coordinates.buffer,indices.buffer]:
         [positions.buffer,normals.buffer,indices.buffer]);
     worker.postMessage({primitives:inputs,segments},transfers);
   });
 }
 async function setHighDetail(on){
   if(on&&!enhancedDraws)await prepareHighDetail();
   enhancedRequested=on;
   requestDraw();
 }
 function moving(){
   interaction=true;
   clearTimeout(settleTimer);
   settleTimer=setTimeout(()=>{
     interaction=pointers.size>0;
     requestDraw();
   },150);
   requestDraw();
 }
 const adjust=z=>{zoom=Math.max(.55,Math.min(2.8,z));moving();};
 const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1]);};
 bind(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2)pinch=distance();});
 bind(canvas,'pointermove',e=>{const old=pointers.get(e.pointerId);if(!old)return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const next=distance();if(pinch>0)adjust(zoom*next/pinch);pinch=next;}else{y+=(e.clientX-old[0])*.012;x+=(e.clientY-old[1])*.012;moving();}});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])bind(canvas,ev,e=>{pointers.delete(e.pointerId);pinch=0;moving();});
 bind(canvas,'wheel',e=>{e.preventDefault();adjust(zoom*Math.exp(-e.deltaY*.001));},{passive:false});
 bind(canvas,'keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')y-=.2;if(e.key==='ArrowRight')y+=.2;if(e.key==='ArrowUp')x-=.2;if(e.key==='ArrowDown')x+=.2;if(e.key==='+')adjust(zoom*1.1);if(e.key==='-')adjust(zoom/1.1);if(e.key==='Home'){x=-.12;y=.12;zoom=1;}moving();});
 observer=new ResizeObserver(requestDraw);observer.observe(canvas);requestDraw();
 return {dispose,rotate(d){y+=d*.25;moving();},zoom(d){adjust(zoom+d);},reset(){x=-.12;y=.12;zoom=1;moving();},setAuto(on){auto=on;last=0;requestDraw();},setHighDetail:highDetail&&typeof Worker==='function'?setHighDetail:null};
 }catch(e){dispose();throw e;}
}};
})();
