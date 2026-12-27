// Paper, metal and screens keep real DOM content for zoom, links and assistive technology.
function signaturePen(intro,ink){
  const holder=document.createElement('div')
  holder.className='pen-holder'
  holder.setAttribute('aria-hidden','true')
  const facets=Array.from({length:16},(_,i)=>'<i style="--angle:'+i*22.5+'deg;--shine:'+(.64+.64*Math.max(0,Math.cos((i-1)*Math.PI/8)))+'"></i>').join('')
  holder.innerHTML='<div class="barrel">'+facets+'<b></b></div>'
  intro.append(holder)
  const bounds={width:ink.clientWidth,left:(intro.clientWidth-ink.clientWidth)/2,top:intro.clientHeight*.48-ink.clientHeight/2}
  const scale=bounds.width/270
  const shadow=document.createElement('i')
  shadow.className='pen-shade'
  intro.append(shadow)
  holder.style.fontSize=scale+'px'
  return (point,cap,t)=>{
    holder.style.transform='translate3d('+(bounds.left+(point.x+cap*8)*scale)+'px,'+
      (bounds.top+(point.y-cap*12)*scale)+'px,0) rotate('+(42+cap*14+Math.sin(t*20)*2)+'deg)'
    holder.style.opacity=shadow.style.opacity=1-cap
    shadow.style.fontSize=scale+'px'
    shadow.style.transform='translate3d('+(bounds.left+point.x*scale)+'px,'+(bounds.top+point.y*scale)+'px,0) rotate(59deg)'
  }
}

function paperTilt(el,limit){
  function clear(){
    el.style.removeProperty('--tx')
    el.style.removeProperty('--ty')
    el.style.removeProperty('--light-x')
  }
  el.addEventListener('pointermove',e=>{
    if(!motion.matches || e.pointerType==='touch'||el.getAttribute('aria-pressed')==='true')return clear()
    const r=el.getBoundingClientRect()
    const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height
    el.style.setProperty('--tx',limit*(.5-y)+'deg')
    el.style.setProperty('--ty',limit*(x-.5)+'deg')
    el.style.setProperty('--light-x',x*100+'%')
  })
  for(const name of ['pointerleave','pointercancel','click'])el.addEventListener(name,clear)
}

// Rotation uses pointer capture and an equivalent range input for keyboard access.
function orbitControl(label,limit,apply){
  const control=document.createElement('label')
  control.className='orbit'
  const slider=document.createElement('input')
  slider.type='range'
  slider.min=-limit
  slider.max=limit
  slider.value=0
  slider.setAttribute('aria-label',label)
  slider.oninput=()=>apply(Number(slider.value))
  control.append(label,slider)
  let start
  function bind(el,pick){
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||e.target.closest('button,a,input'))return
      start={x:e.clientX,y:e.clientY,angle:Number(slider.value)}
      el.setPointerCapture(e.pointerId)
    })
    el.addEventListener('pointermove',e=>{
      if(!start||!el.hasPointerCapture(e.pointerId))return
      if(Math.abs(e.clientX-start.x)<4)return
      slider.value=start.angle+(e.clientX-start.x)*limit*2/el.clientWidth
      slider.oninput()
    })
    el.addEventListener('pointerup',e=>{
      if(start && Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)pick?.(e)
      start=null
    })
    el.addEventListener('pointercancel',()=>start=null)
  }
  return {control,slider,bind}
}

function enhanceProject({viewer,device,tools,xray,rows,info,groups,inspect,magnify,button,make}){
  const shell=make('div',undefined,'hardware')
  const rig=make('div',undefined,'angle-stage')
  const stand=make('div',undefined,'stand')
  device.before(rig)
  rig.append(shell)
  shell.append(device,stand)
  const rotation=orbitControl('Device angle',32,a=>shell.style.setProperty('--turn',a+'deg'))
  rotation.bind(shell)
  const kind=button('Laptop',()=>{
    const desktop=shell.classList.toggle('monitor-mode')
    kind.textContent=desktop?'Monitor':'Laptop'
    kind.setAttribute('aria-label',desktop?'Switch to laptop':'Switch to monitor')
  })
  kind.title='Switch between laptop and monitor'
  const controls=make('div',undefined,'device-options')
  controls.append(kind,rotation.control)
  rig.after(controls)
  // Keep the magnifier's image sampling plane parallel to the screen.
  const sync=()=>{
    rig.hidden=controls.hidden=device.hidden
    kind.hidden=device.classList.contains('mobile')
    const zoom=device.classList.contains('magnifying')
    shell.classList.toggle('flat',zoom)
    rotation.slider.disabled=zoom
    magnify.disabled=device.hidden||!device.querySelector('img')
  }
  new MutationObserver(sync).observe(device,{attributes:true,attributeFilter:['class','hidden']})
  sync()
  const layers=make('div',undefined,'layer-pile')
  const keys=[...rows.children]
  const layersOrbit=orbitControl('Rotate layers',48,a=>layers.style.setProperty('--yaw',a+'deg'))
  layersOrbit.bind(layers)
  const expand=button('Separate layers',()=>{
    const separated=layers.classList.toggle('exploded')
    expand.textContent=separated?'Stack layers':'Separate layers'
    expand.setAttribute('aria-pressed',String(separated))
  },'quiet-link')
  function highlight(){
    const active=keys.findIndex(el=>el.getAttribute('aria-pressed')==='true')
    Array.from(layers.children).forEach((el,i)=>{
      el.classList.toggle('chosen',active===i)
      el.setAttribute('aria-pressed',String(active===i))
    })
  }
  for(const [i,key] of keys.entries()){
    const panel=button(key.textContent,()=>key.click())
    panel.setAttribute('aria-label',key.textContent)
    panel.title=groups.get(key.textContent).join(' · ')
    panel.style.setProperty('--level',i-(keys.length-1)/2)
    panel.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')key.click()})
    panel.onfocus=()=>key.click()
    layers.append(panel)
    new MutationObserver(highlight).observe(key,{attributes:true,attributeFilter:['aria-pressed']})
  }
  highlight()
  layers.style.setProperty('--count',keys.length)
  rows.before(layers,layersOrbit.control)
  if(keys.length>1)rows.before(expand)
  rows.classList.add('layer-source')
  rows.hidden=true
  info.setAttribute('aria-live','polite')
}

function installDepth({$,all,make,button,commands,openPanel,studio,content,mini,nick,scene,go}){
  paperTilt($('.portrait'),10)
  const facts=window.nickFacts
  const pdf=$('.actions [download]')
  function book(){
    openPanel('Résumé')
    const volume=make('div',undefined,'volume')
    const leaf=make('article',undefined,'leaf')
    const nav=make('div',undefined,'book-nav')
    const counter=make('span')
    counter.setAttribute('role','status')
    const pages=[
      ['Nickson D Kumar','Web Developer · UI/UX Designer'],
      ['Profile',facts.identity],
      ['Education',facts.education],
      ['Development',facts.development],
      ['Design',facts.design],
      ...[...cards].map(c=>[$('h3',c).textContent,$('.work-desc',c).textContent,all('.tags span',c).map(el=>el.textContent).join(' · ')]),
      ['Recognition',facts.awards],
      ['Contact',facts.availability]
    ]
    let index=0
    const prev=button('← Back',()=>turn(-1),'quiet-link')
    const next=button('Open →',()=>turn(1),'quiet-link')
    function turn(direction){
      const dest=index+direction
      if(!pages[dest])return
      if(direction&&motion.matches){
        const sheet=leaf.cloneNode(true)
        sheet.classList.add('turning')
        sheet.setAttribute('aria-hidden','true')
        volume.append(sheet)
        sheet.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(-direction*112)+'deg)',opacity:.1}],
          {duration:460,easing:'ease-in-out'}).onfinish=()=>sheet.remove()
      }
      index=dest
      const [title,body,stack]=pages[index]
      leaf.classList.toggle('cover',!index)
      leaf.replaceChildren(make('small',index?'NDK    /    '+String(index).padStart(2,'0'):'PORTFOLIO  ·  RÉSUMÉ'),make('h3',title),make('p',body))
      if(stack)leaf.append(make('small',stack))
      prev.disabled=!index
      next.disabled=index===pages.length-1
      next.textContent=index?'Next →':'Open →'
      counter.textContent=(index+1)+' / '+pages.length
      leaf.scrollTop=0
    }
    const download=pdf.cloneNode(true)
    download.textContent='Download original PDF ↓'
    download.className='quiet-link'
    nav.append(prev,counter,next)
    volume.append(leaf)
    content.append(volume,nav,download)
    turn(0)
    let touch
    volume.addEventListener('touchstart',e=>touch=e.touches[0].clientX,{passive:true})
    volume.addEventListener('touchend',e=>{
      const dx=touch-e.changedTouches[0].clientX
      if(Math.abs(dx)>48)turn(Math.sign(dx))
    })
    const handle=e=>{
      if(e.key==='ArrowRight')turn(1)
      if(e.key==='ArrowLeft')turn(-1)
    }
    studio.addEventListener('keydown',handle)
    studio.addEventListener('close',()=>studio.removeEventListener('keydown',handle),{once:true})
  }
  document.addEventListener('readbook',book)
  $('#about>div').append(button('Résumé book ↗',book,'quiet-link book-open'))
  commands.push(['Read résumé book',book])

  let modulePromise
  const visible=new Set()
  function palette(){
    const css=getComputedStyle(document.documentElement)
    return {...Object.fromEntries(['shirt','trim','pants','shoe','hem'].map(name=>[name,css.getPropertyValue('--'+name).trim()])),
      theme:document.documentElement.dataset.theme,night:scene.classList.contains('night'),sky:scene.dataset.sky,
      lit:!scene.classList.contains('unlit'),weather:scene.dataset.weather}
  }
  function mount(parent,type,onPick){
    const canvas=make('canvas',undefined,'clay clay-'+type)
    canvas.setAttribute('aria-hidden','true')
    parent.append(canvas)
    let model,yaw=0,raf,alive=true,rotation
    const draw=()=>{
      cancelAnimationFrame(raf)
      raf=requestAnimationFrame(()=>{
        if(alive&&visible.has(rebuild)&&model)model.draw(model.angle+yaw*Math.PI/180)
      })
    }
    async function rebuild(){
      if(!alive||!parent.isConnected)return
      try{
        modulePromise ||= import('./assets/scenes.js')
        const library=await modulePromise
        if(!alive||!parent.isConnected)return
        model=library.model(canvas,type,palette())
        draw()
      }catch{
        // Keep the illustrated desk, avatar and navigation when WebGL is unavailable.
        cleanup()
        canvas.remove()
        rotation?.control.remove()
      }
    }
    function cleanup(){
      alive=false
      visible.delete(rebuild)
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(raf)
      model=null
    }
    if(type==='nick'){
      parent.addEventListener('pointerenter',()=>{if(motion.matches){yaw=16;draw()}})
      parent.addEventListener('pointerleave',()=>{yaw=0;draw()})
    }
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        visible.add(rebuild)
        if(!$('#signature-intro'))rebuild()
      }else visible.delete(rebuild)
    })
    const resize=new ResizeObserver(draw)
    resize.observe(canvas)
    observer.observe(canvas)
    if(type==='room'||type==='shelf'){
      rotation=orbitControl(type==='room'?'Rotate room':'Rotate shelf',type==='room'?68:25,value=>{yaw=value;draw()})
      rotation.bind(canvas,e=>{
        const r=canvas.getBoundingClientRect()
        const hit=model?.pick((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
        if(hit!==undefined)onPick(hit)
      })
      parent.after(rotation.control)
    }
    return cleanup
  }
  if(location.protocol==='file:'||!window.WebGL2RenderingContext)return
  const refresh=()=>visible.forEach(rebuild=>rebuild())
  mount(nick,'nick')
  mount(scene,'desk')
  const shelf=make('div',undefined,'shelf')
  $('#awards>div').append(shelf)
  mount(shelf,'shelf',i=>all('.award-open')[Number(i)]?.click())
  let disposeRoom
  document.addEventListener('openroom',event=>{
    disposeRoom?.()
    const map=event.target
    const stage=make('div',undefined,'room-stage')
    map.prepend(stage)
    disposeRoom=mount(stage,'room',id=>{
      if(id==='Window')return $('.desk-view',map).click()
      if(id==='Nick'||id==='Coffee'){studio.close();document.dispatchEvent(new Event('coffeechat'));return}
      if(id==='Lamp')return $('.hot.light').click()
      if(id==='Plant'){studio.close();$('.hot.plant').click();return}
      if(id==='Keyboard'||id==='Clock'||id==='Commands'){studio.close();$('.hot.monitor').click();return}
      $('button[title="'+id+'"]',map)?.click()
    })
  })
  studio.addEventListener('close',()=>{disposeRoom?.();disposeRoom=null})
  const appearance=new MutationObserver(refresh)
  appearance.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  appearance.observe(scene,{attributes:true,attributeFilter:['class','data-weather','data-sky']})
  const intro=new MutationObserver(records=>{
    if(records.some(r=>[...r.removedNodes].some(n=>n.id==='signature-intro')))refresh()
  })
  intro.observe(document.body,{childList:true})
}
