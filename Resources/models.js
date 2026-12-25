// Y up. Museum profiles use relative units and are normalized only at the end.
const tau=Math.PI*2,{sin,cos}=Math
function texture(w,h,paint){
 const b=document.createElement('canvas');b.width=w;b.height=h
 paint(b.getContext('2d'),w,h)
 const t=new THREE.CanvasTexture(b);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=THREE.RepeatWrapping;return t
}
function patina(color,kind,id){
 return texture(768,512,(c,w,h)=>{
  let seed=1113,rand=()=>((seed=seed*16807%2147483647)/2147483647)
  c.fillStyle=color;c.fillRect(0,0,w,h)
  let metal=['mirror','bronze','gui','ding','gold'].includes(kind),stone=['cong','jadebi','double','twist','split','squarejade','arc','jade'].includes(kind)
  for(let n of [8,28,72,195,512]){
   const f=document.createElement('canvas');f.width=n;f.height=n
   const b=f.getContext('2d'),p=b.createImageData(n,n)
   for(let i=0;i<p.data.length;i+=4){
    let t=rand(),k=t>.53?255:5
    p.data.set([metal&&t>.79?42:k,metal&&t>.79?180:k,metal&&t>.79?152:k,255],i)
   }
   b.putImageData(p,0,0);c.globalAlpha=metal?.15:stone?.088:kind==='glaze'?.066:.027;c.drawImage(f,0,0,w,h)
  }
  c.globalAlpha=1
  if(['jun','ear','blue','purple','petal','hex','flower6','drip','dripEar','tang'].includes(kind)){
   let g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#d3a763');g.addColorStop(.023,'#ffe5bb4d');g.addColorStop(.09,'#37424b20');g.addColorStop(.75,'#c4e6ff00');g.addColorStop(1,'#382a22b0')
   c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  if(['drip','dripEar','tang','purple','jun','ear'].includes(kind)||['d47','d116'].includes(id)){
   let drip=kind.startsWith('drip')||kind==='tang'
   for(let i=0;i<650;i++){
    let x=rand()*w,y=drip?0:h*rand()
    c.fillStyle=drip?(kind==='tang'?['#30784c33','#f3d99040','#82411a30'][i%3]:'#d9eaff20'):kind==='purple'||id==='d116'?'#6316591c':'#4a89ce16'
    if(kind==='purple'&&sin(x/44+y/80)<.82)continue
    c.beginPath();c.ellipse(x,y,1+rand()*16,h*(.16+rand()*.22)*(drip?1+.7*cos(x/33):.42),0,0,tau);c.fill()
   }
  }
  if(['crack','oct','petal'].includes(kind)||['d173','n41'].includes(id)){
   c.strokeStyle='#422a1b66'
   for(let j=0;j<140;j++){
    let x=w*rand(),y=h*rand(),a=rand()*tau;c.lineWidth=rand()*1.7
    for(let k=0;k<3;k++){a+=2.09;c.beginPath();c.moveTo(x,y);c.lineTo(x+21*cos(a),y+21*sin(a));c.lineTo(x+40*cos(a+.28),y+40*sin(a+.28));c.stroke()}
   }
  }
  if(kind==='hare'||kind==='oil')for(let j=0;j<3200;j++){
   c.fillStyle=kind==='hare'?'#da925044':'#abbbb877';c.beginPath();c.ellipse(w*rand(),h*rand(),rand()*1.7,kind==='hare'?rand()*100:rand()*2,0,0,tau);c.fill()
  }
  if(['whorl','tri','swirl','leaves','paint','bronze','gui','ding'].includes(kind)){
   c.strokeStyle=c.fillStyle=metal?'#211a10aa':'#281512e0';c.lineWidth=5
   for(let y of [30,55,68,314,332,342])c.fillRect(0,y,w,y===55?9:4)
   let count=metal?14:6
   for(let i=0;i<count;i++){
    c.save();c.translate((i+.5)*w/count,190)
    if(kind==='leaves'){
     for(let j=0;j<4;j++){c.beginPath();c.ellipse(0,-54,28,54,0,0,tau);c.fill();c.rotate(Math.PI/2)}
    }else if(kind==='tri'||kind==='paint'){
     c.beginPath();c.moveTo(-65,115);c.lineTo(0,-115);c.lineTo(65,115);c.quadraticCurveTo(0,-20,-65,115);c.fill()
    }else{
     c.scale(1,metal?2:1.45)
     for(let s of [-1,1]){c.beginPath();for(let j=0;j<122;j++){let a=j/9,r=j*(metal?.21:.55);c.lineTo(r*cos(a)*s,r*sin(a)*s)}c.stroke()}
    }
    c.restore()
   }
  }
  if(id==='T6'||id==='T5')brush(c,id)
 })
}
function brush(c,id){
 function path(d,paint,outline,width=2){
  let p=new Path2D(d);if(paint){c.fillStyle=paint;c.fill(p)}if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke(p)}
 }
 const ink='#301f16',shell='#f8e6c1'
 if(id==='T6'){
  path('M262 25 L291 29 298 101 293 141 297 386 264 390 268 145 252 132 251 96 280 86Z',shell,ink,4)
  for(let j=0;j<8;j++)path('M262 '+(90+j*9)+' l32 -7',null,ink,3)
  path('M45 330 Q94 281 85 208 L66 180 Q40 113 75 86 L69 34 85 67 130 45 117 97 184 129 115 131 Q106 175 154 206 Q178 257 124 286 L97 331Z M104 263 L114 422 102 422 91 269 M128 256 L139 421 127 421 114 266',shell)
  path('M187 72 Q213 129 199 197 L220 233 191 224 173 239 177 195 Q150 137 187 72Z',shell,ink,4)
  path('M183 123 Q205 133 207 122 M176 154 L153 159 173 169 M177 201 L200 199',null,ink,4)
  for(let [x,y,r] of [[95,104,12],[185,96,5],[268,115,6]]){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=ink;c.fill()}
 }else for(let i=0;i<2;i++){
  c.save();c.translate(i*384,0);c.scale(1,1.8)
  path('M0 195 Q56 223 117 214 T300 205 L374 230 368 237 4 232Z','#91af69')
  for(let j=0;j<5;j++){path('M330 213 Q265 90 318 63 Q367 118 330 213','#568866','#1e486e');c.translate(6,0);c.rotate(.02)}
  for(let j=0;j<5;j++){
   c.save();c.translate([38,175,90,139,226][j],[164,179,216,207,212][j]);if(j===1)c.scale(.78,.82);if(j>1)c.scale(.31,.32)
   path('M38 0 L33 40 M58 0 L57 39',null,'#985122',3)
   if(j===0)path('M68 -11 Q125 -142 147 -30 Q116 -75 84 -18 Q143 -75 136 -10 Q116 -37 64 10','#174640','#162744')
   path('M3 -49 L23 -60 Q27 -28 52 -32 L95 -42 Q69 32 23 7 L16 -16 18 -41Z',j===0?'#ad6329':'#e4af54','#2a3955',2)
   path('M9 -56 Q-6 -83 11 -72 Q25 -91 22 -65 L30 -58Z','#c34325');path('M9 -49 l5 0',null,ink,4)
   path('M34 -26 Q42 9 73 -25 L56 -24 54 -32Z','#47786b','#213e69')
   c.restore()
  }
  c.restore()
 }
}
function kit(root){
 const T=THREE,mat=(color,metalness=.04,roughness=.3,map=null)=>new T.MeshStandardMaterial({color,metalness,roughness,map,side:T.DoubleSide})
 const colors=new Map()
 function mesh(geo,m,x=0,y=0,z=0,parent=root){
  if(!m.isMaterial&&!Array.isArray(m)){if(!colors.has(m))colors.set(m,mat(m));m=colors.get(m)}
  let o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o
 }
 const box=(w,h,d,m,...p)=>mesh(new T.BoxGeometry(w,h,d),m,...p)
 const ball=(w,h,d,m,...p)=>{let o=mesh(new T.SphereGeometry(1,18,12),m,...p);o.scale.set(w,h,d);return o}
 const hoop=(r,d,m,...p)=>mesh(new T.TorusGeometry(r,d,9,72),m,...p)
 const band=(r,d,m,y,parent=root)=>{let a=hoop(r,d,m,0,y,0,parent);a.rotation.x=Math.PI/2;return a}
 const tube=(pts,r,m,parent=root)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*6,r,8),m,0,0,0,parent)
 function lathe(points,m,k='',parent=root,inner=false){
  let max=Math.max(...points.map(p=>p[1])),n=({hex:6,oct:8})[k]||120
  let prof=points.map(p=>new T.Vector2(...p))
  if(prof.length>3)prof=new T.SplineCurve(prof).getPoints(prof.length*6)
  let g=new T.LatheGeometry(prof,n),pos=g.attributes.position,uv=g.attributes.uv
  for(let j=0;j<pos.count;j++){
   let a=uv.getX(j)*tau,y=pos.getY(j)/max
   let b=({flower6:6,flower4:4,flower5:5,petal:24,rib:24,lid:32,lotus:24})[k]
   if(b){
    let r=1+cos(b*a)*(b<8?.046*y:.017)*(k==='lotus'&&y>.55?0:1)
    pos.setX(j,pos.getX(j)*r);pos.setZ(j,pos.getZ(j)*r)
    if(b<8)pos.setY(j,pos.getY(j)+max*.018*cos(b*a)*y**5)
   }
   if(k==='slant')pos.setY(j,pos.getY(j)+y*14*cos(a))
   uv.setXY(j,uv.getX(j),y)
  }
  if(n<10)g=g.toNonIndexed()
  g.computeVertexNormals();return mesh(g,m,0,0,0,parent)
 }
 function vessel(points,m,k='',inside=m,parent=root){
  let [r,y]=points.at(-1),[b,z]=points[0],t=Math.min(1.55,r*.16)
  lathe(points,m,k,parent)
  if(r){
   const inner=points.map(([r,y])=>[Math.max(.3,r-t),Math.max(z+2,y)])
   inner.pop();inner.push([r-t,y-.35],[r-t*.55,y+.15],[r,y])
   lathe(inner,inside,k,parent,true)
   mesh(new T.CylinderGeometry(Math.max(.2,b-t),b,2,64),inside,0,z+1,0,parent)
  }
  mesh(new T.CylinderGeometry(b,b,.65,64),m,0,z,0,parent)
 }
 return {mat,box,ball,hoop,band,mesh,lathe,vessel,tube}
}
function relic(code){
 const T=THREE,g=new T.Group(),{mat,box,ball,hoop,band,mesh,lathe,vessel,tube}=kit(g)
 const gold=mat(0xffc05a,.56,.24),dark=mat(0x492718,.18,.38),bone=mat(0xe9c68c),white=mat(0xfff7e3)
 const around=(n,fn)=>{for(let i=0;i<n;i++){let a=i*tau/n;fn(sin(a),cos(a),a,i)}}
 function surface(c,k='',id=code,metal=.08,rough=.26){
  const map=patina(c,k,id),m=mat(0xffffff,metal,rough,map)
  m.bumpMap=map;m.bumpScale=metal>.3?.28:.038;return m
 }
 function disk(r,hole,t,m,x=0,y=0,z=0,angle=tau){
  let p=[[hole,t/2],[r-.6,t/2],[r,t/2-.45],[r,-t/2+.45],[r-.6,-t/2],[hole,-t/2],[hole,t/2]]
  let a=mesh(new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),128,-angle/2,angle),m,x,y,z)
  a.rotation.x=Math.PI/2;return a
 }
 function relief(d,thick,m,x=0,y=0,z=0){
  return mesh(new T.ExtrudeGeometry(d,{depth:thick,bevelSize:.35,bevelThickness:.3,bevelSegments:3,curveSegments:28}),m,x,y,z)
 }
 function legs(r,h,m){
  around(3,(x,z)=>{ball(4,h*.64,4,m,x*r,h*.6,z*r);ball(6,5,6,m,x*r,h,z*r)})
 }
 function bi(m,r,id){
  disk(50,r,4,m)
  for(let side of [-1,1]){
   for(let l of [r+1,48])hoop(l,.78,m,0,0,2*side)
   for(let j=0;j<5;j++)around(24+6*j,(x,y,a,i)=>{
    let l=r+4+j*(42-r)/4
    let o=ball(1.24,1.73,1,m,l*x,l*y,side*2);o.rotation.z=-a+.53
   })
  }
 }
 function mirror(id){
  const m=surface(id==='R1'?'#b2a08b':id==='n78'?'#665444':id==='h8'?'#aa9054':'#526952','mirror',id,.63,.43)
  disk(50,.01,4,m);ball(6,6,6,m,0,0,3)
  if(id==='n78'||id==='n73'||id==='h8'){
   for(let r of (id==='n78'?[7,45,49]:[9,12,23,25,39,42,48]))hoop(r,.85,m,0,0,2.6)
   if(id==='n78'){
    const map=texture(512,512,c=>{c.font='bold 52px serif';c.fillStyle='#be9f67';c.fillText('都 省',173,101);c.fillText('銅 坊',173,450)})
    mesh(new T.PlaneGeometry(86,86),new T.MeshStandardMaterial({map,transparent:true}),0,0,2.2)
   }else around(id==='n73'?72:12,(x,y,a)=>{
    let q=new T.Group();g.add(q);q.rotation.z=-a
    if(id==='n73')box(.83,19,.9,m,0,34,2.5,q).rotation.z=.36
    else tube([[-8,32,2],[0,27,2],[8,32,2]],1,m,q)
   })
   return
  }
  for(let r of [9,11,28,29.8,44,46,49])hoop(r,.84,m,0,0,2.6)
  around(60,(x,y)=>ball(.86,.86,.78,m,x*47.5,y*47.5,2))
  if(id==='R1')around(6,(x,y,a)=>{
   const q=new T.Group();g.add(q);q.rotation.z=-a
   tube([[-4,13,2],[2,19,2.8],[6,25,3],[-3,32,3.6],[4,39,2.8],[7,43,2.5]],.95,m,q)
   for(let j of [-1,1]){
    ball(1.7,3,1.1,m,j*3,30+j,3.2,q).rotation.z=.83*j
    ball(1.2,2.6,1,m,j*8,24+j,2.7,q).rotation.z=.6*j
   }
  })
  for(let r of [20,37])around(r===20?6:12,(x,y,a,i)=>{
   const q=new T.Group();q.position.set(r*x,r*y,2.5);q.rotation.z=-a;g.add(q)
   if(id==='R1'||id==='n75'){
    let s=r===20?1:.79;q.scale.setScalar(s)
    tube([[-7,2,0],[-5,-2,1],[1,0,1],[5,4,0],[6,2,1],[5,1,1]],1,m,q)
    if(i%2===0){
     ball(5.7,2.7,2.1,m,0,-1,0,q);ball(3.6,3.2,2.8,m,-4,1,1,q)
     for(let b of [-1,1]){ball(.7,.8,.5,dark,-4+b*1.42,1.5,3.55,q);ball(1.5,2.5,1.2,m,-4+b*2,3,1,q);tube([[b*3,-1,1],[b*5,-4,1],[b*6,-3,1]],1,m,q)}
    }else for(let j=0;j<10;j++)ball(1.5,1.6,1.65,m,(j%4)*2.4-5+Math.floor(j/4),3-Math.floor(j/4)*2.5,1,q)
    ball(1.35,3,.85,m,7,2,.5,q).rotation.z=-.48
   }else{
    for(let b of [-1,1])tube([[b*6,-5,0],[b*2,3,.4],[0,5,.3]],.75,m,q)
    if(id==='h8'&&r===37)ball(2,2,1,m,0,-1,1,q)
   }
  })
 }
 function cong(id,m){
  let n=id==='n114'?15:id==='n119'?5:4,r=n===15?11:id==='n119'?31:49,H=n===15?132:id==='n119'?71:61
  let s=new T.Shape();s.moveTo(-r,-r);s.lineTo(r,-r);s.lineTo(r,r);s.lineTo(-r,r);s.closePath()
  let hole=new T.Path();hole.absarc(0,0,r*.62,0,tau,true);s.holes.push(hole)
  let o=relief(s,H,m,0,0,0);o.rotation.x=-Math.PI/2
  for(let y of [0,H])disk(.88*r,.62*r,6,m,0,y,0).rotation.x=0
  around(4,(x,z,a)=>{
   const q=new T.Group();q.rotation.y=a;g.add(q)
   for(let j=0;j<n;j++)for(let b of [-1,1]){
    let y=(j+.5)*H/n,w=r*.8
    box(w,H/n*.88,1.5,m,b*r*.59,y,r,q)
    for(let f of [-.28,.24,.37])box(w,.64,1.9,m,b*r*.59,y+H/n*f,r+.22,q)
    if(j%2===0){hoop(H/n*.2,.64,m,b*r*.68,y,r+1.5,q);ball(1.3,1.3,.6,m,b*r*.68,y,r+1.6,q)}
   }
  })
 }
 function ding(id,m){
  let square=id==='h29',H=square?84:70
  if(square){
   for(let j of [-1,1])for(let b of [-1,1]){
    lathe([[3,0],[4,28],[5,46]],m).position.set(j*21,0,b*21)
    let q=new T.Group();g.add(q);q.rotation.y=(j===1?0:Math.PI)+(b===1?0:Math.PI/2)
    box(59,41,3,m,0,64,28,q);box(61,3,4,m,0,84,28,q)
    for(let k=0;k<7;k++)for(let v of [-1,1]){ball(1.32,1.32,1.12,m,v*25,48+k*4,30,q);ball(1.32,1.32,1.12,m,v*(4*k),48,30,q)}
    for(let k of [-1,1]){hoop(4,1,m,k*9,72,30,q);tube([[0,56,30],[k*7,60,30],[k*15,59,30],[k*19,71,30],[k*6,79,30],[0,68,30]],1.1,m,q)}
   }
   box(58,3,58,m,0,43,0)
  }else{
   vessel([[16,23],[32,26],[41,36],[41,54],[40,64],[44,68],[44,70]],m)
   around(3,(x,z,a)=>{
    lathe([[5,0],[6,1],[5,15],[7,35]],m).position.set(x*31,0,z*31)
    for(let y of [4,7,21,24])band(5.7,.8,m,y).position.set(x*31,y,z*31)
   })
   for(let y of [42,45,60,64,69])band(y===69?44:41.4,1,m,y)
   around(12,(x,z,a)=>{
    let q=new T.Group();g.add(q);q.rotation.y=a
    tube([[-11,36,40],[-6,40,41.5],[3,35,41.6],[10,36,40]],1.4,m,q)
    for(let f of [-1,1]){hoop(2.9,.8,m,4*f,53,41.3,q);ball(1.4,1.4,.9,m,4*f,53,41.8,q)}
   })
  }
  for(let x of [-1,1]){
   let r=(square?26:37)*x
   tube([[r,H,-11],[r,H+15,-10],[r,H+18,0],[r,H+15,10],[r,H,11]],3.4,m)
  }
 }
 const s=catalog[code].shape
 if(s){
  let [id,col,k,p]=s,m=surface(col,k,id,['bronze','gui','ding'].includes(k)?.57:.08,['whorl','tri','paint','leaves','swirl'].includes(k)?.86:.32)
  if(p.length){
   vessel(p,m,k,['whitein','jun','flower6'].includes(k)?(k==='whitein'?white:surface('#86b3c2')):m)
   let [r,y]=p.at(-1)
   if(['zun','stove'].includes(k)){legs(35,13,m);for(let t of [.32,.4,.56,.64,.84,.92])band(k==='zun'?44:42,1,m,t*y)}
   if(k==='lines')for(let [r,h] of (id==='d1'?[[8,55],[7.6,66],[7.6,77],[20,13],[21,17]]:[[10,55],[9.2,66],[9.4,76],[11,89]]))band(r,.97,m,h)
   if(k==='ear')for(let b of [-1,1])lathe([[5,68],[5,82],[3.6,82],[3.6,68],[5,68]],m).position.x=b*(id==='n41'?26:17)
   if(['swirl','tang','whorl','dripEar'].includes(k))around(k==='whorl'?4:2,(x,z,a)=>{
    let q=new T.Group();q.rotation.y=a+Math.PI/2;g.add(q)
    let h=k==='whorl'?57:k==='swirl'?44:k==='tang'?61:77,b=k==='tang'?41:k==='dripEar'?34:47
    tube([[-4,h,b-4],[-3,h+6,b+4],[3,h+6,b+4],[4,h,b-4]],2,m,q)
   })
   if(k==='fish')for(let b of [-1,1]){ball(5,2,10,m,b*10,3,0);ball(4,1.7,3,m,b*10,3,b*10)}
   if(k==='flanges')around(4,(x,z,a)=>{for(let [r,h,w] of [[21,13,16],[25,44,20],[18,77,31]])box(2,w,8,m,x*r,h,z*r).rotation.y=a})
   if(k==='lid')band(48,1.35,dark,30)
  }else if(k==='cong')cong(id,m)
  else if(k==='ding')ding(id,m)
  else if(k==='gui'){
   box(75,29,75,m,0,14,0);box(78,3,78,m,0,2,0);box(78,3,78,m,0,28,0)
   vessel([[32,30],[28,39],[46,54],[44,72],[48,78]],m)
   for(let j of [-1,1]){hoop(15,4,m,j*49,58,0);ball(7,8,7,m,j*49,70,0)}
   for(let h of [39,66,75])band(h===39?29:46,2,m,h)
  }else if(k==='mirror')mirror(id)
  else if(k==='jadebi')bi(m,id==='n20'?19:21,id)
  else if(k==='split')disk(50,11,11,m,0,0,0,tau-.105)
  else if(k==='arc'){let a=disk(56,37,5,m,0,0,0,2.12);a.rotation.z=0
   for(let j=0;j<13;j++){let a=(j-6)*.155;hoop(3.2,.78,m,47*sin(a),-47*cos(a),2.6)}}
  else if(k==='squarejade'){
   let p=new T.Shape();p.absarc(0,0,47,0,tau)
   let h=new T.Path();h.moveTo(-17,-10);h.quadraticCurveTo(-17,-17,-10,-17);h.lineTo(10,-17);h.quadraticCurveTo(17,-17,17,-10);h.lineTo(17,10);h.quadraticCurveTo(17,17,10,17);h.lineTo(-10,17);h.quadraticCurveTo(-17,17,-17,10);h.closePath();p.holes.push(h);relief(p,7,m)
   for(let i of [-1,0,1])ball(2.3,2.3,1,dark,i*9,37,7)
  }else if(k==='double'){for(let b of [-1,1])disk(30,10,6,m,0,27*b)}
  else if(k==='twist'){
   hoop(43,6,m);for(let i=0;i<4;i++){let pts=[]
    for(let j=0;j<=260;j++){let a=j*tau/260,b=28*a+i*1.571,r=43+5*cos(b);pts.push([r*sin(a),r*cos(a),5*sin(b)])}tube(pts,1.45,m)}
  }else if(k==='chain'){
   for(let j=0;j<7;j++){
    let o=disk(28,23,2,m,0,88-j*14,0,1.78);o.rotation.z=0
    for(let b of [-1,1])for(let i=0;i<6;i++)ball(1,1.14,1,i%2?m:dark,20*b,72-j*14+i*2.2,0)
   }
   for(let j=0;j<9;j++)for(let i=0;i<12;i++)ball(.97,1.3,1,i%3===0?m:dark,(j-4)*4,-18-i*2.4,0)
  }else if(k==='plaque'){
   let p=new T.Shape();p.moveTo(-21,42);p.lineTo(21,42);p.quadraticCurveTo(20,3,29,-35);p.quadraticCurveTo(0,-45,-29,-35);p.closePath();relief(p,5,gold)
   for(let y=-8;y<=8;y++)for(let i=-5;i<=5;i++)if(Math.abs(i)<5||y<0)box(4.1,4.1,1,m,i*4.5,y*4.5,5.5)
   for(let b of [-1,1]){hoop(5,2,gold,10*b,0,7);ball(3,3,1,dark,10*b,0,7);tube([[0,-28,7],[9*b,-20,7],[18*b,4,7],[7*b,20,7],[14*b,29,7]],1.4,gold)}
  }else if(k==='qin'){
   let q=new T.Shape();q.moveTo(-50,-6)
   for(let b of [-1,1]){let pts=[[-50,6],[-41,6],[-40,4.9],[-34,4.9],[-32,8],[15,7],[19,5],[28,5],[30,6.6],[50,6.6]];if(b===1)pts.reverse();for(let [x,y] of pts)q.lineTo(x,y*b)}
   q.closePath();relief(q,3,m)
   for(let i=0;i<7;i++)tube([[-47,i-3,4.5],[44,(i-3)*1.48,4.5]],.12,bone)
   for(let i=0;i<13;i++)ball(.42,.42,.42,white,-39+6.3*i,4.45,3.5)
   for(let b of [-1,1])box(1.5,10,2,dark,b*45,0,4)
  }
 }else if(code==='T1')ding(code,surface('#496357','ding',code,.63,.4))
 else if(code==='T2'){
  let m=surface('#9b1721','glaze');vessel([[22,0],[22,4],[19,8],[20,12],[30,18],[31,26],[21,45],[15,66],[14,95],[15,100]],m);band(14.7,.85,white,100)
  for(let j of [-1,1])box(6,2,2,dark,0,6,20*j)
 }else if(code==='T3'||code==='G1'){
  let a=code==='T3',m=surface(a?'#87ada8':'#8c4464',a?'crack':'jun')
  legs(37,10,m);vessel(a?[[48,10],[49,14],[49,70],[50,74]]:[[39,9],[43,14],[49,32],[50,37]],m,'',a?m:surface('#81aabc'))
  if(a)for(let y of [15,19,38,42,46,64,69])band(49,1.15,m,y)
  else for(let i of [0,1])around(i?20:18,(x,z)=>ball(1.56,1.56,1.56,m,(i?49:43)*x,i?32:14,(i?49:43)*z))
 }else if(code==='T4'){
  let p=new T.Shape();p.absarc(0,0,50,0,tau)
  let h=new T.Path()
  // Trace the twelve curved rays from one valley to the next.
  for(let i=0;i<12;i++){
   const a=i*tau/12,pt=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]
   if(i===0)h.moveTo(21,0)
   h.bezierCurveTo(...pt(21.5,5),...pt(26,11),...pt(31,14))
   h.bezierCurveTo(...pt(25,12.6),...pt(21,11.8),...pt(18.187,10.5))
  }
  h.closePath();p.holes.push(h)
  for(let j=0;j<4;j++){
   let q=new T.Path(),a=j*tau/4,pt=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]
   q.moveTo(...pt(42,2));q.bezierCurveTo(...pt(39,7),...pt(40,14),...pt(33,23))
   q.lineTo(...pt(34,26));q.lineTo(...pt(26,34));q.lineTo(...pt(23,33))
   q.bezierCurveTo(...pt(16,42),...pt(6,35),...pt(2,45))
   q.lineTo(...pt(6,43));q.lineTo(...pt(4,47))
   q.bezierCurveTo(...pt(9,46),...pt(7,41),...pt(14,41))
   q.bezierCurveTo(...pt(20,41),...pt(22,38),...pt(27,36))
   q.lineTo(...pt(35,28));q.bezierCurveTo(...pt(42,29),...pt(43,20),...pt(38,22))
   q.bezierCurveTo(...pt(42,24),...pt(39,27),...pt(37,25))
   q.bezierCurveTo(...pt(45,12),...pt(39,9),...pt(46,4));q.closePath();p.holes.push(q)
  }
  let sun=relief(p,.54,surface('#ffbf48','glaze',code,.3,.24))
  let {position:pos,uv}=sun.geometry.attributes
  for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getX(j)*.01+.5,pos.getY(j)*.01+.5)
 }else if(code==='T5'||code==='T6'){
  let cup=code==='T5',m=surface(cup?'#f8efdd':'#a67753','',code,.03,cup?.19:.83)
  vessel(cup?[[25,0],[25,3],[34,6],[41,18],[50,39]]:[[22,0],[22,4],[31,49],[34,91],[34,97],[35,100]],m,'',cup?white:surface('#875537'))
  g.rotation.y=cup?-1.11:-1.28
  if(cup)for(let y of [35,37])band(49-(37-y)*.5,.65,0x354c79,y)
  else around(4,(x,z)=>ball(3.4,3.1,3.4,0x996644,x*34,87,z*34))
 }else if(code==='Q1'){
  let m=surface('#bc7145','',code,.01,.82);vessel([[17,0],[19,3],[35,16],[46,32],[50,36]],m)
  around(16,(x,z,a)=>{let o=box(11,.35,2.1,dark,49*x,36.3,49*z);o.rotation.y=a})
  for(let j=0;j<2;j++){
   let q=new T.Group();q.position.z=j?30:-30;q.position.y=14;q.rotation.order='YXZ';q.rotation.y=j?Math.PI:0;q.rotation.x=-.85;g.add(q)
   hoop(11,.82,dark,0,0,0,q);ball(11,4,.8,dark,0,7,.2,q)
   for(let b of [-1,1]){box(6,.9,1,dark,b*5,1,0,q);tube([[b*5,-5,1],[b*18,2,0],[b*15,-8,0],[b*6,-5,0]],.86,dark,q)}
   tube([[-3,10,0],[0,19,0],[5,10,0]],1,dark,q)
   let u=new T.Group();u.position.set(j?30:-30,14,0);u.rotation.order='YXZ';u.rotation.y=j?-1.571:1.571;u.rotation.x=-.85;g.add(u)
   tube([[-14,0,0],[0,5,0],[18,-6,0],[18,6,0],[0,-5,0],[-14,0,0]],.84,dark,u);ball(1,1,.5,dark,-9,0,.5,u)
  }
 }else if(code==='Q2'){
  let m=surface('#ead7aa','crack')
  let q=new T.Group();q.scale.z=.6;g.add(q);vessel([[24,0],[24,6],[18,10],[38,27],[40,45],[32,66],[12,80],[11,92],[15,98],[14,100]],m,'',m,q)
  for(let b of [-1,1]){
   tube([[b*13,74,0],[b*22,79,0],[b*32,64,0]],4,m)
   around(30,(x,y)=>{
    const r=26,depth=.6*Math.sqrt(40**2-(r*x)**2-(y*r*1.23)**2)
    ball(1.86,1.86,1.7,m,r*x,42+r*y,depth*b)
   })
   for(let j of [-1,1]){hoop(4,1.5,m,j*8,47,23*b);tube([[0,30,23*b],[19*j,46,21*b],[0,64,19*b]],1.6,m)
    tube([[1*j,43,24*b],[9*j,38,23*b],[15*j,41,22*b],[10*j,34,23*b],[3*j,33,23*b]],1.28,m)
    tube([[1*j,42,24*b],[4*j,46,24*b],[5*j,53,23*b],[13*j,54,21*b]],1.1,m)
    ball(1.4,2.7,1.25,m,j,41,24*b)}
  }
 }else if(code==='Q3')cong(code,surface('#b79160','cong'))
 else if(code==='Q4'){
  let q=new T.Group();g.add(q);q.rotation.z=-1.2
  lathe([[4,-50],[3,-43],[2.7,-12],[3.3,20],[3.1,40],[4,50],[2,50],[2,-50],[4,-50]],surface('#c29869','jade'),'',q)
  for(let j=0;j<7;j++)ball(1.43,1.56,.54,dark,0,-31+j*9.5,2.9,q)
 }else if(code==='R1')mirror(code)
 else if(code==='R2'){
  vessel([[7,27],[22,37],[32,56],[33,80],[34,86]],gold)
  for(let h of [43,65,79,85])band(h===43?26:33,1.2,gold,h)
  around(3,(x,z,a)=>{ball(9,10,8,gold,17*x,34,17*z);tube([[18*x,35,18*z],[18*x,7,18*z],[24*x,2,24*z],[25*x,6,25*z]],3,gold)})
  around(24,(x,z,a,i)=>{
   const q=new T.Group();q.rotation.y=a;g.add(q)
   tube([[-3,42,26],[3,54,32],[0,59,33],[-3,57,33],[0,54,32]],1,gold,q)
   tube([[0,70,33],[3,75,33],[-3,78,33],[0,72,33]],.77,gold,q)
   ball(1.45,1.45,1.4,i%2?gold:white,0,82,33,q)
  })
  around(12,(x,z,a,i)=>{
   for(let h of [50,69]){
    let q=new T.Group();q.rotation.y=a;g.add(q)
    for(let j=0;j<8;j++)ball(1.25,2.2,1.1,gold,6*sin(j*.785),h+6*cos(j*.785),h===50?31:33,q).rotation.z=-j*.785
    ball(3.8,4.2,3,[0xc02434,0x14a99d,0xf9edd0][(i+h)%3],0,h,h===50?32:34,q)
    hoop(4.5,1,gold,0,h,h===50?32:34,q)
   }
  })
  for(let b of [-1,1]){tube([[31*b,52,0],[42*b,51,0],[39*b,63,0],[45*b,80,0],[38*b,85,0],[31*b,80,0]],3,gold);ball(4,4,4,white,41*b,91,0)
   ball(5,4,4,gold,43*b,84,0);ball(1,1,.8,dark,45*b,85,3.2)
   for(let j=0;j<3;j++)tube([[42*b,61+6*j,0],[48*b,62+6*j,0],[47*b,66+6*j,0]],1.5,gold)}
 }else if(code==='R3')bi(surface('#ab9a52','jadebi'),18.9,code)
 else if(code==='G2'){
  let m=surface('#bc6263','glaze');vessel([[10,0],[10,4],[17,14],[20,35],[19,46],[9,55],[6,67],[6,89],[8,98],[13,100]],m)
  band(12.6,.72,white,100);around(26,(x,z,a)=>{let q=new T.Group();g.add(q);q.rotation.y=a;ball(1.84,10,1.5,m,0,12,15.3,q).rotation.x=.36})
 }else if(code==='G3'){
  let m=surface('#142d76','glaze');vessel([[28,0],[28,3],[37,5],[47,13],[50,20]],m);band(49.5,.62,white,20)
  tube([[-17,4,-1],[-12,3,11],[5,3,15],[15,3,4],[11,3,-6],[-7,3,-15],[-8,3,-22],[11,3,-18],[18,3,-13]],2,white)
  ball(6,1.8,3.5,white,-17,4,-4)
  for(let j=0;j<20;j++){let a=j*.204-.35;ball(.95,1,1.8,white,16*sin(a),3.45,17*cos(a)).rotation.y=a}
  ball(.86,.6,.86,dark,-18.5,5.65,-5)
  for(let b of [-1,1])for(let n of [-1,0,1])tube([[11*b,3,-6*b],[15*b,3,-9*b+n*1.3],[17*b,3,-9*b+2*n]],.58,white)
  tube([[-22,4,-4],[-26,4,-6],[-25,4,-12],[-21,4,-14]],.5,white)
  for(let j of [-1,1]){tube([[11*j,3,10*j],[3*j,3,3*j],[11*j,3,-6*j]],1.3,white);tube([[-14,3,-4],[-17+j*4,3,-10],[-24+j*4,4,-9]],.72,white)}
 }else foreign(code,g)
 const frame=new T.Group();frame.add(g)
 const bounds=new T.Box3().setFromObject(g),size=bounds.getSize(new T.Vector3())
 g.position.sub(bounds.getCenter(new T.Vector3()));frame.scale.setScalar(1/Math.max(...size.toArray()))
 return frame
}
const paintings={WT1:436535,WT2:248292,WQ1:451802,WQ2:319319,WQ4:308123,WR1:451846,WR2:11122,WR3:450434,WG1:553649}
const images={}
async function prepare(code){
 const id=paintings[code]
 if(!id||images[id])return
 let im=new Image();im.src=openAccess[id];await im.decode();images[id]=im
}
function foreign(code,g){
 const T=THREE,{mat,box,ball,hoop,band,mesh,lathe,vessel,tube}=kit(g)
 const gold=mat(0xe6a541,.75,.26),ivory=mat(0xf4ead1),bronze=mat(0x896038,.7),black=mat(0x422619),image=images[paintings[code]]
 let picture
 if(image){
  const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;t.anisotropy=4
  picture=mat(0xffffff,.02,.58,t)
 }
 function face(o,rx,ry,ox=.5,oy=.5){
  let {position:p,uv}=o.geometry.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,ox+p.getX(i)*rx,oy+p.getY(i)*ry)
 }
 function wrap(p,k,rx,ry,y0){
  let a=lathe(p,picture),{position:b,uv}=a.geometry.attributes
  for(let i=0;i<b.count;i++)uv.setXY(i,.5+rx*b.getX(i),y0+ry*b.getY(i))
  let [r,h]=p.at(-1)
  lathe(p.map(([x,y])=>[Math.max(.3,x-1.2),y+.2]),k)
  band(r-.6,.76,k,h)
  mesh(new T.CylinderGeometry(p[0][0],p[0][0],2,64),k,0,1)
 }
 if(code==='WT1'||code==='WR2'){
  const w=100,h=w*image.height/image.width
  box(w+11,h+11,4,black)
  for(let [b,z,m] of [[5,1,gold],[3,2,bronze],[1,2.6,ivory],[.45,3,gold]])for(let j of [-1,1]){
   box(w+2*b+2,1.7,1.4,m,0,(h/2+b)*j,z);box(1.7,h+b*2,1.4,m,(w/2+b)*j,0,z)
  }
  mesh(new T.PlaneGeometry(w,h),picture,0,0,2.7)
  for(let j of [-1,1])for(let x=-49;x<51;x+=2)ball(.52,.48,.55,gold,x,j*(h/2+3),2.72)
 }else if(code==='WR3'){
  let p=new T.Shape()
  for(let i=0;i<16;i++){let a=i*tau/16,r=i%2?38.5:50;p[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))}
  p.closePath()
  let o=mesh(new T.ExtrudeGeometry(p,{depth:6,bevelThickness:.4,bevelSize:.46,bevelSegments:3}),[picture,mat(0xb8895d)])
  face(o,.0089,.0094,.498,.495)
 }else if(code==='WT2'){
  let clay=mat(0xb48257,.02,.74)
  wrap([[8,0],[9,2],[7,5],[16,16],[21,31],[22,41],[18,52],[11,58],[10,66],[12,90],[16,94],[16,98]],clay,.014,.0091,.052)
  for(let b of [-1,1])tube([[16*b,53,0],[18*b,76,0],[16*b,83,0],[11*b,82,0]],1.8,clay)
  for(let h of [61,64,93])band(h===93?15:11,.65,black,h)
 }else if(code==='WT3'){
  let m=mat(0xd99318,.53,.18,patina('#ffe4ab','glaze'))
  vessel([[12,0],[12,2],[4,4],[2,8],[3,13],[2,18],[6,50],[7,77],[6,89],[5,94],[7,98]],m,'flower6')
 }else if(code==='WT4'){
  let colors=[0x40a7ba,0xc59134,0x9f4730,0x388e73,0xf0cb60,0x60afb0,0x91b89e,0xe6d7b6]
  for(let j=0;j<8;j++){
   let r=24+j*3.36
   for(let i=0;i<=56+j*5;i++){
    let a=.37+(tau-.74)*i/(56+j*5)
    ball(.86,j===7?3:1.84,1,colors[j],r*sin(a),r*cos(a),.22*sin(i)).rotation.z=-a
   }
  }
  for(let b of [-1,1])for(let j=0;j<9;j++)box(2.3,4,2,colors[j%8],b*(8.4+j*1.13),22+j*3.1,0).rotation.z=-b*.35
 }else if(code==='WT5'){
  let m=mat(0xffffff,.12,.24,patina('#74a979','jade'))
  lathe([[19,0],[20,-19],[28,-27],[35,-28],[36,-26],[30,-17],[30,12],[38,19],[48,21],[50,24],[46,29],[36,29],[22,24],[19,16],[19,0]],m).rotation.x=1.22
 }else if(code==='WT6'||code==='WG2'||code==='WG3'){
  let blue=code==='WT6',m=mat(blue?0x133d8e:code==='WG2'?0xe9deca:0xabc8c4,.25,.15)
  if(!blue){m.transparent=true;m.opacity=code==='WG2'?.78:.47}
  if(blue){
   vessel([[15,0],[15,1],[4,7],[4,14],[12,22],[13,35],[9,44],[9,49],[5,52],[4,56],[6,58],[3,59],[1.5,98],[2,100]],m)
   for(let j=0;j<10;j++){let a=j*tau/10
    for(let y=24;y<44;y+=4){let r=y>36?12:14;ball(1.8,2.44,1.8,m,r*sin(a),y,r*cos(a))}
   }
  }else if(code==='WG2')vessel([[11,0],[12,3],[17,10],[18,20],[14,30],[5,37],[8,43],[6,47],[8,53],[3,63],[2,92],[2.5,100]],m,'rib')
  else{
   lathe([[18,0],[18,1],[7,9],[4,20],[8,25],[5,29],[6,38],[12,42],[13,93],[12,98],[11,97],[10,48],[0,43]],m)
   for(let y of [0,25,31,44,49,90,94,98])band(y===0?18:y<40?7:12,.54,bronze,y)
   for(let i=0;i<14;i++){let a=tau*i/14;ball(1,2,1,bronze,12*sin(a),92,12*cos(a))}
  }
 }else if(code==='WQ1'||code==='WR1'){
  let dish=code==='WR1',p=dish?[[18,0],[18,3],[30,5],[43,16],[50,19]]:[[16,0],[16,4],[24,6],[41,24],[50,39]]
  lathe(p,ivory);let o=lathe([[0,4],...p.slice(1).map(([x,y])=>[x,y+1])],picture)
  let {position:v,uv}=o.geometry.attributes
  let s=dish?.00743:.00722
  for(let i=0;i<v.count;i++)uv.setXY(i,.5+v.getX(i)*s,(dish?.439:.505)-v.getZ(i)*s)
  band(49.9,.7,dish?0x384057:0xcdaa82,p.at(-1)[1]+.5)
  if(dish)g.rotation.x=1.28
 }else if(code==='WQ2')wrap([[21,0],[22,15],[26,55],[30,86],[34,97],[37,100]],mat(0xb86f36),.008,.0079,.08)
 else if(code==='WQ4')wrap([[15,0],[22,65],[29,96],[31,100]],mat(0x948777,.75),.0066,.00925,.032)
 else if(code==='WG1')wrap([[18,0],[22,6],[26,41],[34,77],[45,100]],mat(0x108897),.0059,.0052,.237)
 else if(code==='WQ3'){
  let m=mat(0x84532f,.14,.5,patina('#ffedd6','jade'))
  vessel([[14,0],[14,95],[15,97]],m)
  for(let h of [3,92])band(14,1.3,ivory,h)
  for(let b of [-1,1]){box(4,92,4,black,b*12,47,8);ball(3,6,3,bronze,b*12,73,9)}
  tube([[-23,1,0],[-23,68,0],[-23,83,0]],1.6,black);ball(3,9,3,black,-23,78,0)
 }
}
