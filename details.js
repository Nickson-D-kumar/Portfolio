function installDetails({$,all,make,button,commands,openPanel,studio,content,mini,nick,act,active,finish,scene,hotspot,go,flows}) {
  const icon = '<svg class="guide-face" aria-hidden="true" viewBox="0 0 100 82"><use href="#nick-face"/></svg>'
  const portrait = $('.portrait-image')
  const snap = button('',()=>{
    act('photo',1350)
    if(motion.matches) portrait.animate([{filter:'none'},{filter:'brightness(1.42)',offset:.45},{filter:'none'}],{duration:900})
  },'snap')
  snap.setAttribute('aria-label','Take a snapshot with Mini Nick')
  portrait.append(snap)
  document.addEventListener('click',e=>{
    if(e.target.closest('a[download][href*=".pdf"]')) act('deliver',1750)
  })
  // Accessories share the existing single-action timer and the standing avatar.
  const lens = x=>`<circle cx="${x}" cy="58" r="18" fill="#263337"/><circle cx="${x}" cy="58" r="12" fill="#8daea8"/><circle cx="${x-4}" cy="54" r="4" fill="white"/>`
  const hands='<path d="M20 120L15 68M94 117L100 68" stroke="var(--shirt,#26333d)" stroke-width="17"/><path d="M15 67v-7M100 67v-7" stroke="#df905e" stroke-width="14"/>'
  $('.standing',nick).insertAdjacentHTML('beforeend',`
    <g class="prop optics">${hands}<rect x="20" y="48" width="76" height="19" rx="6" fill="#364e49"/>${lens(37)}${lens(78)}</g>
    <g class="prop camera">${hands}<rect x="18" y="37" width="79" height="47" fill="#243138" rx="7"/><rect x="27" y="32" width="16" height="7" fill="#e6ab5e"/>${lens(59)}<circle class="glint" cx="86" cy="45" r="5" fill="#fff6bd"/></g>
    <g class="prop document"><rect x="38" y="80" width="64" height="79" rx="4" fill="#fffdf0" stroke="#38564b" stroke-width="3"/><path stroke="#689183" stroke-width="4" d="M50 97h20m-20 13h39m-39 11h39m-39 11h25"/><path d="M35 132l9-4m55-9h-5" stroke-width="14" stroke="#df905e"/></g>
    <g class="prop roller"><path d="M97 117V67H73V48h12" stroke="#5f7069" stroke-width="6" fill="none"/><rect x="71" y="33" width="52" height="25" rx="6" fill="var(--accent)" stroke="#f1c681" stroke-width="4"/><path d="M96 115v-10" stroke="#df905e" stroke-width="15"/></g>
    <g class="prop rays" stroke="#d69a3e" stroke-width="5"><path d="M92 62l-7-10m21 6v-14m11 19 9-12"/></g>`)
  let dragging, blockClick=false
  const place=(x,y)=>{
    const left=Math.max(8,Math.min(innerWidth-nick.offsetWidth-8,x))
    const top=Math.max(10,Math.min(innerHeight-nick.offsetHeight-10,y))
    mini.style.right=innerWidth-left-nick.offsetWidth+'px'
    mini.style.bottom=innerHeight-top-nick.offsetHeight+'px'
    mini.style.setProperty('--bubble-x',Math.max(0,215-left-nick.offsetWidth)+'px')
    mini.classList.toggle('low-bubble',top<85)
  }
  nick.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return
    blockClick=false
    mini.dispatchEvent(new Event("undock"))
    cancelDrop()
    const rect=nick.getBoundingClientRect()
    dragging={vx:0,last:e.clientX,time:e.timeStamp,id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top}
    nick.setPointerCapture(e.pointerId)
  })
  nick.addEventListener('pointermove',e=>{
    if(e.pointerId!==dragging?.id)return
    const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y
    if(!blockClick && Math.hypot(dx,dy)<7)return
    dragging.vx=(e.clientX-dragging.last)/Math.max(10,e.timeStamp-dragging.time)
    dragging.pointer={x:e.clientX,y:e.clientY}
    dragging.last=e.clientX
    dragging.time=e.timeStamp
    blockClick=true
    if(!$('#guide').hidden) $('.dismiss').click()
    mini.classList.add('dragging')
    place(dragging.left+dx,dragging.top+dy)
  })
  let falling
  function cancelDrop(){
    cancelAnimationFrame(falling)
    mini.classList.remove('floating','canopy')
  }
  nick.addEventListener('lostpointercapture',e=>{
    const hold=dragging
    dragging=null
    if(!mini.classList.contains('dragging'))return
    mini.classList.remove('dragging')
    if(!hold)return
    const drop=new CustomEvent('nickdrop',{cancelable:true,detail:{...hold.pointer,place}})
    if(!mini.dispatchEvent(drop) || !motion.matches)return
    const rect=nick.getBoundingClientRect()
    const parachute=rect.top<innerHeight*.25
    const fall=parachute?innerHeight-rect.bottom-16:Math.min(58,innerHeight-rect.bottom-10)
    const vx=e.timeStamp-hold.time>120?0:Math.max(-1,Math.min(1,hold.vx))
    const duration=parachute?1550:420
    const start=performance.now()
    mini.classList.add('floating')
    mini.classList.toggle('canopy',parachute)
    function tick(now){
      if(!motion.matches||mini.matches('.travel,.gliding')||!$('#guide').hidden)return cancelDrop()
      const t=Math.min(1,(now-start)/duration)
      const u=Math.min(1,t/.83)
      const x=rect.left+vx*95*(1-(1-u)**3)+(parachute?Math.sin(u*2*Math.PI)*22:0)
      const y=rect.top+fall*(parachute?u*(1.4-.4*u):u*u)-Math.sin(Math.PI*Math.max(0,(t-.83)/.17))*6
      place(x,y)
      if(t<1)falling=requestAnimationFrame(tick)
      else cancelDrop()
    }
    falling=requestAnimationFrame(tick)
  })
  nick.addEventListener('click',e=>{
    if(blockClick && e.detail){e.stopImmediatePropagation();blockClick=false}
  },true)
  nick.addEventListener('dblclick',()=>{
    if(!$('#guide').hidden) $('.dismiss').click()
    act('five',1150)
  })
  function resetPosition(){
    mini.dispatchEvent(new Event('undock'))
    cancelDrop()
    mini.style.removeProperty('right')
    mini.style.removeProperty('bottom')
    mini.style.removeProperty('--bubble-x')
    mini.classList.remove('low-bubble')
  }
  commands.push(['Reset Mini Nick position',resetPosition])
  addEventListener('resize',()=>{
    if(mini.style.right && !dragging){
      const box=nick.getBoundingClientRect()
      place(box.left,box.top)
    }
  })
  let peekY=scrollY, lastPeek=-12000
  addEventListener('scroll',()=>{
    if(!active() || mini.dataset.action || mini.style.right || !motion.matches)return
    if(Math.abs(scrollY-peekY)>240 && performance.now()-lastPeek>12000){
      peekY=scrollY
      lastPeek=performance.now()
      act('peek',1050)
    }
  },{passive:true})
  for(const card of cards){
    let watch,seen=false
    function consider(e){
      if(e.pointerType!=='mouse'||seen||watch)return
      watch=setTimeout(()=>{
        watch=null
        if(!active()||!card.matches(':hover'))return
        if(!mini.dataset.action || mini.dataset.action==='demo'){
          seen=true
          act('watch',1650)
        }
      },1100)
    }
    card.addEventListener('pointerenter',consider)
    card.addEventListener('pointermove',consider)
    card.addEventListener('pointerleave',()=>{
      clearTimeout(watch)
      seen=false
      watch=null
      if(mini.dataset.action==='watch')finish()
    })
  }

  // Hand-lettered wordmark flourish, drawn once.
  $('.wordmark').insertAdjacentHTML('beforeend',`<svg class="autograph" aria-hidden="true" viewBox="0 0 270 57">
    <path pathLength="1" d="M4 44Q18 36 24 7L20 44Q23 13 42 4Q30 23 32 40Q38 42 45 27Q37 48 54 34Q59 25 54 25Q45 44 62 36L78 5Q81 17 62 33L60 41Q82 19 71 34Q65 49 87 25Q78 33 87 37Q87 43 80 40L94 31Q83 49 99 34Q101 19 93 30Q104 37 110 26L105 40Q124 16 116 34Q112 45 131 29M45 20l1-2M128 47L144 9M129 19C175-16 166 45 124 45M162 42L182 5M193 9L167 28Q182 47 190 36L196 26Q187 46 203 28L198 39Q217 17 210 37L221 26L217 39Q237 19 224 36Q221 48 236 27Q225 49 245 28Q238 48 248 33Q257 22 258 30L267 26M37 51Q132 40 230 46"/>
  </svg>`)
  const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('marked');reveal.unobserve(entry.target)}
  }))
  for(const heading of all('.work-heading h2,#skills h2,#awards h2')){
    const node=heading.firstChild
    const split=node.textContent.trimEnd().lastIndexOf(' ')+1
    const mark=make('span',node.textContent.slice(split),'pencil-mark')
    node.textContent=node.textContent.slice(0,split)
    node.after(mark)
    reveal.observe(mark)
  }

  function visitingCard(){
    openPanel('Keep in touch')
    const card=button('',()=>{card.setAttribute('aria-pressed',String(card.getAttribute('aria-pressed')!=='true'))},'visiting')
    card.setAttribute('aria-label','Flip contact card to scan contact QR code')
    card.setAttribute('aria-pressed','false')
    card.innerHTML=`<span class="card-face">${icon}<strong>Nickson D Kumar</strong>Web Developer · UI/UX Designer<small>Flip to scan ↻</small></span>
      <span class="card-face reverse"><img src="assets/contact-qr.svg" alt="Nickson’s contact QR code">Scan to save · Tap to flip</span>`
    const hint=$('small',card)
    card.disabled=true
    hint.textContent='Loading QR code…'
    $('.reverse img',card).decode().then(()=>{
      hint.textContent='Flip to scan ↻'
      card.disabled=false
    }).catch(()=>{
      hint.textContent='QR unavailable · Save contact below'
      card.setAttribute('aria-label',hint.textContent)
    })
    const save=make('a','Save contact ↓','btn')
    save.href='assets/nickson.vcf'
    save.download='Nickson-D-Kumar.vcf'
    content.append(card,save)
    paperTilt(card,7)
  }
  $('#contact>div').append(button('Digital business card ↗',visitingCard,'quiet-link'))
  function recognition(article){
    openPanel('Recognition')
    const stamp=make('div','NDK · Recognition','stamp')
    content.append(stamp,...[...article.children].filter(el=>el.tagName!=='BUTTON').map(el=>el.cloneNode(true)),$('#awards a').cloneNode(true))
  }
  all('#awards article').forEach(article=>{
    const open=button('↗',()=>recognition(article),'award-open')
    open.setAttribute('aria-label','View '+$('h3',article).textContent)
    $('h3',article).after(open)
  })

  // The recognition dialog clones the award, so update both copies.
  if(location.protocol!=='file:'){
    for(const service of ['skillrack','leetcode']){
      let pending=false,last=0
      async function refreshSolved(){
        if(document.hidden||pending||Date.now()-last<45000)return
        pending=true
        last=Date.now()
        try{
          const response=await fetch('/api/'+service,{signal:AbortSignal.timeout(9000)})
          if(!response.ok)return
          const {username,counts,solved}=await response.json()
          const skillrack=service==='skillrack'
          const value=skillrack?solved:counts?.All
          if(!Number.isSafeInteger(value)||value<0)return
          for(const total of all(skillrack?'.sr-total':'.lc-total')){
            total.textContent=value.toLocaleString('en-US')
            const heading=total.closest('h3')
            heading.parentElement.querySelector('.award-open')?.setAttribute('aria-label','View '+heading.textContent)
          }
          if(skillrack||!username)return
          for(const line of all('.lc-stats')){
            const profile=make('a','Profile ↗')
            profile.href='https://leetcode.com/u/'+encodeURIComponent(username)+'/'
            profile.target='_blank'
            profile.rel='noopener noreferrer'
            line.replaceChildren('Easy '+counts.Easy+' · Medium '+counts.Medium+' · Hard '+counts.Hard+' · ',profile)
            line.hidden=false
          }
        }catch{/* Keep the last known total when offline. */}
        finally{pending=false}
      }
      refreshSolved()
      setInterval(refreshSolved,60000)
      document.addEventListener('visibilitychange',refreshSolved)
    }
  }

  const sky=$('.daylight',scene)
  sky.insertAdjacentHTML('afterend',`<g class="clouds" fill="#fff9eb"><path d="M279 34q-4-10 7-11q5-16 17-3q12-3 13 14Z"/>
    <path class="drops" stroke="#557e91" stroke-width="2" d="M285 37l-3 6m12-6-3 6m12-6-3 6m12-6-3 6"/></g>`)
  let weather='Window follows your local time.'
  function windowView(){
    openPanel('Outside the window')
    const status=make('p',weather)
    status.setAttribute('role','status')
    const source=make('a','Weather data by Open-Meteo ↗')
    source.href='https://open-meteo.com/'
    source.target='_blank'
    source.rel='noopener noreferrer'
    function fail(){
      weather=status.textContent='Weather unavailable. You can still use the time of day view.'
      load.disabled=false
    }
    const load=button('Use local weather',()=>{
      if(!navigator.geolocation)return fail()
      load.disabled=true
      status.textContent='Checking the sky…'
      navigator.geolocation.getCurrentPosition(async ({coords})=>{
        try{
          const query=new URLSearchParams({latitude:coords.latitude.toFixed(1),longitude:coords.longitude.toFixed(1),current:'weather_code,temperature_2m'})
          const response=await fetch('https://api.open-meteo.com/v1/forecast?'+query,{signal:AbortSignal.timeout(8000),referrerPolicy:'no-referrer'})
          if(!response.ok)throw Error()
          const {current}=await response.json()
          const code=current.weather_code
          if(!Number.isFinite(code))throw Error()
          const state=code<2?'clear':code<=48?'cloudy':code>=71&&code<=77||code===85||code===86?'snow':'rain'
          scene.dataset.weather=state
          mini.classList.toggle('wet',state==='rain')
          weather=status.textContent=Math.round(current.temperature_2m)+' °C · '+state+' · Look at the desk window.'
          load.disabled=false
        }catch{fail()}
      },fail,{timeout:10000,maximumAge:600000})
    },'btn')
    content.append(status,make('p','With permission, your approximate coordinates (rounded to one decimal place) go to Open-Meteo for this reading. No location is saved here.'),load,make('p'),source)
  }
  hotspot(button('',windowView,'hot window-view'),'Window · Local weather')

  function room(){
    openPanel('Mini Nick’s room')
    const map=make('div',undefined,'room-map')
    const desk=button('',windowView,'desk-view')
    desk.setAttribute('aria-label','Mini Nick at his desk · Local weather')
    $('svg',scene).id='desk-art'
    desk.innerHTML='<svg aria-hidden="true" viewBox="0 0 450 225"><use href="#desk-art"/></svg>'
    map.append(desk)
    const objects=[
      ['Monitor','Projects','projects','M3 4h34v22H3zM20 26v9m-9 0h18M16 11l-5 4 5 4m8-8 5 4-5 4'],
      ['Books','Education','about','M4 7h8v28H4zm8 4h8v24h-8zm10-3 7-2 8 26-7 2z'],
      ['Trophy','Awards','awards','M11 5h18v10q0 17-9 17t-9-17ZM10 9H4q0 14 8 14M30 9h6q0 14-8 14M20 32v4m-7 0h14'],
      ['Toolbox','Skills','skills','M3 13h34v21H3zm10 0V7h14v6M3 22h34M17 20h6v5h-6z'],
      ['Phone','Contact','contact','M5 6l8-2 5 10-5 4q3 7 10 10l5-5 9 5-2 8Q9 38 5 6Z'],
      ['Notebook','Résumé',null,'M8 4h25v32H8zm-4 7h8M4 20h8M4 29h8M17 12h10m-10 6h10']
    ]
    for(const [name,label,id,d] of objects){
      const item=button('',()=>{
        studio.close()
        if(id==='about')$('#college').scrollIntoView({behavior:motion.matches?'smooth':'instant'})
        else if(id)go(id)
        else $('.actions [download]').click()
      })
      item.title=name
      item.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}"/></svg>${label}`
      map.append(item)
    }
    content.append(map,button('Outside the window ↗',windowView,'quiet-link'))
    map.dispatchEvent(new CustomEvent('openroom',{bubbles:true}))
  }
  hotspot(button('',room,'hot clock-door'),'Clock · Mini Nick’s room')
  commands.push(['Mini Nick’s room',room],['Local weather',windowView],['Digital business card',visitingCard])
  $('#jump').append(button('Mini Nick’s room ↗',room,'tour-link'))

  // Project-specific stages follow the same order as the source case notes.
  const topics=[
    ['Roles','Verification','Excel imports'],
    ['Telemetry','Anomaly detection','Sensor health'],
    ['Map layers','Record matching','Audit trail'],
    ['Access','Circulation','Library cards'],
    ['Sign-in','Bookings','Fleet controls'],
    ['Ticket flow','UI kit','Transitions'],
    [],[],[],
    ['Roles','Dispatch','Payments']
  ]
  const walkthroughs={
    6:['The tour catalogue is the starting point for this responsive HTML and CSS interface.','The visitor picks a package before entering booking details.','Interactive forms take the visitor through the booking flow.'],
    7:['Visitors start with a location or cuisine in the search interface.','The results help narrow the choice to a street vendor.','The vendor view presents the food available in this front-end project.'],
    8:['The visitor chooses a conversation in a simulated chat interface.','JavaScript handles the message interaction in the browser.','Automated replies simulate a conversation without a live messaging service.']
  }
  drawer.addEventListener('projectready',({detail:card})=>{
    const i=[...cards].indexOf(card)
    const area=$('.copy',detail)
    const build=make('details',undefined,'build-map')
    const stages=make('div',undefined,'stage-list')
    const explanation=make('p')
    explanation.setAttribute('aria-live','polite')
    const notes=all('li',$('template',card).content).map(li=>li.textContent)
    const stack=all('.tags span',card).map(el=>el.textContent).join(' · ')
    const labels=notes.length?topics[i]:flows[i]
    const explanations=notes.length?notes:walkthroughs[i]
    const steps=labels.map((label,n)=>[label,explanations[n]])
    steps.push(['Tools',stack])
    steps.forEach(([label,text],n)=>{
      const select=button(label,()=>{
        for(const b of stages.children)b.setAttribute('aria-pressed',String(b===select))
        explanation.textContent=text
        if(motion.matches)explanation.animate([{opacity:.45},{opacity:1}],{duration:180})
      })
      stages.append(select)
      if(!n)select.click()
    })
    const speaker=make('div',undefined,'stage-copy')
    speaker.innerHTML=icon
    speaker.append(explanation)
    build.append(make('summary','How I built this'),stages,speaker)
    $('h3',area).after(build)
  })
}
