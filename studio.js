(() => {
  const $ = (selector, root = document) => root.querySelector(selector)
  const all = (selector, root = document) => [...root.querySelectorAll(selector)]
  const make = (tag, text, cls) => {
    const el = document.createElement(tag)
    if (text !== undefined) el.textContent = text
    if (cls) el.className = cls
    return el
  }
  function button(label, action, cls) {
    const b = make('button', label, cls)
    b.type = 'button'
    b.onclick = action
    return b
  }
  const store = {
    get(key) { try { return localStorage.getItem('ndk.' + key) } catch { return null } },
    set(key,value) { try { localStorage.setItem('ndk.' + key,value) } catch {} }
  }
  const studio = $('#studio')
  const content = $('#studio-content')
  const themes = {Paper:'#faf9f5', Dusk:'#ffdfc6', Midnight:'#192437', Blueprint:'#255580', Retro:'#efc478', Sketchbook:'#e8e1d5'}
  function theme(name) {
    const previous=document.documentElement.dataset.theme
    if (!Object.hasOwn(themes,name)) name = 'Paper'
    document.documentElement.dataset.theme = name
    $('#nick-shirt').setAttribute('href','#outfit-'+name)
    document.body.classList.toggle('dusk', name === 'Dusk')
    $('#sky span:last-child').textContent = name
    $('#sky span:first-child').textContent = ['Dusk','Midnight'].includes(name) ? '☾' : '☼'
    store.set('theme',name)
    if(previous && previous!==name) requestAnimationFrame(()=>act('paint',1450))
  }
  theme(store.get('theme'))
  function openPanel(title) {
    menu.open = false
    if (!$('#guide').hidden) $('.dismiss').click()
    const heading = make('h2', title)
    heading.id = 'studio-title'
    content.replaceChildren(heading)
    studio.dataset.panel = title
    if (!studio.open) studio.showModal()
    studio.scrollTop = 0
  }
  $('.exit').onclick = () => studio.close()
  studio.addEventListener('click', e => {
    if(e.target!==studio || !e.detail)return
    const r = studio.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) studio.close()
  })
  function chooseTheme() {
    openPanel('Choose a theme')
    const swatches = make('div',undefined,'swatches')
    for (const [name,color] of Object.entries(themes)) {
      const option = button(name, () => { theme(name); studio.close() })
      option.style.setProperty('--sample',color)
      option.insertAdjacentHTML('afterbegin','<svg class="look" viewBox="-12 0 124 124" aria-hidden="true"><use href="#outfit-'+name+'"/><use href="#nick-face"/></svg>')
      option.setAttribute('aria-pressed',name === document.documentElement.dataset.theme)
      swatches.append(option)
    }
    content.append(swatches,audioOptions)
  }
  function showProject(card) {
    studio.close()
    filters[0].click()
    $('.work-arrow',card).click()
  }
  function brief() {
    openPanel('Nickson D Kumar')
    const heading = text => content.append(make('h3',text))
    const links = make('div',undefined,'links')
    for (const sel of ['.actions [download]','#contact a[href^="mailto"]','#contact a[href*="linkedin"]','.profile-link']) {
      const link = $(sel).cloneNode(true)
      link.removeAttribute('class')
      links.append(link)
    }
    content.append(make('p',window.nickFacts.identity),links)
    content.append(make('p',window.nickFacts.availability))
    content.append(button('Compare a job description ↗',jobMatch,'quiet-link'))
    content.append(button('Read résumé book ↗',()=>document.dispatchEvent(new Event('readbook')),'quiet-link'))
    heading('Education')
    content.append(make('p',window.nickFacts.education))
    heading('Skills')
    content.append(make('p',all('.tools span').map(el=>el.textContent.trim()).join(' · ')))
    heading('Selected work')
    for (const i of [0,1,5]) {
      const card = cards[i]
      const item = button($('h3',card).textContent+' ↗',()=>showProject(card),'brief-item')
      item.append(make('span',$('.work-desc',card).textContent))
      content.append(item)
    }
    content.append(button('Ask Mini Nick about these projects',()=>{
      studio.close()
      document.dispatchEvent(new Event('coffeechat'))
    },'brief-item'))
    heading('Achievements')
    for (const item of all('#awards article')) content.append(make('p',$('.history-kind',item).textContent+' · '+$('h3',item).textContent))
    content.append(button('Print or save PDF',()=>window.print(),'btn'))
  }
  const go = id => { studio.close(); anchors.find(a=>a.hash==='#'+id)?.click() }
  const commands = [
    ['Recruiter mode',brief],['Ask Mini Nick',()=>$('.nick').click()],
    ['Headphone music',()=>{chooseTheme();chooseTrack.focus()}],
    ['Download résumé',()=>$('.actions [download]').click()],
    ['Open GitHub',()=>window.open($('.profile-link').href,'_blank','noopener')],
    ['Whoami',()=>go('about')],['Show projects',()=>go('projects')],
    ...anchors.map(a=>[a.textContent,()=>go(a.hash.slice(1))]),
    ...Object.keys(themes).map(name=>['Theme '+name,()=>theme(name)]),
    ...[...cards].map(c=>[$('h3',c).textContent,()=>showProject(c)]),
    ['Surprise',game]
  ]
  function palette() {
    openPanel('Commands')
    const query = make('input')
    query.placeholder = 'Type a command or project name…'
    query.setAttribute('aria-label','Search commands')
    const list = make('div',undefined,'command-list')
    content.append(query,list)
    let selected, options
    function select(i) {
      selected = i
      options.forEach((o,n)=>o.classList.toggle('chosen',i===n))
      options[i]?.scrollIntoView({block:'nearest'})
    }
    query.oninput = () => {
      const words = query.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace('dark','midnight').trim().split(/\s+/)
      options = commands.filter(([label]) => words.every(w=>label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(w)))
        .map(([label,fn])=>button(label,()=>{studio.close(); fn()}))
      list.replaceChildren(...options)
      if (!options.length) list.append(make('p','No match. Try “skills” or “theme”.'))
      select(0)
    }
    query.onkeydown = e => {
      if (e.key === 'Enter') {e.preventDefault(); options[selected]?.click()}
      if (options.length && ['ArrowDown','ArrowUp'].includes(e.key)) {
        e.preventDefault()
        select((selected+(e.key==='ArrowDown'?1:-1)+options.length)%options.length)
      }
    }
    query.oninput()
    query.focus()
  }
  const panels = {brief,palette,themes:chooseTheme}
  all('[data-panel]').forEach(b=>b.onclick=panels[b.dataset.panel])
  if (/mac/i.test(navigator.platform)) $('.shortcuts kbd').textContent = '⌘ K'
  document.addEventListener('keydown', e=>{
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k' && !drawer.open) {
      e.preventDefault()
      palette()
    }
  })
  function game() {
    openPanel('Pair the tools')
    content.append(make('p','Match the four pairs. Take your time.'))
    const board = make('div',undefined,'pairs')
    const score = make('p','0 / 4 pairs')
    score.setAttribute('role','status')
    content.append(board,score,button('Shuffle',game,'btn'))
    let first, locked = false, count = 0, turns = 0
    const deck = ['JS','CSS','C++','Java','JS','CSS','C++','Java']
    for(let i=7;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    deck.forEach((value,i)=>{
      const tile=button('?',()=>{
        if(locked || first===tile) return
        tile.textContent=value
        tile.setAttribute('aria-label',value)
        if(!first){first=tile;return}
        turns++
        if(first.textContent===value){
          first.disabled=tile.disabled=true
          count++
          first=null
          score.textContent=count===4?'All matched in '+turns+' turns!':count+' / 4 pairs'
        } else {
          locked=true
          setTimeout(()=>{
            for(const item of [first,tile]){
              item.textContent='?'
              item.setAttribute('aria-label','Card '+(all('button',board).indexOf(item)+1))
            }
            first=null
            locked=false
          },750)
        }
      })
      tile.setAttribute('aria-label','Card '+(i+1))
      board.append(tile)
    })
  }

  // The desk is a second way into the same menus and projects.
  const scene = $('.scene')
  const lamp = button('',()=>{
    lamp.setAttribute('aria-pressed',!scene.classList.toggle('unlit'))
  },'hot light')
  function hotspot(control,label) {
    control.title = label
    control.setAttribute('aria-label',label)
    scene.append(control)
  }
  lamp.setAttribute('aria-pressed','true')
  hotspot(lamp,'Desk lamp')
  hotspot(button('',brief,'hot books'),'Books · Recruiter mode')
  hotspot(button('',palette,'hot monitor'),'Monitor · Commands')
  hotspot(button('',()=>go('projects'),'hot computer'),'Laptop · Projects')
  hotspot(button('',chooseTheme,'hot plant'),'Plant · Themes')
  hotspot(button('',()=>$('.play-build').click(),'hot keys'),'Keyboard · Replay the build')
  hotspot(button('',()=>document.dispatchEvent(new Event('coffeechat')),'hot mug'),'Coffee · Chat with Mini Nick')
  let lastNight
  function clock() {
    const [hour,minute] = new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).split(':').map(Number)
    $('#hour').setAttribute('transform','rotate('+(hour*30+minute/2)+')')
    $('#minute').setAttribute('transform','rotate('+minute*6+')')
    const local=new Date().getHours()
    const night=local<6 || local>=19
    scene.dataset.sky=night?'night':local<10?'morning':local>=16?'sunset':'day'
    if (night===lastNight) return
    lastNight=night
    scene.classList.toggle('night',night)
    $('#mini').classList.toggle('night',night)
    scene.classList.toggle('unlit',!night)
    lamp.setAttribute('aria-pressed',String(night))
  }
  clock()
  setInterval(clock,15000)
  const history = $('#about .history')
  history.classList.add('journey')
  history.children[1].id='college'
  history.children[2].id='school'
  const milestones = [
    ['July 2025','Tutedude Web Development Hackathon','Finished in the top 20 teams after 48 hours of development.'],
    ['2024','Web applications and design','Tour Booking and Courier Management System · Cinema Ticket Booking prototype']
  ]
  for(const [date,name,description] of milestones.reverse()){
    const item=make('article')
    item.append(make('p',date,'history-kind'),make('h3',name),make('p',description))
    history.children[0].after(item)
  }
  // Keep each original education entry addressable in the guide.
  const timeline = new IntersectionObserver(items=>{
    if(items[0].isIntersecting){history.classList.add('drawn');timeline.disconnect()}
  })
  timeline.observe(history)
  const marker=make('span',undefined,'journey-marker')
  marker.setAttribute('aria-hidden','true')
  marker.innerHTML='<svg viewBox="0 0 100 92"><use href="#nick-face" y="5"/></svg>'
  // Leave the articles in place for deep links and the résumé assistant.
  history.prepend(marker)
  function trackJourney(){
    const rect=history.getBoundingClientRect()
    if(rect.bottom<0 || rect.top>innerHeight)return
    const pos=Math.min(rect.height-26,Math.max(0,innerHeight*.43-rect.top))
    marker.style.transform='translateY('+pos+'px)'
  }
  window.addEventListener('scroll',trackJourney,{passive:true})
  window.addEventListener('resize',trackJourney)
  trackJourney()
// One foreground activity at a time. Only settled sections trigger a performance.
  const mini = $('#mini'), nick = $('.nick'), greeting = $('.greeting')
  const actions = { projects:'demo', skills:'juggle', awards:'trophy', contact:'write' }
  const lengths = { demo:5400, juggle:3800, trophy:3300, write:3400 }
  const originalTitle = document.title
  const idleStates = ['coffee','music','sleep','wake']
  let activityTimer, coffeeTimer, musicTimer, sleepTimer, settleTimer, wakeTimer
  let asleep = false, previousSection, initial = true
  const active = () => !mini.matches('.travel,.gliding,.dragging,.floating,.perched,.inspecting') && $('#guide').hidden &&
    !document.querySelector('dialog[open]') && !asleep
  function finish() {
    clearTimeout(activityTimer)
    delete mini.dataset.action
  }
  function act(action,duration=3200) {
    if (!active() || !motion.matches) return
    clearTimeout(activityTimer)
    mini.dataset.action=action
    activityTimer=setTimeout(finish,duration)
  }
  function clearIdle(){
    clearTimeout(coffeeTimer)
    clearTimeout(musicTimer)
    clearTimeout(sleepTimer)
  }
  function idle(){
    clearIdle()
    if (!active() || !motion.matches) return
    if (idleStates.includes(mini.dataset.action)) finish()
    coffeeTimer=setTimeout(()=>act('coffee',4800),15000)
    musicTimer=setTimeout(()=>act('music',7000),30000)
    sleepTimer=setTimeout(()=>{
      if(!active() || !motion.matches)return
      finish()
      greeting.hidden=true
      mini.dataset.action='sleep'
    },60000)
  }
  function currentSection(){
    // The top reading line decides, not the next heading peeking into view.
    if (scrollY+innerHeight >= document.documentElement.scrollHeight-3) return 'contact'
    const line = Math.min(170, innerHeight*.32)
    return sections.findLast(section=>section.getBoundingClientRect().top<=line)?.id || 'home'
  }
  function enterSection(){
    if(!active()) return
    const id = currentSection()
    if(id===previousSection) return
    previousSection=id
    finish()
    if(initial && id==='home'){
      greeting.textContent=store.get('visited')?'Welcome back!':'Hi, I’m Mini Nick!'
      greeting.hidden=false
      act('walk',2200)
      setTimeout(()=>{
        if(active() && scrollY<90) greeting.textContent='Ask Mini Nick'
      },2400)
    } else if(actions[id]) {
      greeting.hidden=true
      act(actions[id],lengths[actions[id]])
    }
    initial=false
    store.set('visited','1')
  }
  function settle(){
    clearTimeout(settleTimer)
    settleTimer=setTimeout(enterSection,135)
  }
  function suspend(){
    clearTimeout(settleTimer)
    clearIdle()
    finish()
  }
  function sync(){
    if(!active()){
      if(!asleep) suspend()
      if(mini.classList.contains('travel')) previousSection=null
      return
    }
    idle()
    settle()
  }
  new MutationObserver(sync).observe(mini,{attributes:true,attributeFilter:['class']})
  new MutationObserver(sync).observe($('#guide'),{attributes:true,attributeFilter:['hidden']})
  all('dialog').forEach(dialog=>new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']}))
  for(const ev of ['pointerdown','keydown','pointermove','wheel','touchstart']){
    document.addEventListener(ev,idle,{passive:true})
  }
  addEventListener('scroll',()=>{idle();settle()},{passive:true})
  addEventListener('resize',settle)
  // Avoid two competing scrolls when a deep link is reloaded mid-swing.
  const linked=sections.find(section=>'#'+section.id===location.hash)
  if(linked) {
    window.history.scrollRestoration='manual'
    document.documentElement.style.scrollBehavior='auto'
  }
  addEventListener('pageshow',event=>{
    if(linked && !event.persisted) {
      // Mobile text can reflow when the local fonts finish loading.
      const cancel = new AbortController()
      const follow = () => {
        if(!cancel.signal.aborted && location.hash==='#'+linked.id)
          linked.scrollIntoView({behavior:'instant'})
      }
      for(const type of ['pointerdown','touchstart','wheel','keydown']){
        addEventListener(type,()=>cancel.abort(),{once:true,passive:true,signal:cancel.signal})
      }
      follow()
      document.fonts.ready.then(()=>requestAnimationFrame(()=>{
        follow()
        cancel.abort()
        window.history.scrollRestoration='auto'
        document.documentElement.style.removeProperty('scroll-behavior')
      }))
    }
    settle()
  })
  motion.addEventListener('change',()=>{suspend();sync()})
  function rest(){
    clearTimeout(wakeTimer)
    if(asleep) return
    asleep=true
    suspend()
    greeting.hidden=true
    document.title='Mini Nick is on a break…'
    mini.dataset.action='sleep'
  }
  function wake(){
    if(document.hidden || !asleep) return
    document.title=originalTitle
    clearTimeout(wakeTimer)
    wakeTimer=setTimeout(()=>{
      asleep=false
      finish()
      sync()
    },motion.matches?1150:0)
  }
  document.addEventListener('visibilitychange',()=>document.hidden?rest():wake())
  window.addEventListener('blur',rest)
  window.addEventListener('focus',wake)
  window.addEventListener('pagehide',rest)
  window.addEventListener('pageshow',wake)
  if(document.hidden)rest()
  else sync()

// Audio is opt-in, stays on this device and stops with the headphone pose.
  const music = new Audio()
  music.volume = .3
  const musicLabel = make('label','Headphone break · Optional local music')
  const chooseTrack = make('input')
  chooseTrack.type = 'file'
  chooseTrack.accept = 'audio/*'
  const trackStatus = make('small','Select a track for a 7-second preview after 30 seconds idle. Nothing is uploaded.')
  trackStatus.setAttribute('role','status')
  const removeTrack = button('Remove track',()=>{
    music.pause()
    if (music.src) URL.revokeObjectURL(music.src)
    music.removeAttribute('src')
    chooseTrack.value=''
    removeTrack.hidden=true
    trackStatus.textContent='Silent headphone animation.'
  },'next-case')
  removeTrack.hidden=true
  chooseTrack.onchange=()=>{
    const file=chooseTrack.files[0]
    if(!file) return
    if(music.src) URL.revokeObjectURL(music.src)
    music.src=URL.createObjectURL(file)
    music.preload='metadata'
    removeTrack.hidden=false
    trackStatus.textContent='Ready for the next headphone break.'
  }
  musicLabel.append(chooseTrack)
  const audioOptions=make('div')
  audioOptions.style.marginTop='1.5rem'
  audioOptions.append(musicLabel,trackStatus,removeTrack)
  new MutationObserver(()=>{
    if(mini.dataset.action==='music' && music.src && !asleep){
      music.currentTime=0
      music.play().catch(()=>{trackStatus.textContent='Audio unavailable. Choose a supported track or allow playback.'})
    }else music.pause()
  }).observe(mini,{attributes:true,attributeFilter:['data-action']})

  let taps=0, reset
  nick.addEventListener('click',()=>{
    clearTimeout(reset)
    reset=setTimeout(()=>taps=0,2600)
    if(++taps===5){
      taps=0
      if(!$('#guide').hidden) $('.dismiss').click()
      act('dance')
    }
  })
  $('.wordmark').addEventListener('click',()=>{
    if(motion.matches) $('.wordmark').animate([{rotate:'0deg'},{rotate:'-12deg'},{rotate:'6deg'},{rotate:'0deg'}],{duration:540})
    setTimeout(()=>{
      if(!active())return
      greeting.textContent='Try “surprise” in Commands'
      greeting.hidden=false
      setTimeout(()=>greeting.hidden=true,3500)
    },motion.matches?2050:0)
  })

  const contact=$('form[name=contact]')
  const notice=make('p','','delivery')
  notice.setAttribute('role','status')
  contact.append(notice)
  $('.letter > path:nth-child(2)',nick).setAttribute('pathLength',1)
  contact.addEventListener('input',()=>{
    notice.textContent=''
    const length=$('#Message').value.length
    $('.letter > path:nth-child(2)',nick).style.strokeDashoffset=1-Math.min(1,length/120)
    act('write',2200)
  })
  contact.addEventListener('submit',async e=>{
    e.preventDefault()
    if(location.protocol==='file:'){
      notice.textContent='Sending requires the live site. You can also use the email link.'
      return
    }
    const send=$('button',contact)
    if(send.disabled)return
    send.disabled=true
    notice.textContent='Sending…'
    try{
      const result=await fetch('/',{
        method:'POST',
        headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams(new FormData(contact)).toString(),
        signal:AbortSignal.timeout(15000)
      })
      if(!result.ok)throw Error()
      contact.reset()
      notice.textContent='Message sent. Thanks for getting in touch!'
      if(active() && motion.matches){
        act('fold',550)
        await new Promise(resolve=>setTimeout(resolve,470))
      }
      document.dispatchEvent(new CustomEvent('letterflight',{detail:send}))
    }catch{
      notice.textContent='Couldn’t confirm delivery. Your message is still here. Please retry or use the email link.'
    }finally{send.disabled=false}
  })

  // A reversible wireframe view uses the same content and dimensions as the finished layout.
  const flows = [
    ['Import records','Assign coordinators','Verify outreach'],
    ['Read telemetry','Detect anomalies','Send alerts'],
    ['Match parcels','Review evidence','Export records'],
    ['Find a book','Reserve or borrow','Renew or return'],
    ['Find a vehicle','Check availability','Confirm booking'],
    ['Choose movie','Select seats','Get ticket'],
    ['Browse tours','Select package','Book a tour'],
    ['Search by area','Choose a vendor','View food'],
    ['Choose a chat','Send a message','Receive a reply'],
    ['Book courier','Assign employee','Track delivery']
  ]
  // One preview at a time. Reuse the case study sequence and local artwork.
  let cancelPreview=()=>{}
  cards.forEach((card,i)=>{
    const art=$('.work-art',card)
    const caption=make('span','','preview-caption')
    caption.hidden=true
    art.append(caption)
    const toggle=button('Preview',()=>playing?stop():play(),'preview-toggle')
    toggle.setAttribute('aria-label','Preview '+$('h3',card).textContent)
    $('.links',card).append(toggle)
    let playing=false, timer
    function stop(){
      clearTimeout(timer)
      playing=false
      art.classList.remove('screening')
      caption.hidden=true
      toggle.textContent='Preview'
      toggle.setAttribute('aria-pressed','false')
    }
    function play(){
      cancelPreview()
      cancelPreview=stop
      playing=true
      art.classList.add('screening')
      toggle.textContent='Stop'
      toggle.setAttribute('aria-pressed','true')
      caption.hidden=false
      let n=0
      function frame(){
        if(n===3)return stop()
        caption.textContent=(n+1)+' / 3   ·   '+flows[i][n++]
        timer=setTimeout(frame,1850)
      }
      frame()
    }
    art.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse' && motion.matches && !playing)play()})
    art.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')stop()})
    art.addEventListener('click',stop)
  })
  $('.photo-mount').insertAdjacentHTML('beforeend',
    '<svg class="hello-note" viewBox="0 0 96 60" aria-hidden="true"><path pathLength="1" d="M6 39Q13 30 20 7Q13 6 8 42Q25 13 21 32Q20 45 32 25Q26 47 43 30M35 15l1-2M49 28l7-22M47 37l1-2M25 50Q64 60 89 29L73 34M89 29L86 44"/></svg>')
  const ink=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('inked');ink.unobserve(entry.target)}
  }))
  for(const el of all('#about h2 em,#contact h2 em')){
    el.insertAdjacentHTML('beforeend','<svg class="pencil" aria-hidden="true" viewBox="0 0 200 15" preserveAspectRatio="none"><path pathLength="1" d="M2 11Q78 -1 198 6Q92 5 47 13"/></svg>')
    ink.observe(el)
  }
  ink.observe($('.hello-note'))
  const demos = {6:'tour',7:'food',8:'chat'}
  function showCase(card) {
    const i=[...cards].indexOf(card)
    const name=$('h3',card).textContent
    const demo=demos[i]
    const viewer=make('section',undefined,'viewer')
    viewer.setAttribute('aria-label','Project preview')
    const controls=make('div',undefined,'viewer-tools')
    const frame=make('div',undefined,'device')
    frame.tabIndex=0
    const note=make('p','','view-note')
    const illustration=make('div',undefined,'illustration')
    const art=$('img',card).cloneNode()
    art.className=''
    const labels=['NEC Alumni','SkyGuard AI','BhuSetu','NEC Library','Roam','Cinema','Tour Booking','Street Food','ChatApp','Courier']
    const graphics=[
      '<path d="M18 83V61h27v22m14 0V42h27v41m14 0V57h27v26m14 0V29h27v54m14 0V16h27v67" fill="currentColor"/><path d="M12 87H220"/>',
      '<path d="M0 21H230M0 51H230M0 81H230" opacity=".16"/><path stroke-width="3" d="M0 69L21 47 37 59 60 40 78 65 99 55 116 65 145 12 161 66 184 43 200 57 230 36"/><circle cx="145" cy="12" r="6" fill="#e5ad59"/>',
      '<path fill="#d1e0c1" d="M11 13L83 4 106 47 25 62Zm19 56 80-16 35 36-96 7ZM90 4L201 8 210 24 113 47Z"/><path fill="#f2c37e" d="M119 53L211 32 225 86 152 89Z"/>',
      '<path fill="currentColor" d="M39 10h17v72H39zm21 12h19v60H60zm23-4h18v64H83zm20 3 18-7 22 61-19 7zM150 6h22v76h-22Z"/><path d="M19 86H211M30 94H200"/><path d="M35 32H104M35 70H104M151 19H171" stroke="#f4e8ce" stroke-width="4"/>',
      '<path fill="currentColor" d="M18 72V52l44-10 24-24h59l33 24 28 5 8 25Z"/><path fill="#f1ead5" d="M76 41l15-18h21v18zm42-18h24l24 18h-48Z"/><circle cx="58" cy="70" r="16" fill="#faf9f5" stroke-width="7"/><circle cx="176" cy="70" r="16" fill="#faf9f5" stroke-width="7"/>',
      '<path d="M35 17Q115-5 195 17" stroke-width="4"/>'+Array.from({length:24},(_,n)=>'<rect x="'+(29+n%8*22)+'" y="'+(31+Math.floor(n/8)*21)+'" rx="4" width="15" height="14" fill="'+([12,13].includes(n)?'#df9955':'currentColor')+'"/>').join(''),
      '<path fill="#91b69a" d="M5 88L66 13l42 44 28-32 87 63Z"/><path d="M46 38L66 13l23 24-23-6Z" fill="white"/>',
      '<path fill="currentColor" d="M49 16H181L204 46H26ZM49 48H181V88H49Z"/><path d="M72 55H158V77H72Z" fill="#ffedce"/>',
      '<path fill="currentColor" d="M26 15h128v32H55L26 59Z"/><path fill="#b9d3bf" d="M89 56h115v37l-22-9H89Z"/>',
      '<path d="M16 78C80-51 137 140 209 16" stroke-width="3" stroke-dasharray="5 4"/><circle cx="16" cy="78" r="8" fill="currentColor"/><circle cx="209" cy="16" r="8" fill="#ecb477"/>'
    ]
    const graphic=make('section',undefined,'case-graphic')
    graphic.innerHTML='<svg aria-hidden="true" viewBox="0 0 230 100" stroke="currentColor" fill="none">'+graphics[i]+'</svg>'
    const stage=make('strong',flows[i][0])
    const nav=make('section',undefined,'flow-steps')
    const copy=make('p')
    const highlights=all('li',$('template',card).content)
    function stepTo(n) {
      stage.textContent=flows[i][n]
      copy.textContent=highlights[n]?.textContent || $('.work-desc',card).textContent
      all('button',nav).forEach((el,index)=>el.setAttribute('aria-pressed',n===index))
    }
    for(const [n,label] of flows[i].entries()){
      const step=button('0'+(n+1),()=>stepTo(n))
      step.setAttribute('aria-label',label)
      nav.append(step)
    }
    stepTo(0)
    const top=make('header',labels[i])
    top.append(nav)
    illustration.append(top,stage,graphic,copy,art)
    const screen=make('img')
    screen.alt=name+' interface'
    viewer.append(controls,frame,note)
    let mobile=false, wire=false, screenshot=Boolean(demo)
    function refresh(){
      frame.classList.toggle('mobile',mobile)
      frame.classList.toggle('wire',wire)
      frame.replaceChildren(screenshot?screen:illustration)
      if(screenshot) screen.src='assets/demos/'+demo+(mobile?'390':'1280')+'.jpg'
      note.textContent=screenshot ? 'Project screenshot · '+(mobile?'Phone':'Desktop') :
        wire ? 'Wireframe · Project overview' : 'Design concept · Project overview'
      if(screenshot && demo==='food') note.textContent+=' · Missing decorative images hidden'
      frame.scrollTop=0
      desk.setAttribute('aria-pressed',!mobile)
      phone.setAttribute('aria-pressed',mobile)
      draft.setAttribute('aria-pressed',wire)
      design.setAttribute('aria-pressed',!wire&&!screenshot)
      live?.setAttribute('aria-pressed',screenshot)
    }
    const desk=button('Desktop',()=>{mobile=false;refresh()})
    const phone=button('Phone',()=>{mobile=true;refresh()})
    const draft=button('Wireframe',()=>{wire=true;screenshot=false;refresh()})
    const design=button('Design',()=>{wire=screenshot=false;refresh()})
    const live=demo ? button('Screenshot',()=>{wire=false;screenshot=true;refresh()}):null
    const expand=button('Expand ↗',()=>{
      const full=drawer.classList.toggle('expanded')
      expand.textContent=full?'Collapse ↙':'Expand ↗'
      expand.setAttribute('aria-pressed',full)
    })
    controls.append(desk,phone,draft,design)
    if(live)controls.append(live)
    controls.append(expand)
    const evolution=make('details',undefined,'evolution')
    const tabs=make('div',undefined,'stage-list')
    const source=make('div',undefined,'build-notes')
    const tags=all('.tags span',card).map(el=>el.textContent).join(' · ')
    const final=art.cloneNode()
    final.alt=name+' · Portfolio artwork'
    source.append(make('strong',name),make('p',tags),make('p',highlights[0]?.textContent||$('.work-desc',card).textContent))
    let phase=-1
    function choose(n){
      phase=n
      wire=n===0
      screenshot=n===3&&Boolean(demo)
      refresh()
      for(const [j,tab] of [...tabs.children].entries())tab.setAttribute('aria-pressed',String(j===n))
      if(n===2 || (n===3&&!demo)){
        frame.replaceChildren(n===2?source:final)
        note.textContent=n===2?'Development · Listed tools and implementation notes':'Final preview · Portfolio artwork'
        design.setAttribute('aria-pressed','false')
      }
    }
    for(const [n,label] of ['Wireframe','Design','Development','Final preview'].entries())
      tabs.append(button(label,()=>choose(n)))
    evolution.append(make('summary','Project evolution'),tabs)
    evolution.ontoggle=()=>{
      draft.hidden=design.hidden=evolution.open
      if(live)live.hidden=evolution.open
      if(evolution.open)choose(0)
      else {phase=-1;wire=false;screenshot=Boolean(demo);refresh()}
    }
    controls.addEventListener('click',e=>{
      if(phase>=0 && (e.target===desk||e.target===phone))choose(phase)
    })
    viewer.prepend(evolution)
    $('.preview',detail).replaceWith(viewer)
    refresh()
    let scrollFrame
    const stop=()=>cancelAnimationFrame(scrollFrame)
    frame.onpointerenter=e=>{
      if(e.pointerType!=='mouse'||!motion.matches || frame.scrollTop>0)return
      const start=performance.now()+650
      function scroll(now){
        if(!frame.isConnected || !drawer.open || !motion.matches)return
        const distance=frame.scrollHeight-frame.clientHeight
        const n=Math.max(0,(now-start)*.043)
        frame.scrollTop=Math.min(distance,n)
        if(n<distance)scrollFrame=requestAnimationFrame(scroll)
      }
      scrollFrame=requestAnimationFrame(scroll)
    }
    for(const event of ['pointerleave','wheel','keydown','pointerdown'])frame.addEventListener(event,stop)
    controls.addEventListener('click',stop)
    const stack=all('.tags span',card).map(tag=>tag.textContent)
    const layers=[
      ['Interface',/react|figma|html|thymeleaf|css|javascript|^js$|streamlit|tailwind/i],
      ['Logic',/express|spring|node|flask|python|java\b|scikit|socket|jwt/i],
      ['Data',/mysql|mongo|sqlite|pandas|mongoose|rasterio/i]
    ]
    for(const [title,entries] of [
      ['User flow',flows[i]],
      ['Technology layers',layers.map(([label,pattern])=>{
        const tags=stack.filter(t=>pattern.test(t))
        return tags.length ? label+' · '+tags.join(', ') : ''
      }).filter(Boolean)]
    ]){
      if (entries.length<2)continue
      const path=make('ol',undefined,'project-path')
      for(const entry of entries)path.append(make('li',entry))
      $('.copy',detail).append(make('h4',title),path)
    }
    const next=cards[(i+1)%cards.length]
    $('.copy',detail).append(button('Next · '+$('h3',next).textContent+' →',()=>{
      drawer.close()
      showProject(next)
    },'next-case'))
  }
  drawer.addEventListener('projectready',e=>{
    drawer.classList.remove('expanded')
    showCase(e.detail)
  })
  installEdition({$,all,make,button,commands,openPanel,studio,content,mini,nick,act,active,finish,scene,go,brief,showProject})
  installDetails({$,all,make,button,commands,openPanel,studio,content,mini,nick,act,active,finish,scene,hotspot,go,flows})
  installDepth({$,all,make,button,commands,openPanel,studio,content,mini,nick,scene,go})
  const {jobMatch}=installExtras({$,all,make,button,commands,openPanel,studio,content,mini,nick,act,showProject})
})()
