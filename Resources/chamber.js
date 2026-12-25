// A separate study bay, with five display positions. Coordinates in metres.
const stations={
 screen:[0,1.02,-2.04,1.02],side:[2.98,.98,-1.25,.76],window:[-3.23,1.06,-1.29,.66],
 desk:[-1.22,.85,1.38,.35],wall:[3.32,1.75,1.45,.68]
}
function chamber(s,display){
 const T=THREE,{box,mat,mesh,ball,band,tube,lathe,hoop}=kit(s)
 light(s)
 for(let a of s.children)if(a.isLight)a.intensity*=a.isHemisphereLight?.74:.36
 s.background=new T.Color(0xffefd1)
 let sun=new T.DirectionalLight(0xffe0ad,2.48);sun.position.set(-7,4,-2.9);s.add(sun)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-4,top:4,near:.1,far:19})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0002;sun.shadow.normalBias=.007
 const walnut=grain('#592316'),red=grain('#98321d'),ebony=grain('#351d18'),elm=grain('#954626'),stone=mat(0xc3af99,.02,.86)
 const brass=mat(0xe6b358,.42,.34),pine=mat(0x104d4d),teal=mat(0x1e7771),blue=mat(0x203f50),paper=mat(0xfff0ce),ink=mat(0x272424)
 function grain(base){
  const map=texture(512,256,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h)
   for(let j=0;j<360;j++){
    let y=Math.random()*h
    c.strokeStyle=j%2?'#ffd1850a':'#14040212';c.lineWidth=Math.random()*1.5
    c.beginPath();c.moveTo(0,y);c.bezierCurveTo(216,y+sin(j)*13,320,y-8*cos(j),w,y);c.stroke()
   }
  })
  const m=mat(0xffffff,.09,.43,map);m.bumpMap=map;m.bumpScale=.00026;return m
 }
 function panel(w,h,m,x,y,z,rot=0){
  const a=mesh(new T.PlaneGeometry(w,h),m,x,y,z);a.rotation.y=rot;return a
 }
 function horizontal(w,h,m,x,y,z){
  let p=panel(w,h,m,x,y,z);p.rotation.x=-Math.PI/2;return p
 }
 function silky(w,h,paint,glow=false){
  let opts={map:texture(w,h,paint),side:T.DoubleSide}
  return glow?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial(opts)
 }
 const shade=texture(128,128,c=>{let g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#200b00ba');g.addColorStop(.6,'#250c002f');g.addColorStop(1,'#30110000');c.fillStyle=g;c.fillRect(0,0,128,128)})
 function shadow(x,y,z,w,d,opacity=.7){
  horizontal(w,d,new T.MeshBasicMaterial({map:shade,transparent:true,opacity,depthWrite:false}),x,y+.003,z)
 }
 function medallion(c,x,y,r){
  c.save();c.translate(x,y);c.fillStyle='#17877b';c.strokeStyle='#edc674';c.lineWidth=2
  for(let j=0;j<12;j++){c.rotate(tau/12);c.beginPath();c.ellipse(0,r*.48,r*.17,r*.49,0,0,tau);c.fill();c.stroke()}
  c.beginPath();c.arc(0,0,r*.28,0,tau);c.fillStyle='#bb4628';c.fill();c.stroke();c.restore()
 }
 function pattern(base,border){
  return silky(1024,256,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h)
   for(let j=0;j<2;j++){
    c.save();c.translate(0,j*h);c.scale(1,1-2*j)
    for(let [y,width,col] of [[2,7,'#e8b95a'],[14,16,border],[34,3,'#dcb76a'],[39,5,'#329486']]){
     c.fillStyle=col;c.fillRect(0,y,w,width)
    }
    c.strokeStyle='#f0cf77';c.lineWidth=2
    for(let i=0;i<32;i++){c.strokeRect(i*32+2,15,15,12);c.strokeRect(i*32+11,20,14,8)}
    c.restore()
   }
   for(let x=0;x<w;x+=256){
    c.lineWidth=3;c.strokeStyle='#d0aa5a'
    for(let j of [-1,1]){
     c.beginPath();c.moveTo(x,128);c.bezierCurveTo(x+66,128+j*130,x+165,128-j*80,x+252,128+j*60);c.stroke()
    }
    medallion(c,x+128,128,72);medallion(c,x+4,128,34)
   }
  })
 }
 const beam=pattern('#123c57','#307b75'),frieze=pattern('#772916','#125c53')
 const mural=silky(1024,1280,(c,w,h)=>{
  let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#c9d9c8');grad.addColorStop(.52,'#f9ebc9');grad.addColorStop(1,'#ebd7ae');c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.fillStyle='#df7247';c.beginPath();c.arc(664,310,76,0,tau);c.fill()
  for(let j=0;j<8;j++){
   let y=500+j*112
   c.beginPath();c.moveTo(0,h)
   for(let x=0;x<=w;x+=4)c.lineTo(x,y+124*sin(x*.006+j)+63*cos(x*.016+2*j)+15*cos(x*.058+2*j)+Math.random()*17)
   let g=c.createLinearGradient(0,y-145,0,y+140);g.addColorStop(0,['#829d91','#4f766b','#2f5445'][Math.floor(j/3)]);g.addColorStop(1,'#f5e4bc');c.fillStyle=g;c.fill()
  }
  c.fillStyle='#32211a';c.font='bold 54px "Songti SC",serif'
  Array.from('山靜日長').forEach((a,i)=>c.fillText(a,120,108+64*i));c.fillStyle='#a23b24';c.fillRect(124,328,39,42)
  for(let j=0;j<17000;j++){c.fillStyle='#77491812';c.fillRect(Math.random()*w,Math.random()*h,1,5)}
 })
 const garden=silky(1536,1024,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b7e4ed');g.addColorStop(.55,'#fffbde');g.addColorStop(1,'#b4c999')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let j=0;j<3400;j++){
   let x=Math.random()*w,y=570+220*sin(x*.007)+Math.random()*620,r=8+Math.random()*56
   c.fillStyle=['#94be8955','#c1cb8188','#67956c55','#faf4b588'][j%4];c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  function sprig(x,y,a,r){
   let u=x+110*r*cos(a),v=y+110*r*sin(a)
   c.strokeStyle='#684430';c.lineWidth=5*r*r;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2,y,u,v);c.stroke()
   if(r>.55){for(let j of [-1,1])sprig(u,v,a+j*(.29+Math.random()*.47),r*.71)}
   if(r<1.4)for(let i=0;i<26;i++){
    let x=u+(Math.random()-.5)*145,y=v+(Math.random()-.5)*115
    c.fillStyle=['#f9c1b3','#f49985','#fffde2','#ffd6c8','#97aa65'][i%5]
    c.beginPath();c.ellipse(x,y,6+Math.random()*9,8,Math.random()*3,0,tau);c.fill()
   }
  }
  sprig(-150,940,-1.04,3.8);sprig(1660,760,-2.18,3.7);sprig(290,-210,.84,3.15);sprig(1160,-110,1.89,2.74)
 },true)
 for(let i=-6;i<=6;i++)for(let j=-3;j<7;j++)box(.997,.06,.997,(i+j)%2?stone:mat(0xc9b59c),i,-.035,j)
 const rug=silky(1280,768,(c,w,h)=>{
  c.fillStyle='#1a5957';c.fillRect(0,0,w,h)
  for(let j=0;j<6;j++){let d=[6,15,36,42,76,85][j];c.strokeStyle=j===2?'#bc7553':'#e6c27e';c.lineWidth=j===2?30:3;c.strokeRect(d,d,w-d*2,h-d*2)}
  for(let j=0;j<20;j++)for(let y of [35,h-35])medallion(c,52+j*62,y,18)
  for(let x=136;x<1210;x+=126)for(let y=146;y<680;y+=119)medallion(c,x,y,32)
  medallion(c,w/2,h/2,221)
 })
 horizontal(5.25,3.1,rug,0,.006,1)
 box(3.38,5,.22,red,0,2.5,-3)
 box(3.01,3.2,.09,walnut,0,1.99,-2.86);box(2.8,3,.07,brass,0,1.99,-2.79)
 box(2.76,2.95,.07,pine,0,1.99,-2.75);panel(2.16,2.69,mural,0,1.97,-2.704)
 for(let b of [-1,1]){
  box(.035,2.76,.04,brass,b*1.11,1.97,-2.7)
  box(2.4,.048,.04,brass,0,1.97+b*1.35,-2.7)
  panel(4.2,4.6,garden,b*3.4,2.3,-3.63)
  box(3.46,1.02,.22,red,b*3.35,.5,-3)
  for(let y of [.13,.88,1.05,3.39,3.54])box(3.4,.077,.26,walnut,b*3.35,y,-2.94)
  for(let j=0;j<=10;j++){
   const x=b*(1.67+j*.336)
   box(.035,2.4,.065,walnut,x,2.21,-2.97)
   if(j===10)continue
   for(let y of [1.29,3.13]){
    box(.22,.22,.038,walnut,x+b*.168,y,-2.923).rotation.z=.785
    box(.153,.153,.045,brass,x+b*.168,y,-2.92).rotation.z=.785
    box(.122,.122,.05,teal,x+b*.168,y,-2.914).rotation.z=.785
   }
  }
  for(let y of [1.13,1.44,1.51,2.85,2.94,3.3])box(3.44,.036,.047,walnut,b*3.35,y,-2.955)
  box(.19,4.8,11,red,b*5.15,2.35,1)
  for(let z of [-1.2,2.12,5.45]){panel(3.14,2.58,garden,b*5.04,2.22,z,-b*Math.PI/2)
   for(let j=-6;j<=6;j++)box(.07,2.64,.035,walnut,b*4.99,2.2,z+j*.24)
   for(let y of [1,1.33,2.97,3.46])box(.09,.06,3.21,walnut,b*4.96,y,z)
   box(.23,4.2,.21,red,b*4.98,2,z-1.64)
  }
 }
 box(10.4,.5,.33,blue,0,3.85,-2.87)
 for(let x of [-3.42,0,3.42]){
  panel(3.42,.57,beam,x,3.87,-2.69)
  panel(3.42,.22,frieze,x,3.49,-2.67)
 }
 for(let x of [-4.94,-1.67,1.67,4.94]){
  lathe([[.223,0],[.242,.08],[.194,.17],[.171,.26],[.172,3.56],[.22,3.67]],red).position.set(x,0,-2.62)
  for(let y of [.1,.22,3.18,3.29,3.41])band(.188,.021,brass,y).position.set(x,y,-2.62)
  for(let i=0;i<4;i++){
   box(.52+i*.19,.114,.45, [teal,brass,blue,teal][i],x,3.43+i*.114,-2.55)
   for(let b of [-1,1])box(.1,.11,.56,i%2?pine:red,x+b*(.18+i*.09),3.47+i*.11,-2.5)
  }
  shadow(x,.005,-2.62,1.5,1)
 }
 box(11,.16,11,walnut,0,4.38,1)
 for(let j=-2;j<6;j++){box(10.4,.16,.16,pine,0,4.19,j);box(10.4,.024,.18,brass,0,4.09,j)}
 function table(x,z,w,d,y){
  shadow(x,.01,z,w*1.6,d*2.5)
  box(w,.073,d,elm,x,y-.037,z)
  for(let [dy,k,m] of [[.063,.035,brass],[.102,0,walnut],[.161,.12,ebony]])box(w-k,dy===.063?.009:.06,d-k,m,x,y-dy,z)
  for(let b of [-1,1])for(let v of [-1,1]){
   let u=x+b*(w/2-.088),t=z+v*(d/2-.082)
   box(.092,y-.102,.092,walnut,u,(y-.102)/2,t)
   for(let h of [.05,.1,y-.23])box(.106,.02,.106,brass,u,h,t)
   box(.11,.05,.11,ebony,u,.026,t)
   tube([[u,y-.34,t],[u-b*.07,y-.23,t],[u-b*.26,y-.16,t]],.023,elm)
   shadow(u,.012,t,.42,.42)
  }
  panel(w-.27,.106,frieze,x,y-.153,z+d/2-.041)
 }
 table(0,1.35,3.21,1.15,.79)
 table(0,-2.04,2.29,.95,.96)
 table(-3.23,-1.29,1.54,.94,1)
 table(2.98,-1.25,1.62,1.04,.92)
 // Freestanding display niche with a brocade back.
 box(1.68,2.75,.16,walnut,3.32,1.39,1)
 box(1.53,2.54,.06,pine,3.32,1.4,1.11)
 for(let b of [-1,1]){
  box(.103,2.7,.7,elm,3.32+b*.8,1.36,1.33);box(.01,2.56,.71,brass,3.32+b*.765,1.36,1.34)
 }
 for(let h of [.14,.82,1.67,2.76]){box(1.78,.08,.84,walnut,3.32,h,1.35);box(1.78,.01,.85,brass,3.32,h,1.35)}
 panel(1.76,.14,beam,3.32,2.69,1.78)
 function books(x,y,z,n,w){
  shadow(x,y,z,w*1.8,.64)
  for(let i=0;i<n;i++){
   const h=y+i*.067,j=x+.02*sin(i*3.65),m=[blue,pine,red,walnut][i%4]
   box(w,.065,.308,m,j,h+.034,z);box(w*.972,.05,.306,paper,j+.005,h+.034,z+.008)
   box(.04,.066,.326,m,j-w*.45,h+.033,z)
   box(.07,.003,.208,paper,j+w*.32,h+.068,z)
   for(let k of [-1,0,1])box(.008,.071,.014,paper,j-w*.45,h+.034,z+.105*k)
  }
 }
 books(3.04,.18,1.43,6,.65);books(3.68,.18,1.43,4,.52);books(3.51,.86,1.42,7,.69);books(1.02,.79,1.04,4,.48)
 for(let x of [2.8,2.94,3.08]){lathe([[.062,0],[.062,.55],[.052,.55],[.052,0]],paper).position.set(x,.86,1.37);band(.063,.014,red,1.17).position.set(x,1.14,1.37)}
 // Horseshoe chair, woven seat and back.
 shadow(0,.014,.29,1.6,1.6)
 box(.87,.08,.76,walnut,0,.44,.29);ball(.44,.095,.38,teal,0,.513,.29)
 box(.46,.73,.072,elm,0,.978,-.04)
 panel(.34,.59,teal,0,1.035,.002);hoop(.121,.009,brass,0,1.14,.011)
 for(let i=0;i<10;i++){let a=i*tau/10;ball(.014,.053,.008,brass,.053*sin(a),1.14+.053*cos(a),.014).rotation.z=-a}
 for(let b of [-1,1])for(let f of [-1,1]){
  box(.064,f===1?.88:1.29,.065,elm,b*.36,f===1?.445:.649,.28+f*.31)
 }
 tube([[-.42,.9,.64],[-.46,.99,.18],[-.36,1.32,-.03],[0,1.42,-.08],[.36,1.32,-.03],[.46,.99,.18],[.42,.9,.64]],.048,elm)
 for(let b of [-1,1])ball(.062,.062,.072,brass,b*.42,.9,.64)
 box(1.63,.012,.86,pine,0,.798,1.39)
 const writing=silky(1024,640,(c,w,h)=>{
  c.fillStyle='#eed5a8';c.fillRect(0,0,w,h);c.strokeStyle='#bc7750';c.strokeRect(38,32,w-76,h-64);c.font='bold 46px "Songti SC",serif';c.fillStyle='#392f28'
  const text=['大學之道','在明明德','在親民','在止於至善','知止而後有定','定而後能靜','靜而後能安','安而後能慮','慮而後能得']
  text.forEach((l,i)=>Array.from(l).forEach((a,j)=>c.fillText(a,915-i*92,102+j*55)))
  c.fillStyle='#ad3924';c.fillRect(68,489,66,71)
 })
 horizontal(.88,.55,writing,0,.812,1.41)
 for(let z of [1.12,1.7]){let o=lathe([[.026,-.5],[.026,.5]],paper);o.rotation.z=1.571;o.position.set(0,.835,z);for(let b of [-1,1])ball(.039,.027,.027,brass,.51*b,.835,z)}
 function pot(x,y,z,w=.4){
  let a=relic('T2');a.scale.multiplyScalar(w);a.position.set(x,y+w*.5,z);s.add(a);shadow(x,y,z,w,w)
  for(let i=0;i<8;i++){
   let t=i*2.4,u=x+w*.75*sin(t),v=z+w*.48*cos(t),h=y+w*(1.56+.29*sin(t))
   tube([[x,y+w*.71,z],[x,y+w,z],[u,h,v]],w*.011,walnut)
   for(let j=0;j<6;j++)ball(.026,.024,.028,j%2?0xfbd9bc:0xe88777,u+.045*sin(j*1.04),h+.043*cos(j*1.04),v)
   ball(.019,.023,.025,brass,u,h,v+.02)
  }
 }
 pot(-.87,.96,-2.01,.29)
 for(let i=0;i<2;i++){let x=.612+i*.022;let o=lathe([[.008,-.23],[.008,.17],[.011,.19],[0,.25]],i?ebony:elm);o.rotation.x=1.571;o.position.set(x,.835,1.45)}
 lathe([[.091,0],[.084,.012],[.084,.23],[.078,.23],[.078,.04]],pine).position.set(-.93,.79,.988)
 for(let i=0;i<7;i++){
  const x=-.93+sin(i*4)*.13,y=1.24+.082*cos(i*4.1)
  tube([[-.93,.862,.988],[x,y,.988+.1*cos(i*2)]],.009,elm)
  ball(.014,.039,.014,ink,x,y,.988+.1*cos(i*2))
 }
 for(let b of [-1,1]){
  // Silk lanterns.
  let x=b*2.38,z=-1.15
  tube([[x,4.36,z],[x,3.35,z]],.013,brass)
  const shade=mat(0xffc374,.06,.65);shade.emissive.set(0xae4412)
  lathe([[.125,2.79],[.237,2.93],[.243,3.18],[.13,3.36]],shade).position.set(x,0,z)
  for(let i=0;i<10;i++){
   let a=i*tau/10
   tube([[x+.12*sin(a),2.79,z+.12*cos(a)],[x+.239*sin(a),2.95,z+.239*cos(a)],[x+.24*sin(a),3.18,z+.24*cos(a)],[x+.125*sin(a),3.36,z+.125*cos(a)]],.006,brass)
  }
  for(let h of [2.78,3.36]){box(.27,.062,.27,walnut,x,h,z);box(.28,.01,.28,brass,x,h+.02,z)}
  ball(.045,.063,.045,brass,x,2.71,z);lathe([[.043,2.44],[.023,2.65]],red).position.set(x,0,z)
 }
 // Light through the windows falls across the furnishings.
 for(let [slot,[x,y,z,w]] of Object.entries(stations)){
  let d=display.find(a=>a.slot===slot)
  let r=w*.49
  shadow(x,y-.06,z,2.8*r,2.6*r)
  for(let [h,width,m] of [[-.045,1,ebony],[-.024,.98,brass],[-.011,.95,walnut]]){
   let a=mesh(new T.CylinderGeometry(r*width,r*width,h===-.024?.008:.024,64),m,x,y+h,z);a.scale.z=.84
  }
  if(!d)continue
  let c=displayCode(d),a=relic(c)
  let k=catalog[c].shape?.[2]
  let flat=['R1','R3','T4','WT4','WR3','WT1','WR2','WR1','Q4'].includes(c)||['mirror','jadebi','split','arc','chain','qin','plaque','double','squarejade','twist'].includes(k)
  a.scale.multiplyScalar(w*.87);a.rotation.x=flat?-.095:['G3','Q1','WQ1'].includes(c)?.55:0
  const bounds=new T.Box3().setFromObject(a)
  a.position.set(x,y-bounds.min.y+.005,z);s.add(a)
  if(flat){box(.058*w,.16*w,.043*w,brass,x,y+.076*w,z-w*.063)
   for(let b of [-1,1])ball(.028*w,.06*w,.033*w,brass,x+b*w*.19,y+.053*w,z+.038*w)}
  shadow(x,y+.004,z,w*.8,w*.68)
 }

 s.traverse(o=>{
  if(!o.isMesh||o.material.isMeshBasicMaterial||o.material.transparent)return
  o.receiveShadow=true
  o.castShadow=!(o.position.y>4.04||Math.abs(o.position.x)>5||o.position.z< -2.98)
 })
}
