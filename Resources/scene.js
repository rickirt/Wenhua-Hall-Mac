let gl,world,camera,frame,cache,viewerStop,view='room'
function renderer(alpha=true){
 const r=new THREE.WebGLRenderer({alpha,antialias:true,powerPreference:'low-power'})
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.setPixelRatio(Math.min(devicePixelRatio,2));return r
}
function light(scene){
 const T=THREE
 const sky=texture(768,384,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,0,h)
  for(let [stop,color] of [[0,'#eadfc8'],[.4,'#68594b'],[.51,'#292327'],[1,'#b38b61']])gradient.addColorStop(stop,color)
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
  for(let x of [72,148,425,609]){
   c.fillStyle='#fff6df';c.fillRect(x,74,46,108);c.fillRect(x+51,74,15,108)
  }
 })
 sky.mapping=T.EquirectangularReflectionMapping;scene.environment=sky
 scene.add(new T.HemisphereLight(0xfffcf6,0xe2c6ad,1.13))
 for(let [x,y,z,col,i] of [[-4,6,4,0xfff6e7,1.96],[4,3,-4,0xffecce,1.86],[3,2,5,0xe1ebff,.63]]){
  const l=new T.DirectionalLight(col,i);l.position.set(x,y,z);scene.add(l)
 }
}
function release(scene){
 let all=new Set()
 scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)all.add(o.geometry)
  if(o.material)for(let m of [].concat(o.material)){all.add(m);if(m.map)all.add(m.map)}
 })
 for(let x of all)x.dispose();scene.environment?.dispose()
}
function objectView(r,code,w,h){
 const T=THREE,s=new T.Scene(),cam=new T.PerspectiveCamera(30,w/h,.02,20)
 light(s);let obj=relic(code);s.add(obj)
 const k=catalog[code].shape?.[2]
 let pitch=({Q1:.92,G3:.95,WQ1:.99,WT4:.04,WR3:.08,T4:.08,R1:.09,R3:.12,Q3:.48,T5:.18,T6:.13})[code]??(['jadebi','mirror','chain','plaque','arc','split','double'].includes(k)?.12:.26)
 let yaw=code==='Q3'||k==='ding'||k==='cong'?.42:code==='T1'?.16:0
 cam.position.z=2.67;cam.lookAt(0,0,0)
 function show(x=0,y=0,z=1){
  obj.rotation.set(pitch+y,yaw+x,0,'XYZ')
  cam.zoom=z*(w/h<1?w/h:1);cam.updateProjectionMatrix();r.render(s,cam)
 }
 show()
 return {show,dispose:()=>release(s)}
}
function controls(el,update){
 let last=null
 el.onpointerdown=e=>{last=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
 el.onpointerup=el.onpointercancel=()=>last=null
 el.onpointermove=e=>{if(!last)return;update(e.clientX-last[0],e.clientY-last[1],0);last=[e.clientX,e.clientY]}
 el.onwheel=e=>{e.preventDefault();update(0,0,e.deltaY)}
}
async function startViewer(code){
 const el=$('turntable')
 try{
  await prepare(code);if(el!==$('turntable'))return
  const r=renderer(),w=el.clientWidth,h=el.clientHeight;r.setSize(w,h);el.append(r.domElement)
  const obj=objectView(r,code,w,h);el.querySelector('img').hidden=true
  let x=0,y=0,z=1
  controls(el,(a,b,c)=>{x+=a*.012;y+=b*.012;z=Math.min(3,Math.max(.6,z-c*.004));obj.show(x,y,z)})
  viewerStop=()=>{obj.dispose();r.dispose();r.forceContextLoss();viewerStop=null}
 }catch(e){console.error(e);$('viewerTip').textContent='静态预览'}
}
const positions={room:[[-.55,2.15,7.6],[.02,1.72,-.65],34],garden:[[1,-40,5.6],[0,0,5.5],32],desk:[[-1.71,1.32,2.12],[-1.22,1.01,1.38],37],study:[[.95,2.05,3.26],[0,.86,1.23],39],window:[[-2.82,1.86,.22],[-3.23,1.34,-1.29],36],side:[[2.45,1.82,.44],[2.98,1.29,-1.25],35],screen:[[.35,1.82,.37],[0,1.44,-2.04],34],wall:[[3.02,2.38,2.99],[3.32,2.03,1.45],34]}
function draw(){if(gl){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>gl?.render(world,camera))}}
function stopScene(){
 if(!gl)return
 cancelAnimationFrame(frame);window.onresize=null
 release(world);gl.dispose();gl.forceContextLoss();gl=world=camera=null
}
function placeCamera(cam,k){
 let [from,to,fov]=positions[k];cam.position.set(...from)
 if(k==='garden')cam.up.set(0,0,1);else cam.up.set(0,1,0)
 cam.fov=k==='room'?Math.max(fov,2*Math.atan(.64/cam.aspect)*180/Math.PI):fov
 cam.updateProjectionMatrix();cam.lookAt(...to)
}
function setView(k){
 let reload=(view==='garden')!==(k==='garden')
 view=k
 if(reload){render();return}
 if(!gl)return
 placeCamera(camera,k);draw()
}
function script(src){return new Promise((yes,no)=>{let a=document.createElement('script');a.src=src;a.onload=yes;a.onerror=no;document.head.append(a)})}
function garden(T,world){
  const bytes=s=>{let a=atob(s),d=new Uint8Array(a.length);for(let i=0;i<a.length;i++)d[i]=a.charCodeAt(i);return d}
  for(let [v,c,o,d,arr,flower] of hallData){
   const geo=new T.BufferGeometry(),data=new Uint16Array(bytes(v).buffer),coord=new Float32Array(data.length),color=bytes(c)
   for(let i=0;i<coord.length;i++){coord[i]=data[i]/65535*d[i%3]+o[i%3];color[i]=Math.max(1,Math.round(color[i]**2/255))}
   geo.setAttribute('position',new T.BufferAttribute(coord,3));geo.setAttribute('color',new T.BufferAttribute(color,3,true));geo.computeVertexNormals()
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   let m=new T.InstancedMesh(geo,mat,arr.length)
   arr.forEach((x,i)=>m.setMatrixAt(i,new T.Matrix4().fromArray(x)));world.add(m)
  }
 world.add(new T.AmbientLight(0xfff7e7,1.96))
 let sun=new T.DirectionalLight(0xffe4bd,2.2);sun.position.set(-4,-8,11);world.add(sun)
 world.background=new T.Color(0xbde3fa)
}
async function loadScene(){
 const el=$('stage'),outside=view==='garden'
 try{
  if(outside)await(cache??=script('hall.js'))
  else await Promise.all(S.display.map(d=>prepare(displayCode(d))))
  if(el!==$('stage'))return
  gl=renderer(false);world=new THREE.Scene();camera=new THREE.PerspectiveCamera(50,1,.015,210)
  gl.setPixelRatio(Math.min(devicePixelRatio,1.6))
  if(outside)garden(THREE,world);else chamber(world,S.display)
  el.append(gl.domElement)
  window.onresize=()=>{gl.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/el.clientHeight;setView(view)}
  window.onresize()
  controls(el,(x,y,d)=>{
   if(d){camera.fov=Math.max(12,Math.min(82,camera.fov+.1*d));camera.updateProjectionMatrix()}
   else{
    let q=new THREE.Vector3();camera.getWorldDirection(q)
    let az=Math.atan2(q.x,outside?q.y:q.z)-x*.003*(outside?-1:1),alt=Math.max(-1.32,Math.min(1.32,Math.asin(outside?q.z:q.y)+y*.003))
    let a=sin(az)*cos(alt),b=sin(alt),c=cos(az)*cos(alt)
    camera.lookAt(camera.position.clone().add(new THREE.Vector3(a,outside?c:b,outside?b:c)))
   }
   draw()
  })
  $('sceneInfo').textContent='拖动环顾，滚动缩放。点击下方位置靠近，点击藏品名称细看。'
 }catch(e){
  console.error(e);stopScene()
  el.innerHTML='<div class="fallback">'+S.display.map(d=>art(displayCode(d))).join('')+'</div>'
  $('sceneInfo').textContent='当前使用静态预览，陈设显示于下方。'
 }
}
