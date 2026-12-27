(() => {
  const $ = (selector,root=document) => root.querySelector(selector)

  // Build the preview from the same thumbnails as the gallery.
  const bench = $('.bench')
  const lines = ['<main>', '  <nav>NDK', '  </nav>', '  <h1>Nick', '  </h1>', '  <img />', '  <Work />', '</main>']
  const rows = lines.map(line => {
    const span = document.createElement('span')
    span.textContent = line
    $('.code').append(span)
    return span
  })
  const projects = [...cards]
  for (const card of projects.slice(0,3)) {
    const thumb = card.querySelector('img').cloneNode()
    thumb.removeAttribute('class')
    thumb.alt = ''
    $('.tiny-cards').append(thumb)
  }
  let animations = []
  let timer
  function build() {
    clearTimeout(timer)
    animations.forEach(a => a.cancel())
    animations = []
    bench.classList.remove('building')
    if (!motion.matches) return
    bench.classList.add('building')
    rows.forEach((row,i) => animations.push(row.animate(
      [{width:'0%'},{width:'100%'}],
      {duration:610,delay:i*660,easing:'steps(12)',fill:'backwards'})))
    const parts = ['.tiny-nav','.tiny-title','.result>img', ...document.querySelectorAll('.tiny-cards img'), '.tiny-bar b']
    parts.forEach((part,i) => animations.push((typeof part === 'string' ? $(part) : part).animate(
      [{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],
      {duration:430,delay:[930,2180,3470,4220,4440,4660,5180][i],fill:'backwards',easing:'ease-out'})))
    timer = setTimeout(() => bench.classList.remove('building'), 5650)
  }
  const watch = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { build(); watch.disconnect() }
  }, {threshold:.28})
  watch.observe(bench)
  $('.play-build').onclick = build
  function applyMotion() {
    $('.play-build').hidden = !motion.matches
    if (!motion.matches) build()
  }
  motion.addEventListener('change', applyMotion)
  applyMotion()

  const mini = $('#mini'), nick = $('.nick'), panel = $('#guide')
  const greeting = $('.greeting'), input = $('#ask input'), log = $('.thread')
  let moodTimer
  const smile=$('#mouth').getAttribute('d'), brows=$('#brows').getAttribute('d')
  function mood(name){
    clearTimeout(moodTimer)
    const puzzled=name==='unsure', thinking=name==='thinking'
    $('#brows').setAttribute('d',puzzled?'M27 39q6-6 13-1m20 4q7-3 13 2':brows)
    $('#brows').setAttribute('transform',name==='happy'?'translate(0 -4)':'')
    $('#mouth').setAttribute('d',thinking?'M44 64q5-3 12 0q-5 3-12 0':puzzled?'M42 65q8-7 16 0q-8-2-16 0':name==='happy'?'M37 61Q50 65 63 60Q52 84 37 61':smile)
    $('#teeth').style.opacity=thinking||puzzled?'0':'1'
    $('.eyelids').setAttribute('transform',thinking?'translate(1 -2)':'')
    if(name && !thinking) moodTimer=setTimeout(()=>mood(''),2400)
  }
  function chat(open) {
    panel.hidden = !open
    nick.setAttribute('aria-expanded',open)
    greeting.hidden = true
    if (open) {
      endTour()
      fitChat()
      if ($('#talk').hidden || matchMedia('(pointer:coarse)').matches) $('.dismiss').focus({preventScroll:true})
      else input.focus({preventScroll:true})
    }
  }
  nick.onclick = () => chat(panel.hidden)
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') ||
        e.target.closest('input,textarea,select,[contenteditable]')) return
    e.preventDefault()
    chat(true)
  })
  function dismiss() { chat(false); nick.focus({preventScroll:true}) }
  $('.dismiss').onclick = dismiss
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) dismiss()
  })
  document.addEventListener('click', e => {
    if (!e.target.closest('.hot.mug,.interview-entry,.selection-actions') && !e.composedPath().includes(mini) && !panel.hidden) chat(false)
  })
  addEventListener('scroll', () => { if (scrollY > 100) greeting.hidden = true }, {passive:true})

  // The line follows the raised hand. Only explicit navigation starts a swing.
  const swingDuration = 1950
  const rig = Object.fromEntries([...document.querySelectorAll('.vine [id]')].map(el => [el.id,el]))
  function pose(phase, scale, lift, joints=rig) {
    // Each segment rotates around its parent joint. The hand stays at (0,0).
    const speed = Math.sin(phase)
    const kick = Math.sin(phase - .82)
    const bend = Math.cos(phase * 2 - .6)
    const joint = (name,x,y,angle) => joints[name].setAttribute('transform',
      'translate('+x+' '+y+') rotate('+angle+')')
    joints.rider.setAttribute('transform','scale('+scale+') rotate('+(12*speed+6*kick)+')')
    joint('far-leg',-17,87, 8+28*kick)
    joint('far-knee',0,25,-38-24*bend)
    joint('near-leg',-36,87, 41+28*kick+10*speed)
    joint('near-knee',0,25,-39+20*bend+12*kick)
    joint('free-arm',-42,59, 58+32*speed-12*bend)
    joint('elbow',0,19, 32+23*kick)
    joints['swing-head'].setAttribute('transform','rotate('+(-8*speed-5*kick)+' -26 54)')
    joints.tail.setAttribute('d','M0 5q'+(10+9*speed)+' 14 '+(10+15*speed)+' '+(29+4*lift))
  }
  // A separate copy keeps the hand at the tow point without moving the navigation rig.
  document.addEventListener('letterflight',({detail:send})=>{
    if(!motion.matches || !panel.hidden || mini.matches('.travel,.gliding'))return
    const from=send.getBoundingClientRect(), home=nick.getBoundingClientRect()
    const w=innerWidth,h=innerHeight
    if(from.bottom<0 || from.top>h || h<270)return
    const s=Math.min(home.height/148,w/470,h/430,1)
    const x0=home.left+home.width/2+25*s, y0=home.bottom-148*s
    const right=w-88*s,left=140*s,top=115*s,bottom=h-220*s
    const mid=(left+right)/2
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.classList.add('flight')
    svg.setAttribute('aria-hidden','true')
    svg.innerHTML=`
      <path class="trail" fill="none" stroke="#779b88" stroke-width="2" stroke-dasharray="4 9" stroke-linecap="round"/>
      <g class="tow">
        <path stroke="#735334" stroke-width="4" fill="none"/>
        <path stroke="#f5d894" stroke-dasharray="4 4" stroke-width="2" fill="none"/>
      </g>
      <g class="paper" stroke="#325a49" stroke-width="2" stroke-linejoin="round">
        <path fill="#fffdf3" d="M-61-40L80-20 -29 9 -22-10Z"/>
        <path fill="#90b7a4" d="M-22-10L80-20 -29 9Z"/>
        <path fill="#e6efe3" d="M-46 1L80-20 -22-10Z"/>
        <circle cx="0" cy="0" r="3" fill="#edbf76"/>
      </g>
      <g class="passenger"/>`
    const paper=svg.querySelector('.paper'), passenger=svg.querySelector('.passenger')
    const ropes=svg.querySelectorAll('.tow path'), trail=svg.querySelector('.trail')
    const rider=rig.rider.cloneNode(true), joints={rider}
    for(const node of [rider,...rider.querySelectorAll('[id]')]){
      joints[node.id]=node
      node.removeAttribute('id')
    }
    joints.tail.remove()
    passenger.append(rider)
    document.body.append(svg)
    // Fly from the button to Nick, then bank around the viewport once.
    const startX=home.left+home.width*.4, startY=home.top+home.height*.55
    const route=trail.cloneNode()
    route.setAttribute('d',`M${x0} ${y0}
      C${right} ${bottom} ${left} ${bottom+60*s} ${left} ${(top+bottom)/2}
      Q${left} ${top} ${mid} ${top}
      Q${right} ${top} ${right} ${(top+bottom)/2}
      C${right} ${bottom} ${right-80*s} ${Math.max(115*s,y0-92*s)} ${x0} ${y0-62*s}`)
    const length=route.getTotalLength()
    const clamp=t=>Math.min(1,Math.max(0,t))
    const smooth=t=>t*t*(3-2*t)
    const start=performance.now(), lap=Math.min(4900,3000+w*.95)
    function finish(){
      svg.remove()
      mini.classList.remove('gliding')
    }
    function draw(now){
      const elapsed=now-start
      const t=clamp((elapsed-750)/lap), release=clamp((elapsed-750-lap)/650)
      if(release===1 || !motion.matches || !panel.hidden || mini.classList.contains('travel') ||
         document.hidden || w!==innerWidth || h!==innerHeight || document.querySelector('dialog[open]'))return finish()
      const pickup=smooth(clamp(elapsed/750))
      const distance=length*(t-Math.sin(2*Math.PI*t)*.12)
      const point=route.getPointAtLength(distance)
      const before=route.getPointAtLength(Math.max(0,distance-22))
      const drift=(point.x-before.x)/22
      const turn=smooth(clamp((t-.41)*8))
      const direction=1-2*smooth(clamp((pickup-.64)/.36))+2*turn
      const drop=clamp(release*1.65)
      const rebound=Math.sin(Math.PI*clamp((release-.61)/.39))
      const handY=point.y+s*(62*drop*drop-7*rebound)
      const px=startX+(point.x-startX)*pickup+release*release*220*s
      const py=startY+(point.y-52*s-startY)*pickup-100*s*Math.sin(Math.PI*pickup)-release*220*s
      const bank=Math.atan2(point.y-before.y,Math.abs(point.x-before.x)+12)*32
      const wing=Math.sign(direction || 1)*Math.max(.22,Math.abs(direction))
      paper.setAttribute('transform',`translate(${px} ${py}) rotate(${bank-28*release}) scale(${wing*s*pickup} ${s*pickup})`)
      passenger.style.opacity=pickup<1?'0':String(clamp((1-release)*6))
      if(pickup===1){
        mini.classList.add('gliding')
        pose(t*5*Math.PI+release*1.6,s,1,joints)
        passenger.setAttribute('transform',`translate(${point.x} ${handY}) rotate(${drift*16*(1-drop)})`)
        const retract=clamp(release*2)
        const endY=py+52*s*(1-retract)
        for(const line of ropes)line.setAttribute('d',`M${px} ${py} Q${px-7*s*drift*(1-retract)} ${(py+endY)/2} ${px} ${endY}`)
      }
      const tail=[]
      for(let i=0;i<=12;i++){
        const p=route.getPointAtLength(Math.max(0,distance-i*11*s))
        tail.push(p.x+','+(p.y-52*s))
      }
      trail.setAttribute('d','M'+tail.join(' L'))
      trail.style.opacity=String(.6*(1-release))
      requestAnimationFrame(draw)
    }
    requestAnimationFrame(draw)
  })
  let frame, bubbleTimer
  function stopSwing() {
    cancelAnimationFrame(frame)
    mini.classList.remove('travel')
  }
  function swing(label, target, project = false) {
    stopSwing()
    clearTimeout(bubbleTimer)
    const rect = target.getBoundingClientRect()
    const startY = scrollY
    const offset = project ? Math.max(86,(innerHeight-rect.height)/2) : 86
    const endY = Math.max(0, Math.min(document.documentElement.scrollHeight-innerHeight, startY+rect.top-offset))
    if (!motion.matches) {
      scrollTo({top:endY,behavior:'instant'})
      return
    }
    const start = performance.now()
    const box = nick.getBoundingClientRect()
    const size = Math.min(1.14,innerWidth/525,innerHeight/430)
    const x = Math.min(box.left + box.width*.89,innerWidth-90*size)
    const y = innerHeight-160*size
    const heading = target.querySelector('h1,h2,h3') || target
    const destination = heading.getBoundingClientRect()
    const landingY = Math.min(y-40,Math.max(70,startY+destination.top-endY-24))
    const aim=Math.max(150*size,Math.min(innerWidth-45,destination.left+Math.min(destination.width*.74,260)))
    const span=x<innerWidth*.45 ? x-Math.max(aim,innerWidth*.72) : x-aim
    const pivot = x - span/2
    const length = Math.max(Math.hypot(span/2,y),Math.abs(span)*.82)
    const angle = Math.asin(span/(2*length))
    const rise = length*(1-Math.cos(angle))
    let arrived = false
    mini.classList.add('travel')
    function tick(now) {
      const t = Math.max(0,Math.min(1,(now-start)/swingDuration))
      if (t >= 1 || !motion.matches) {
        if (!arrived) scrollTo({top:endY,behavior:'instant'})
        stopSwing()
        greeting.textContent = label
        greeting.hidden = false
        bubbleTimer = setTimeout(() => greeting.hidden = true,2400)
        return
      }
      const progress = Math.min(1,t/.51)
      const scrollEase = progress*progress*(3-2*progress)
      if (!arrived) {
        scrollTo({top:startY+(endY-startY)*scrollEase,behavior:'instant'})
        arrived = progress === 1
      }
      const phase = Math.PI*2*t
      const a = angle*Math.cos(phase)
      const lift = Math.sin(Math.PI*t)
      const dock = (1-Math.min(1,lift*3.5))**2
      const handX = pivot + length*Math.sin(a) + dock*(box.left+box.width*.5-x)
      const handY = y + length*(Math.cos(a)-Math.cos(angle))
        - lift*(y-landingY) - Math.max(0,rise-(y-landingY)*.55)*Math.sin(phase)**2
        + dock*(box.top-y)
      const scale = size*(.42+.58*Math.min(1,lift*3.5))
      rig.pendulum.setAttribute('transform','translate('+handX+' '+handY+') rotate('+(-a*180/Math.PI)+')')
      pose(phase,scale,lift)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  function visit(id, entry) {
    endTour()
    chat(false)
    const target = entry || document.getElementById(id)
    const label = anchors.find(a => a.hash === '#'+id)?.textContent || 'Work'
    if (location.hash !== '#'+id) history.pushState(null,'','#'+id)
    target.tabIndex = -1
    target.focus({preventScroll:true})
    swing(entry ? entry.querySelector('h3').textContent : 'Here’s '+label+'!',target)
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]')
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    if (document.getElementById(link.hash.slice(1))) {
      e.preventDefault()
      visit(link.hash.slice(1))
    }
  })

  // Keep the transcript mounted when the visitor previews work or chooses a destination.
  const talk = $('#talk')
  const restart = $('#restart')
  function fitChat() {
    if (panel.hidden) return
    const screen = window.visualViewport
    panel.classList.toggle('compact',(screen?.height || innerHeight)<650)
    panel.style.setProperty('--available', (screen?.height || innerHeight)+'px')
    panel.style.setProperty('--inset', Math.max(0, innerHeight-(screen?.offsetTop||0)-(screen?.height||innerHeight))+'px')
  }
  window.visualViewport?.addEventListener('resize',fitChat)
  window.visualViewport?.addEventListener('scroll',fitChat)
  window.addEventListener('resize',fitChat)
  function view(id){
    for(const tab of panel.querySelectorAll('[data-view]')) {
      const selected = tab.dataset.view===id
      tab.setAttribute('aria-pressed',selected)
      $('#'+tab.dataset.view).hidden=!selected
    }
    input.placeholder=id==='showcase'?'Ask about a project…':'Ask about Nickson…'
  }
  panel.querySelectorAll('[data-view]').forEach(tab=>tab.onclick=()=>view(tab.dataset.view))
  function tool(text,action,cls=''){
    const el=document.createElement('button')
    el.type='button'
    el.className=cls
    el.textContent=text
    el.onclick=action
    return el
  }
  function revealLatest(){
    if(!talk.hidden) talk.scrollTop=talk.scrollHeight
  }
  function message(text,user=false) {
    $('#hello').hidden=true
    restart.disabled=false
    view('talk')
    const p = document.createElement('p')
    if (user) p.className = 'user'
    p.textContent = text
    log.append(p)
    revealLatest()
    return p
  }
// Only destinations already published on the page can be opened.
  const aliases = [
    ['github.com', /\b(?:git\s*hub|gh|git)\b/],
    ['linkedin.com', /\b(?:linked\s*in|linkdin|linkd in|linkin)\b/],
    ['instagram.com', /\b(?:insta(?:gram)?|ig)\b/],
    ['x.com', /\b(?:twitter|x)\b/],
    ['threads.com', /\bthreads?\b/],
    ['facebook.com', /\b(?:face\s*book|fb)\b/]
  ]
  const profiles = [...document.querySelectorAll('#contact a[href^="https:"]')].map(link => ({
    link, pattern: aliases.find(([host]) => link.hostname.replace(/^www\./,'') === host)?.[1]
  }))
  function showLinks(items, open = false) {
    const reply = message(open ? 'Here’s the link if the new tab didn’t open.' : 'Choose a destination.')
    const list = document.createElement('span')
    list.className = 'destinations'
    for (const item of items) {
      const link = item.cloneNode(true)
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      list.append(link)
    }
    reply.append(list)
    if (open) list.firstElementChild.click()
  }
  const routes = [
    ['awards',/hackathon|tutedude|top 20/, '#awards article:first-child'],
    ['awards',/code\s*vita|\btcs\b/, '#awards article:nth-child(2)'],
    ['awards',/skill\s*rack|leet\s*code|problems? solved/, '#awards article:last-child'],
    ['awards',/award|achievement|certif|recognition|accomplishment|saadhanai/],
    ['about',/secondary|school|hss|sernthamangalam|thirumalapuram|10th|12th/, '#school'],
    ['about',/college|education|stud(y|ies|ied|ying)|degree|padip|padich|padik|university|kovilpatti|\bcse\b|academic/, '#college'],
    ['about',/experience|career|internship|worked|job history/, '#about article:first-of-type'],
    ['contact',/contact|hire|e\s*mail|mail|phone|reach|connect|pesanum|number|call|message|collab|location|where.*(from|based|live)|ooru|address|available/],
    ['skills',/skills?|\bstack\b|technolog|tools|languages|expertise|theriyum/],
    ['projects',/projects?|\bwork\b|build|created|panniruk|showcase|apps?|websites?/],
    ['about',/about|who|yaar|yaru|bio|pathi|paththi|patri|details|personal|background|tell me|introduce|nickson|profile/],
    ['home',/home|\btop\b|start|intro|portfolio|photo|picture/]
  ]
  function openProject(card) {
    filters[0].click()
    chat(false)
    swing('Found it!', card, true)
    clearTimeout(openTimer)
    openTimer = setTimeout(() => card.querySelector('.work-arrow').click(), motion.matches ? swingDuration+40 : 0)
  }
const facts = window.nickFacts
  let interview=false
  const questions = []
  const offline = location.protocol === 'file:'
  const mode = $('#mode')
  const initialMode = offline ? 'Local résumé search' : 'Résumé & portfolio'
  mode.textContent = initialMode
  $('#privacy').textContent = offline ? 'Offline preview · AI requires the server.' :
    'Google may use your last four questions to improve Gemini. Avoid private details.'
  let request
  function busy(on){
    $('#ask button').disabled=on
    panel.classList.toggle('thinking',on)
    panel.querySelectorAll('.ask-project,.follow button,.suggest button').forEach(b=>b.disabled=on)
  }
  restart.onclick=()=>{
    mood('')
    request?.abort()
    request=null
    interview=false
    questions.length=0
    log.replaceChildren()
    input.value=''
    mode.textContent=initialMode
    $('#hello').hidden=false
    view('talk')
    busy(false)
    restart.disabled=true
    input.focus({preventScroll:true})
  }
  function followUp(q,retry){
    const follow=document.createElement('div')
    follow.className='follow'
    const next=/skill|design|tech/.test(q)?'Show me Python projects':/project|built|skyguard|roam|library/.test(q)?'What are his skills?':'Tell me about SkyGuard'
    if(retry) follow.append(tool('Retry AI',retry))
    follow.append(tool(next,()=>answer(next)),tool('Browse projects',()=>view('showcase')))
    log.append(follow)
  }

  // Only a visitor's command can move the page. Model output is always plain text.
  function navigationCommand(q) {
    if (/\b(no|not|never|without|dont|don t|avoid|stop|venam|vendam|vendaam|pogaatha|pogatha|pannatha|pannadha|pannama|pogaama|pogama|only answer)\b/.test(q)) return false
    if (/^(what|where|who|why|when|how|does|did|is|which|tell|explain|describe|list|do you know)\b/.test(q)) return false
    return /^(?:(?:hey |bro |nick |mini nick |please |pls |can you |could you |will you |would you )*)(?:go to|take me to|navigate to|jump to|scroll to|bring me to|visit|open|launch|download|switch to|show me the \w+ section)\b/.test(q) ||
      /\b(?:ku|kku|ukku|la|section|page|profile|projects|skills|github|linkedin|contact|about) (?:po|ponga|poganum|koottitu po|kootitu po|poda)(?: bro| please)?$/.test(q) ||
      /\b(?:open|navigate|scroll|download|visit)(?: pannu| pannunga| pannidu| panunga)?(?: bro| please)?$/.test(q) ||
      /\b(?:section|page) (?:kaatu|kattu|show)$/.test(q)
  }

  const projectNames = Object.keys(facts).slice(-projects.length)
  function localAnswer(q,named,matches) {
    const clean = text => text.replace(/https?:\/\/\S+/g,'').trim()
    if (/cgpa|gpa|grade|padik|padich|padip|college|school|education|stud(y|ied|ies|ying)|degree|graduat|university|kalvi|படிக்|கல்லூரி/.test(q)) return facts.education
    if (/spoken|speak|tamil|english|pesuv|mozhi/.test(q)) return facts.languages
    if (/award|achievement|hackathon|codevita|skillrack|leetcode|recognition/.test(q)) return facts.awards
    if (/contact|mail|phone|number|hire|available|reach/.test(q)) return facts.availability
    if (/github|linkedin|profiles?|instagram|twitter|facebook|threads|social/.test(q) && !named.length) return 'Nickson lists these public profiles on his portfolio.'
    if (/resume|\bcv\b/.test(q)) return facts.identity+' '+facts.education
    if (named.length===1) return clean(facts[projectNames[projects.indexOf(named[0])]])
    if (/ongoing|current projects/.test(q)) return facts.projectNotes
    if (/design tools|design skills|photoshop|illustrator/.test(q)) return facts.design
    if (/skills?|tech stack|programming languages|backend|front end|back end|technolog|tools/.test(q)) return facts.development+' '+facts.design
    if (matches.length) return matches.map(card=>card.querySelector('h3').textContent+' — '+card.querySelector('.work-desc').textContent).join('\n')
    if (/projects?|built|work samples/.test(q)) return 'The portfolio features these '+projectNames.length+' projects:\n'+projectNames.join('\n')
    if (/experience|internship|employment/.test(q)) return 'Nickson lists project experience since 2024, including library automation and alumni outreach. The résumé does not list an employer or internship.'
    if (/about|who|yaar|yaru|pathi|paththi|bio|introduce|location|based|where.*from|ooru|role|யார்/.test(q)) return facts.identity
    const terms = [...new Set(q.split(' ').filter(w=>w.length>3 && !/^(nickson|kumar|what|does|where|have|with|from|about|this|that|tell|more|which|when|your)$/.test(w)))]
    const best = Object.values(facts).flatMap(v=>clean(v).split(/(?<=\.) +/))
      .map(sentence=>({sentence,score:terms.filter(w=>sentence.toLowerCase().includes(w)).length}))
      .sort((a,b)=>b.score-a.score)[0]
    return best?.score ? best.sentence : 'I couldn’t find that in the local résumé or portfolio. Try asking about education, skills or a project by name.'
  }

  async function respond(text,q,named,matches,requested) {
    const pending = message('Looking through Nickson’s work')
    pending.classList.add('pending')
    const current = new AbortController()
    request=current
    busy(true)
    mood('thinking')
    if(questions.at(-1)!==text.trim()) questions.push(text.trim())
    let reason=''
    if (questions.length>4) questions.shift()
    try {
      if (offline) throw Error('Offline preview')
      const response = await fetch('/api/mini-nick',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({questions,interview}),signal:AbortSignal.any([current.signal,AbortSignal.timeout(17000)])
      })
      if (response.status===429) {
        const detail=await response.json().catch(()=>null)
        reason=detail?.reason==='quota'?'quota':'busy'
      }
      if (!response.ok) throw Error('Unavailable')
      const data = await response.json()
      if (request!==current) return
      if (typeof data.answer !== 'string' || !data.answer.trim()) throw Error('Empty answer')
      pending.textContent = data.answer
      mode.textContent = interview?'Gemini · Interview mode':'Gemini · Résumé & portfolio'
    } catch {
      if(request!==current) return
      mode.textContent = offline ? initialMode : reason==='busy' ? 'AI busy · Local search' :
        reason==='quota' ? 'AI quota reached · Local search' : 'Local résumé search'
      pending.textContent = localAnswer(q,named,matches)
    } finally {
      if(request===current) {
        pending.classList.remove('pending')
        request=null
        busy(false)
        mood(/couldn.t find|isn.t listed|not listed/i.test(pending.textContent)?'unsure':'happy')
      }
    }
    const previousView=$('[data-view][aria-pressed=true]',panel).dataset.view
    if (requested.length && !named.length) showLinks(requested)
    else if (/profiles|social links/.test(q)) showLinks(profiles.map(p=>p.link))
    else if (/resume|\bcv\b/.test(q)) showLinks([$('#about a')])
    followUp(q,!offline && reason==='busy' ? ()=>{
      $('.follow',log)?.remove()
      respond(text,q,named,matches,requested)
    } : null)
    if(named.length===1){
      const project=$('h3',named[0]).textContent
      const follow=$('.follow',log)
      follow.prepend(tool('Tech stack',()=>answer('Which technologies power '+project+'?')),
        tool('Open project',()=>openProject(named[0])))
    }
    revealLatest()
    if (!talk.hidden && pending.getBoundingClientRect().top < talk.getBoundingClientRect().top) {
      talk.scrollTop += pending.getBoundingClientRect().top - talk.getBoundingClientRect().top - 10
    }
    view(previousView)
  }

  function answer(text) {
    if ($("#ask button").disabled) return
    const q = text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9+#\u0B80-\u0BFF]+/g,' ').replace(/(github|linkedin|instagram|insta|facebook|threads|twitter|skills|projects)(ku|kku|la|ah|oda|ukku)\b/g,'$1 $2').trim()
    if (!text.trim()) return
    $('.follow',log)?.remove()
    message(text,true)
    input.value = ''
    if (/^(?:hi+|hey+|hello+|hai+|vanakkam|வணக்கம்|good morning|good evening|good afternoon|how are you)(?: (?:there|bro|mini nick|nick|how are you))*$/.test(q)) {
      message(q.startsWith('வணக்கம்') ? 'வணக்கம்! நான் மினி நிக். நிக்சனின் திறமைகள் அல்லது திட்டங்கள் பற்றி கேளுங்கள்.' :
        'Hey! I’m Mini Nick. Want a quick intro to Nickson, a look at his skills, or a tour of his projects?')
      mood('happy')
      const choices=document.createElement('div')
      choices.className='follow'
      for(const [label,prompt] of [['Quick intro','Who is Nickson?'],['Skills','What are his skills?']]){
        choices.append(tool(label,()=>answer(prompt)))
      }
      choices.append(tool('Browse projects',()=>view('showcase')))
      log.append(choices)
      revealLatest()
      return
    }
    const requested = profiles.filter(p => p.pattern?.test(q)).map(p=>p.link)
    const wordsInQuery = new Set(q.split(" "))
    const named = projects.filter(card => {
      const title = card.querySelector('h3').textContent.toLowerCase()
      const key = title.split(' ')[0]
      return key === 'nec' ? q.includes(title.split(' ')[1]) :
        wordsInQuery.has(key) || (key === 'chatapp' && /whatsapp|chat app/.test(q)) ||
        (key === 'street' && /food finder/.test(q)) || (key === 'courier' && q.includes('shipbridge'))
    })
    const words = q.split(' ')
    const matches = named.length ? named : projects.filter(card => {
      const tags = [...card.querySelectorAll('.tags span')].flatMap(s=>s.textContent.toLowerCase().split(' '))
      return words.some(w => (w.length>2 || ['js','ai','ui','ux'].includes(w)) &&
        !['app','web','system','management','design','application','data','prototype','booking'].includes(w) &&
        (tags.includes(w) || tags.includes(w+'.js') ||
          (['ui','ux'].includes(w) && tags.includes('figma')) ||
          (w==='ai' && card.querySelector('h3').textContent.includes(' AI'))))
    })
    if (!navigationCommand(q)) {
      respond(text,q || text,named,matches,requested)
      return
    }
    const route = routes.find(([,pattern])=>pattern.test(q))
    const repo = named.length===1 && /git\s*hub|repo|source code/.test(q)
    if (repo) {
      const source = named[0].querySelector('a[href^="https://github.com/"]')
      if (source) showLinks([source],true)
      else message('No repository link is listed for that project. Try “cinema” for the project details.')
    } else if (requested.length) {
      showLinks(requested,requested.length===1 && !/\b(dont|not|avoid|venam|vendam)\b|don t/.test(q))
    } else if (/leet\s*code|skill\s*rack/.test(q) && /profile|link/.test(q)) {
      message('There’s no profile URL for that platform here. Ask for “awards” to see the problem-solving record.')
    } else if (/social|profiles|accounts|all links/.test(q)) {
      showLinks(profiles.map(p=>p.link))
    } else if (/resume|\bcv\b/.test(q)) {
      showLinks([$('#about a')],true)
    } else if (matches.length && (!route || ['projects','about'].includes(route[0]) && !route[2])) {
      if (named.length===1) openProject(named[0])
      else {
        const reply = message('Choose a project and I’ll take you there.')
        for (const card of matches) {
          const option = document.createElement('button')
          option.textContent = card.querySelector('h3').textContent+' ↗'
          option.onclick = () => openProject(card)
          reply.append(option)
        }
      }
    } else if (route) {
      const [id,,selector] = route
      if (id === 'projects') filters[0].click()
      const entry = /10th|thirumalapuram/.test(q) ? $('#about article:last-child') : selector && $(selector)
      message('Taking you to '+(entry?.querySelector('h3').textContent || id)+'.')
      visit(id,entry)
    } else {
      message('Try “profiles”, “Nickson pathi sollu”, “college”, “résumé”, “awards” or a project like “SkyGuard”.')
    }
    revealLatest()
  }

  let openTimer
  function interrupt() {
    clearTimeout(openTimer)
    stopSwing()
  }
  addEventListener('wheel',interrupt,{passive:true})
  addEventListener('touchstart',interrupt,{passive:true})
  document.addEventListener('pointerdown', () => clearTimeout(openTimer))
  document.addEventListener('keydown', () => clearTimeout(openTimer))
  $('#ask').onsubmit = event => {
    event.preventDefault()
    if(!input.value.trim()) return
    answer(input.value)
    if(!panel.hidden && !talk.hidden) input.focus({preventScroll:true})
  }
  document.querySelectorAll('.suggest button').forEach(b=>b.onclick=()=>answer(b.textContent))

  // Guided stops are advanced explicitly, never by generated text.
  const tour=document.createElement('aside')
  tour.id='nick-tour'
  tour.hidden=true
  tour.setAttribute('aria-label','Mini Nick portfolio tour')
  const step=document.createElement('strong'), narration=document.createElement('p')
  narration.setAttribute('aria-live','polite')
  const stops=[
    ['home',facts.identity],['projects',projects.slice(0,2).map(c=>$('.work-desc',c).textContent).join(' ')],
    ['about',facts.education],['skills',facts.development],['awards',facts.awards],['contact',facts.availability]
  ]
  let tourRequest, position=0
  function endTour(){
    if(!tour.hidden) stopSwing()
    tourRequest?.abort()
    tour.hidden=true
  }
  const back=tool('Back',()=>stopAt(position-1))
  const forward=tool('Next',()=>position===stops.length-1?endTour():stopAt(position+1))
  tour.append(step,narration,back,forward,tool('End tour',endTour))
  document.body.append(tour)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tour.hidden) endTour()})
  async function stopAt(i){
    endTour()
    position=i
    const [id,summary]=stops[i]
    const label=anchors.find(a=>a.hash==='#'+id).textContent
    if(id==='projects') filters[0].click()
    visit(id)
    tour.hidden=false
    step.textContent='Mini Nick  ·  '+(i+1)+' / '+stops.length+'  ·  '+label
    narration.textContent=summary
    back.disabled=!i
    forward.textContent=i===stops.length-1?'Finish':'Next →'
    forward.focus({preventScroll:true})
    if(offline)return
    const controller=tourRequest=new AbortController()
    const topic=id==='projects'
      ? 'Describe NEC Alumni Automation and SkyGuard AI by name, focusing on their purposes without quoting any project totals.'
      : 'Guide me through Nickson’s '+id+' section.'
    try{
      const response=await fetch('/api/mini-nick',{method:'POST',headers:{'Content-Type':'application/json'},
        signal:AbortSignal.any([controller.signal,AbortSignal.timeout(12000)]),
        body:JSON.stringify({questions:[topic+' Use one friendly sentence under 30 words.']})})
      if(!response.ok)return
      const data=await response.json()
      if(!controller.signal.aborted && typeof data.answer==='string' && data.answer.trim()) narration.textContent=data.answer
    }catch{ /* Keep the local tour text. */ }
  }
  function launch(prompt){
    view('talk')
    chat(true)
    if(prompt){
      if(request){request.abort();request=null;busy(false);$('.pending',log)?.remove()}
      answer(prompt)
    }
  }
  document.addEventListener('coffeechat',()=>launch())
  document.addEventListener('selectionquestion',e=>launch(e.detail))
  document.addEventListener('interview',()=>{
    launch()
    restart.onclick()
    interview=true
    mode.textContent='Interview mode'
    message('I’ll answer from Nickson’s résumé and project notes. Ask about a decision, a technical challenge or his experience. Start a new chat to exit.')
    const prompts=document.createElement('div')
    prompts.className='follow'
    for(const [label,q] of [['SkyGuard','How does SkyGuard detect anomalies?'],['Teamwork','What team experience is listed?'],['Database design','How does Roam prevent overlapping bookings?']])
      prompts.append(tool(label,()=>answer(q)))
    log.append(prompts)
    revealLatest()
  })
  const start=()=>stopAt(0)
  $('#hello').append(tool('Start guided tour →',start,'tour-link'),tool('Recruiter mode',()=>document.querySelector('[data-panel="brief"]').click(),'tour-link'))
  const jump = $('#jump')
  const hint = document.createElement('p')
  hint.className='chat-note'
  hint.textContent='Pick a section and I’ll take you there.'
  jump.append(hint,tool('Start guided tour →',start,'tour-link'),tool('Interview mode',()=>document.dispatchEvent(new Event('interview')),'tour-link'))
  anchors.forEach((link,i)=>{
    const destination=tool(link.textContent,()=>{view('talk');visit(link.hash.slice(1))},'jump-item')
    destination.dataset.index=String(i+1).padStart(2,'0')
    jump.append(destination)
  })
  const socials=tool('Social profiles',()=>{view('talk');showLinks(profiles.map(p=>p.link));revealLatest()},'jump-item')
  socials.dataset.index='07'
  jump.append(socials)
  let projectIndex=0
  const gallery=$('#showcase')
  const picture=document.createElement('img')
  picture.alt=''
  const counter=document.createElement('span')
  const heading=document.createElement('h3')
  const description=document.createElement('p')
  const previous=tool('←',()=>selectProject(projectIndex-1))
  const next=tool('→',()=>selectProject(projectIndex+1))
  previous.setAttribute('aria-label','Previous project')
  next.setAttribute('aria-label','Next project')
  const controls=document.createElement('div')
  controls.className='chat-pager'
  controls.append(counter,previous,next)
  heading.setAttribute('aria-live','polite')
  const askProject=tool('Explain this project',()=>answer('Explain '+heading.textContent),'ask-project')
  const explore=tool('Open project ↗',()=>{view('talk');openProject(projects[projectIndex])},'explore-project')
  gallery.append(controls,picture,heading,description,askProject,explore)
  function selectProject(index){
    projectIndex=(index+projects.length)%projects.length
    const project=projects[projectIndex]
    counter.textContent='Selected work  /  '+String(projectIndex+1).padStart(2,'0')+' of '+projects.length
    picture.src=$('img',project).src
    heading.textContent=$('h3',project).textContent
    description.textContent=$('.work-desc',project).textContent
    if(motion.matches && !gallery.hidden) picture.animate([{opacity:.5,translate:'5px 0'},{opacity:1,translate:'0 0'}],{duration:210})
  }
  projects.forEach((card,i)=>{
    const ask=tool('Ask Mini Nick ↗',e=>{
      e.stopPropagation()
      if(drawer.open)drawer.close()
      selectProject(i)
      launch('Explain '+$('h3',card).textContent)
    },'ask-card')
    ask.setAttribute('aria-label','Ask Mini Nick about '+$('h3',card).textContent)
    $('.links',card).append(ask)
  })
  drawer.addEventListener('projectready',event=>{
    detail.querySelectorAll('.ask-card,.preview-toggle').forEach(el=>el.remove())
    $('.copy',detail).prepend(tool('Ask Mini Nick ↗',e=>{e.stopPropagation();$('.ask-card',event.detail).click()},'ask-card'))
  })
  selectProject(0)
  gallery.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight') next.click()
    if(event.key==='ArrowLeft') previous.click()
  })
  let touch
  picture.addEventListener('touchstart',event=>{touch=event.touches[0].clientX},{passive:true})
  picture.addEventListener('touchend',event=>{
    const distance=event.changedTouches[0].clientX-touch
    if(Math.abs(distance)>42) selectProject(projectIndex-Math.sign(distance))
  })
})()
