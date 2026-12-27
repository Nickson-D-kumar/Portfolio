import * as T from './three/three.module.min.js'

// Share a single WebGL context. Each surface keeps its last rendered frame.
let renderer
const geo=new Map(), materials=new Map()
const unit=(name,make)=>{
  if(!geo.has(name))geo.set(name,make())
  return geo.get(name)
}
function material(color){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.68,metalness:color===gold?.32:0}))
  return materials.get(color)
}
const gold=0xe8af53,ink=0x27323b,wood=0xb77c51,cream=0xffedc8,green=0x34634e
function node(parent,x=0,y=0,z=0,shape,color){
  const obj=shape?new T.Mesh(shape,material(color)):new T.Group()
  parent.add(obj)
  obj.position.set(x,y,z)
  return obj
}
function box(p,c,x,y,z,w,h,d){
  const m=node(p,x,y,z,unit('box',()=>new T.BoxGeometry()),c)
  m.scale.set(w,h,d)
  return m
}
function oval(p,c,x,y,z,w,h=w,d=w){
  const m=node(p,x,y,z,unit('sphere',()=>new T.SphereGeometry(1,20,14)),c)
  m.scale.set(w,h,d)
  return m
}
function tube(p,c,x,y,z,r,h,ratio=1){
  const m=node(p,x,y,z,unit('tube'+ratio,()=>new T.CylinderGeometry(ratio,1,1,24)),c)
  m.scale.set(r,h,r)
  return m
}
function hoop(p,c,x,y,z,r,thickness=.13){
  const m=node(p,x,y,z,unit('ring'+thickness,()=>new T.TorusGeometry(1,thickness,10,36)),c)
  m.scale.setScalar(r)
  return m
}
function point(p,id){p.userData.action=id;return p}
function shade(p,x,y,z,w,d){
  const m=oval(p,0x000000,x,y,z,w,.008,d)
  if(!materials.has('shade'))materials.set('shade',new T.MeshBasicMaterial({color:0x231e19,transparent:true,opacity:.14,depthWrite:false}))
  m.material=materials.get('shade')
}
function nick(parent,palette,seated=false){
  const {shirt,trim,pants,shoe,theme}=palette
  const skin=0xcd7b4e,hair=0x282332
  const n=node(parent)
  const body=node(n,0,1.18,0)
  const coat=theme==='Retro'?0xb3472e:shirt
  tube(body,coat,0,0,0,.46,.75,.84)
  oval(body,coat,0,.28,0,.41,.23,.41)
  tube(body,trim,0,-.33,0,.465,.07)
  if(theme==='Midnight'){
    oval(body,trim,0,.45,-.19,.56,.42,.46)
    for(const i of [-1,1])tube(body,cream,i*.09,.18,.43,.015,.3)
    oval(body,gold,.22,.08,.38,.073)
  }else if(theme==='Sketchbook'){
    box(body,trim,0,-.09,.419,.49,.5,.08)
    for(const i of [-1,1])box(body,trim,.19*i,.25,.373,.085,.38,.08)
    box(body,gold,.105,.04,.47,.033,.16,.025).rotation.z=-.2
  }else if(theme==='Dusk'){
    for(const i of [0,.14])tube(body,trim,0,-.16+i,0,.451,.062)
    tube(body,0xf5b37e,0,.365,0,.422,.12)
  }else{
    for(const i of [-1,1])box(body,trim,i*.114,.235,.385,.12,.29,.09).rotation.z=i*-.58
    box(body,theme==='Blueprint'?0xaee7ed:cream,0,.02,.435,.08,.53,.05)
    box(body,cream,.232,.08,.38,.14,.064,.066)
  }
  for(const i of [-1,1]){
    const arm=node(body,i*.415,.24,0)
    arm.rotation.z=i*.22
    if(seated)arm.rotation.x=-.95
    oval(arm,shirt,0,-.23,0,.156,.34,.155)
    tube(arm,trim,0,-.447,0,.146,.08)
    oval(arm,skin,0,-.595,0,.142,.176,.15)
    if(!seated){
      tube(n,pants,.219*i,.51,0,.178,.73,.99)
      tube(n,palette.hem,.219*i,.245,0,.184,.085)
      oval(n,shoe,.223*i,.143,.07,.212,.148,.327)
      oval(n,cream,.223*i,.064,.07,.217,.061,.33)
    }
  }
  const head=node(n,0,2.064,0)
  head.rotation.z=-.038
  oval(head,skin,0,0,0,.678,.682,.607)
  for(const i of [-1,1]){
    oval(head,skin,i*.664,-.084,.02,.134,.19,.103)
    oval(head,0x9c4937,i*.698,-.08,.108,.062,.105,.036)
    oval(head,0xfff5e6,i*.235,-.048,.549,.134,.15,.057)
    oval(head,0x33232a,i*.235,-.05,.594,.084,.108,.041)
    oval(head,0xffffff,i*.235-.026,-.014,.63,.026)
    oval(head,hair,i*.236,.142,.555,.144,.038,.047).rotation.z=i*-.11
    oval(head,0xb55f40,i*.382,-.205,.469,.083,.036,.019)
  }
  oval(head,0xd77e52,0,-.183,.585,.067,.054,.055)
  oval(head,0x602e2a,0,-.324,.517,.159,.082,.034)
  oval(head,0xffefdc,0,-.294,.548,.11,.022,.015)
  oval(head,hair,0,.232,-.143,.742,.64,.648)
  for(const [x,y,z,r] of [[-.61,.26,.14,.19],[-.54,.47,.35,.23],[-.34,.62,.31,.25],[-.12,.58,.49,.254],[.16,.63,.36,.26],[.43,.53,.35,.237],[.59,.34,.18,.185],[-.26,.43,.552,.15],[.05,.803,.09,.16],[-.47,.56,-.19,.23],[.52,.51,-.18,.23]]){
    oval(head,hair,x,y,z,r,r*.92,r)
  }
  return n
}
function cup(p,x,y,z){
  const t=node(p,x,y,z)
  box(t,ink,0,.09,0,.72,.18,.55)
  tube(t,gold,0,.4,0,.12,.55)
  tube(t,gold,0,.862,0,.2,.65,2.1)
  tube(t,0x98612a,0,1.192,0,.35,.012)
  for(const i of [-1,1])hoop(t,gold,.32*i,.91,0,.22,.21)
  return t
}
function desk(p,palette,room){
  const table=node(p)
  box(table,wood,0,0,0,7.65,.19,2.12)
  box(table,0x825039,0,-.12,0,7.44,.075,2)
  if(room){
    for(const x of [-3.36,3.36])for(const z of [-.7,.7])tube(table,wood,x,-1, z,.11,1.89)
    box(p,0xc89d74,0,-2,0,10,.22,7.4)
    for(let i=-3;i<=3;i++)box(p,0x966d50,0,-1.88,i,10,.01,.022)
    const wall=box(p,0xaabfad,-4.93,.96,0,.16,5.9,7.45)
    wall.name='side-wall'
    box(p,palette.night?0x425269:0xe6dbc0,0,.96,-3.65,10,5.9,.16)
    oval(p,green,.1,-1.87,1,3.4,.02,2.2)
    const trophy=point(cup(p,-3.52,.2,-2.88),'Trophy')
    trophy.scale.setScalar(1.2)
    box(p,wood,-3.52,.1,-3,2,.16,1)
    const kit=point(node(p,3.58,-1.43,1.9),'Toolbox')
    box(kit,0xb84c34,0,0,0,1.56,.86,.95)
    box(kit,gold,0,0,.49,.18,.24,.06)
    hoop(kit,ink,0,.42,0,.25,.22)
    const phone=point(node(p,-3.5,-1.32,1.8),'Phone')
    tube(phone,green,0,-.18,0,.66,.52,.76)
    box(phone,ink,0,.19,0,1.3,.2,.29)
    for(const i of [-1,1])oval(phone,ink,i*.52,.08,0,.225)
    const pad=point(node(p,1.98,.17,.64),'Notebook')
    box(pad,green,0,0,0,.73,.14,.77)
    box(pad,cream,0,.081,0,.56,.033,.58)
  }
  const back=room?-3.45:-1.25
  const window=point(node(p,1.71,2.4,back),'Window')
  const sky=palette.night?0x253759:palette.weather==='rain'?0x86adbb:palette.sky==='sunset'?0xfbb683:0xc0e0dd
  box(window,wood,0,0,0,1.94,1.51,.12)
  box(window,sky,0,0,.08,1.78,1.36,.06)
  oval(window,cream,.36,.34,.15,.164)
  box(window,cream,0,0,.18,.066,1.4,.07)
  box(window,cream,0,0,.18,1.85,.058,.07)
  if(palette.weather && palette.weather!=='clear'){
    for(let i=0;i<3;i++)oval(window,0xf8f6e9,-.6+i*.18,.26,.19,.16,.1+i%2*.09,.074)
    if(['rain','snow'].includes(palette.weather))for(let i=0;i<5;i++)oval(window,0x518eae,-.74+i*.135,-.21-i%2*.17,.19,.022,.075,.03)
  }
  const clock=point(node(p,-3.21,2.64,back),'Clock')
  tube(clock,green,0,0,0,.46,.12).rotation.x=Math.PI/2
  tube(clock,cream,0,0,.08,.393,.08).rotation.x=Math.PI/2
  const now=new Date()
  for(const [a,len] of [[now.getMinutes()*Math.PI/30,.32],[(now.getHours()+now.getMinutes()/60)*Math.PI/6,.22]]){
    const h=node(clock,0,0,.145)
    h.rotation.z=-a
    box(h,ink,0,len/2,0,.038,len,.03)
  }
  box(p,green,-.27,.8,-.96,1.64,1.45,.24)
  const person=point(nick(p,palette,true),'Nick')
  person.position.set(-.29,-.56,-.42)
  person.scale.setScalar(1.2)
  const lamp=point(node(p,-2.82,.11,-.5),'Lamp')
  tube(lamp,green,0,.06,0,.39,.12)
  box(lamp,green,-.15,.78,0,.112,1.49,.13).rotation.z=.21
  box(lamp,green,.13,1.72,0,.106,1.02,.14).rotation.z=-1.04
  oval(lamp,gold,-.29,1.46,0,.134)
  tube(lamp,green,.71,1.78,0,.416,.51,.51).rotation.z=.55
  oval(lamp,palette.lit?0xffd96d:cream,.812,1.58,0,.217)
  if(palette.lit){
    const l=new T.PointLight(0xffb549,5,4)
    l.position.set(-1.91,1.61,.25)
    p.add(l)
  }
  const books=point(node(p,-3.43,.135,.39),'Books')
  ;[0xb76544,green,gold].forEach((c,i)=>{
    const b=node(books,0,.076+i*.175,0)
    b.rotation.y=.18*i
    box(b,c,0,0,0,.91,.164,.72)
    box(b,cream,.018,0,.01,.88,.088,.72)
  })
  const monitor=point(node(p,-2.56,.89,.22),'Commands')
  box(monitor,ink,0,0,0,1.16,.81,.09)
  box(monitor,0x203e3b,0,0,.052,1.05,.68,.025)
  for(let i=0;i<5;i++)box(monitor,[0x95d0b2,gold,cream][i%3],-.09+i%2*.1,.22-i*.11,.075,.68-i%3*.11,.039,.02)
  box(monitor,ink,0,-.55,0,.1,.39,.09)
  const mug=point(node(p,-1.76,.135,.632),'Coffee')
  tube(mug,0xd77942,0,.29,0,.268,.56,1.12)
  tube(mug,0x532e25,0,.57,0,.259,.016)
  hoop(mug,0xd77942,-.297,.31,0,.169,.27)
  const keys=point(node(p,-.51,.146,.68),'Keyboard')
  box(keys,ink,0,0,0,1.14,.074,.434)
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)box(keys,cream,-.444+i*.145,.048,-.144+j*.14,.11,.038,.092)
  const laptop=point(node(p,.8,.136,.52),'Monitor')
  box(laptop,ink,0,.056,0,1.98,.1,.91)
  const lid=node(laptop,0,.62,.2)
  lid.rotation.x=.17
  box(lid,0x506d67,0,0,0,1.81,1.15,.13)
  for(const i of [-1,1])for(const j of [-1,1])box(lid,cream,i*.18,j*.052,.085,.032,.17,.034).rotation.z=i*j*.76
  const plant=point(node(p,2.98,.12,.05),'Plant')
  tube(plant,0xb76140,0,.37,0,.37,.74,1.3)
  tube(plant,0xda8052,0,.706,0,.507,.135)
  for(let i=-2;i<=2;i++)oval(plant,i%2?0x53865c:0x32654a,i*.201,1.28-Math.abs(i)*.096,-.05+i%2*.14,.203,.69,.193).rotation.z=-i*.438
  for(const x of [-3.36,-1.75,-.4,.9,2.96])shade(p,x,.108,.17,.69,.57)
}
function shelf(p){
  box(p,wood,0,-.08,0,7.5,.2,1.51)
  for(const i of [-1,1])box(p,0x895636,2.8*i,-.27,0,.22,.35,1.18)
  point(cup(p,-2.36,.05,0),'0').scale.setScalar(1.44)
  const frame=point(node(p,0,1.01,-.18),'1')
  box(frame,green,0,0,0,2.12,1.94,.16)
  box(frame,cream,0,0,.11,1.91,1.73,.06)
  for(let i=0;i<4;i++)box(frame,i?0xa9a78a:green,0,.53-i*.202,.165,i===0?.89:1.34,.058,.025)
  oval(frame,gold,0,-.48,.189,.266,.266,.048)
  const medal=point(node(p,2.44,.19,0),'2')
  for(const i of [-1,1])box(medal,0xb25a3b,i*.23,1.09,-.14,.29,1.16,.065).rotation.z=-i*.43
  tube(medal,gold,0,.46,.02,.593,.169).rotation.x=Math.PI/2
  hoop(medal,cream,0,.46,.12,.473,.053)
  for(const i of [-1,1])for(const j of [-1,1])box(medal,green,i*.224,.46+j*.068,.134,.066,.21,.042).rotation.z=i*j*.74
  for(const x of [-2.4,0,2.4])shade(p,x,.03,0,.86,.47)
}

export function model(canvas,type,palette){
  if(!renderer){
    const surface=document.createElement('canvas')
    const context=surface.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
    if(!context)throw new Error('WebGL2 unavailable')
    renderer=new T.WebGLRenderer({canvas:surface,context,alpha:true,antialias:true})
    renderer.outputColorSpace=T.SRGBColorSpace
  }
  const scene=new T.Scene(),root=node(scene)
  const [height,center,angle,elevation]={
    nick:[3.16,1.49,-.19,.07],desk:[4.31,1.47,-.034,.19],
    room:[10.82,.86,-.58,.48],shelf:[3.13,.94,-.11,.19]
  }[type]
  if(type==='nick'){nick(root,palette);shade(root,0,0,0,.6,.42)}
  else if(type==='shelf')shelf(root)
  else desk(root,palette,type==='room')
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
  camera.position.set(0,center+20*Math.sin(elevation),20*Math.cos(elevation))
  camera.lookAt(0,center,0)
  scene.add(new T.HemisphereLight(0xfff9f3,0xd5baa8,2.04))
  const key=new T.DirectionalLight(0xfff4de,2.12)
  key.position.set(-4,7,5)
  scene.add(key)
  const rim=new T.DirectionalLight(0xc9e6ff,1.46)
  rim.position.set(4,3,-4)
  scene.add(rim)
  const ctx=canvas.getContext('2d')
  const ray=new T.Raycaster()
  function draw(yaw=angle){
    const w=Math.round(canvas.clientWidth),h=Math.round(canvas.clientHeight)
    if(!w||!h)return
    const scale=Math.min(window.devicePixelRatio||1,1.75,1000/w)
    const width=Math.round(w*scale),depth=Math.round(h*scale)
    if(canvas.width!==width||canvas.height!==depth){canvas.width=width;canvas.height=depth}
    const view=Math.max(height,({room:13,shelf:8,desk:8.6,nick:1.78}[type])*h/w)
    camera.top=view/2;camera.bottom=-view/2
    camera.right=view*w/h/2;camera.left=-camera.right
    camera.updateProjectionMatrix()
    root.rotation.y=yaw
    if(type==='room')root.getObjectByName('side-wall').visible=yaw<.06
    renderer.setSize(width,depth,false)
    renderer.render(scene,camera)
    ctx.clearRect(0,0,width,depth)
    ctx.drawImage(renderer.domElement,0,0)
    canvas.dataset.ready='true'
  }
  function pick(x,y){
    ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera)
    let object=ray.intersectObject(root,true)[0]?.object
    while(object && !object.userData.action)object=object.parent
    return object?.userData.action
  }
  return {draw,pick,angle}
}
