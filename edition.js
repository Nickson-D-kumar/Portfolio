function installEdition({$,all,make,button,commands,openPanel,studio,content,mini,nick,act,active,finish,scene,go,brief,showProject}){
  // Play on each home launch while keeping shared projects and section links direct.
  function signature(replay=false){
    const mark=$('.wordmark .autograph')
    if(!mark || !motion.matches || $('#signature-intro'))return
    const intro=make('dialog')
    intro.id='signature-intro'
    intro.setAttribute('aria-label','Nickson D Kumar · Web developer and UI/UX designer')
    const ink=mark.cloneNode(true)
    ink.setAttribute('class','ink-name')
    ink.insertAdjacentHTML('beforeend',`<g class="fountain"><path fill="#244737" stroke="#c19449" stroke-width="1" d="M0 0L2-7 29-34Q35-37 35-30L7-2Z"/><path fill="#ebc47b" d="M0 0L2-7 7-2Z"/><path d="M25-30l5 5" stroke="#ebc47b" stroke-width="2"/></g>`)
    ink.insertAdjacentHTML('beforeend',`<g class="signer" transform="translate(200 -23) scale(.4)"><use href="#nick-shirt"/><use href="#nick-face"/><path d="M77 88L98 105 111 88" stroke="var(--shirt,#273d37)" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="111" cy="87" r="9" fill="#de9363"/></g>`)
    ink.insertAdjacentHTML('beforeend','<path class="pen-cap" d="M246 23l10-10" stroke="#d49e58" stroke-width="6" stroke-linecap="round"/>')
    const cover=$('.pen-cap',ink)
    const role=make('p','Web Developer   ×   UI/UX Designer')
    const skip=button('Skip intro ↗',close,'quiet-link')
    intro.append(ink,role,skip)
    document.body.append(intro)
    const line=$('path',ink),pen=$('.fountain',ink)
    const signer=$('.signer',ink)
    const length=line.getTotalLength()
    const writingMs=2000, holdMs=1000, shrinkMs=800
    const signedAt=90+writingMs
    let start,finishedAt
    let frame,leaving=false
    const events=new AbortController()
    function close(){
      if(!intro.isConnected)return
      cancelAnimationFrame(frame)
      events.abort()
      intro.close()
      intro.remove()
      if(!replay && !scrollY){
        act('walk',2100)
        if(motion.matches)for(const item of all('.hero-copy,.photo-mount'))
          item.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:430,easing:'ease-out'})
      }
    }
    function draw(now){
      if(!motion.matches)return close()
      if(start===undefined){
        start=now
      }
      const elapsed=now-start
      const t=Math.min(1,Math.max(0,(elapsed-90)/writingMs))
      line.style.strokeDashoffset=1-t
      const pt=line.getPointAtLength(length*t)
      pen.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
      const cap=Math.min(1,Math.max(0,(elapsed-signedAt)/230))
      signer.style.opacity=Math.min(1,Math.max(0,(elapsed-signedAt+220)/160))*(1-Math.max(0,cap-.8)*5)
      cover.style.opacity=cap>0?Math.min(1,(1-cap)*5):0
      cover.setAttribute('transform','translate('+(16*(1-cap))+' '+(-12*(1-cap))+')')
      pen.style.opacity=0
      nib(pt,cap,t)
      if(t===1)pen.setAttribute('transform','translate('+(pt.x+cap*8)+' '+(pt.y-cap*12)+') rotate('+cap*14+')')
      role.style.opacity=Math.min(1,Math.max(0,(elapsed-signedAt+310)/310))
      if(t===1 && finishedAt===undefined)finishedAt=now
      if(t<1 || now-finishedAt<holdMs){frame=requestAnimationFrame(draw);return}
      if(leaving)return
      leaving=true
      const a=ink.getBoundingClientRect(),b=mark.getBoundingClientRect()
      const dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+b.height/2-a.y-a.height/2
      role.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'})
      intro.animate([{backgroundColor:getComputedStyle(intro).backgroundColor},{backgroundColor:'transparent'}],{delay:shrinkMs/2,duration:shrinkMs/2,fill:'forwards'})
      ink.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+b.width/a.width+')'}],
        {duration:shrinkMs,fill:'forwards',easing:'cubic-bezier(.58,0,.22,1)'}).onfinish=close
      setTimeout(close,shrinkMs+500)
    }
    intro.tabIndex=-1
    intro.showModal()
    const nib=signaturePen(intro,ink)
    intro.focus({preventScroll:true})
    intro.oncancel=close
    addEventListener('keydown',e=>{if(e.key!=='Tab'){e.preventDefault();e.stopImmediatePropagation();close()}},{capture:true,signal:events.signal})
    frame=requestAnimationFrame(draw)
  }
  commands.push(['Replay signature intro',()=>{window.scrollTo({top:0,behavior:'instant'});signature(true)}])
  queueMicrotask(()=>{
    if(location.hash && location.hash!=='#home')return
    if(new URL(location.href).searchParams.has('project') || !motion.matches)return
    signature()
  })

  const progress=make('span',undefined,'reading-thread')
  progress.setAttribute('aria-hidden','true')
  $('.island-toggle').append(progress)
  const closing=button('Thanks for stopping by. ↑',()=>go('home'),'closing-note')
  closing.setAttribute('aria-label','Thanks for stopping by. Return to top')
  mini.append(closing)
  $('.standing',nick).insertAdjacentHTML('beforeend',`
    <g class="chute"><path d="M-26-38L28 100M148-38L88 100" stroke="#976d44" stroke-width="3"/>
      <path d="M-30-35C-26-131 142-131 152-35Q124-52 100-35Q60-55 21-35Q-4-52-30-35" fill="#467665" stroke="#223e34" stroke-width="3"/>
      <path fill="#f1ce91" d="M20-36Q23-100 60-107Q99-100 101-36Q61-54 20-36"/></g>
    <g class="umbrella"><path d="M108-42V106q-3 13-14 3" stroke="#b67945" stroke-width="5" fill="none"/>
      <path fill="#d79151" d="M-10-5q66-83 140-3Q108-20 87-5Q60-18 33-5Q10-17-10-5"/></g>
    <g class="scope"><path d="M18 113l9-49m68 55-2-72" stroke="var(--shirt,#26333d)" stroke-width="16"/>
      <g transform="translate(42 57) rotate(-33)"><path d="M0-7h44v14H0" fill="#d5a858"/><path d="M38-12h49v24H38Z" fill="#315947"/><path d="M87-15v30" stroke="#e9c37d" stroke-width="7"/></g></g>`)
  let atEnd=false,byeTimer
  function read(){
    const range=document.documentElement.scrollHeight-innerHeight
    progress.style.scale=(range?Math.max(0,Math.min(scrollY/range,1)):0)+' 1'
    const bottom=range>0 && scrollY>=range-4
    if(bottom===atEnd)return
    atEnd=bottom
    clearTimeout(byeTimer)
    mini.classList.toggle('at-end',bottom)
    if(!bottom){
      if(['goodbye','lookout'].includes(mini.dataset.action))finish()
      return
    }
    byeTimer=setTimeout(()=>{
      if(!active()||document.activeElement?.closest('form')||!$('#nick-tour').hidden)return
      act('goodbye',2200)
      byeTimer=setTimeout(()=>{if(atEnd&&mini.dataset.action==='goodbye')act('lookout',2900)},2100)
    },620)
  }
  addEventListener('scroll',read,{passive:true})
  addEventListener('resize',read)
  read()
  nick.addEventListener('click',e=>{
    if(mini.dataset.action==='lookout' && !mini.matches('.dragging')){
      e.stopImmediatePropagation()
      finish()
      go('home')
    }
  },true)

  function inkRipple(e){
    if(!motion.matches)return
    const target=e.target.closest('.btn,.cf-submit,.play-build,.work-arrow,#ask button')
    if(!target)return
    const box=target.getBoundingClientRect()
    const drop=make('i',undefined,'ink-drop')
    Object.assign(drop.style,{left:(e.detail?e.clientX:box.left+box.width/2)+'px',top:(e.detail?e.clientY:box.top+box.height/2)+'px'})
    document.body.append(drop)
    drop.animate([{opacity:.33,scale:.1},{opacity:0,scale:1}],{duration:410,easing:'ease-out'}).onfinish=()=>drop.remove()
  }
  document.addEventListener('click',inkRipple,true)
  // Brief gestures take place next to the active control, in its own coordinate space.
  function point(el,type){
    if(!motion.matches || !el)return
    all('.paper-helper').forEach(node=>node.remove())
    const helper=make('span',undefined,'paper-helper '+type)
    helper.setAttribute('aria-hidden','true')
    helper.innerHTML=`<svg viewBox="0 0 110 118"><use href="#nick-shirt"/><use href="#nick-face"/><path stroke="var(--shirt,#26333d)" stroke-width="15" stroke-linecap="round" d="M73 94l21-5"/><path d="M93 89l12-4" stroke="#d28a55" stroke-linecap="round" stroke-width="8"/>${type==='pencil'?'<path stroke="#cf9a45" stroke-width="6" d="M83 58l22 58"/>':type==='seal'?'<path d="M84 102h24v9H84zM90 82h12v20H90z" fill="#90593a"/>':''}</svg>`
    el.append(helper)
    setTimeout(()=>helper.remove(),950)
  }
  for(const filter of filters)filter.addEventListener('click',e=>{if(e.isTrusted)point(filter,'pencil')})
  $('#awards').addEventListener('click',e=>{if(e.target.closest('.award-open'))point($('.stamp'),'seal')})
  const form=$('form[name=contact]')
  form.addEventListener('invalid',()=>point($(':invalid',form)?.closest('.cf-field'),'hint'),true)

  const linkSkill=skill=>{
    const label=skill.textContent.trim()
    const terms={JavaScript:['JavaScript','JS'],Java:['Java','Java 17'],MERN:['React','Node.js','Express','MongoDB'],'UI Design':['Figma','Design Systems']}[label]||[label]
    const matches=[...cards].filter(card=>{
      const tags=all('.tags span',card).map(tag=>tag.textContent.trim().toLowerCase())
      return terms[label==='MERN'?'every':'some'](term=>tags.includes(term.toLowerCase()))
    })
    const pick=button('',()=>{
      openPanel(label+' · Projects')
      if(!matches.length)content.append(make('p','This skill is listed in the portfolio. No project currently tags it.'))
      for(const card of matches){
        const item=button($('h3',card).textContent+' ↗',()=>showProject(card),'brief-item')
        item.append(make('span',$('.work-desc',card).textContent))
        content.append(item)
      }
      if(matches.length)content.append(button('Highlight in Work ↓',()=>{
        go('projects')
        filters[0].click()
        cards.forEach(card=>card.classList.toggle('connected',matches.includes(card)))
        clear.hidden=false
        clear.textContent=label+' · Clear highlights ×'
      },'quiet-link'))
    },'skill-link')
    pick.setAttribute('aria-label',label+' projects')
    pick.append(...skill.childNodes)
    skill.append(pick)
    skill.addEventListener('click',e=>{if(e.target===skill)pick.click()})
  }
  const clear=button('Clear highlights',()=>{
    clear.hidden=true
    cards.forEach(card=>card.classList.remove('connected'))
  },'quiet-link')
  clear.hidden=true
  $('.work-heading').after(clear)
  filters.forEach(f=>f.addEventListener('click',()=>clear.onclick()))
  all('.tools span').forEach(linkSkill)

  function interview(){
    studio.close()
    menu.open=false
    document.dispatchEvent(new Event('interview'))
  }
  function terminal(){
    openPanel('Portfolio terminal')
    const output=make('div',undefined,'terminal-output')
    output.setAttribute('role','log')
    const form=make('form',undefined,'terminal-line')
    const query=make('input')
    query.placeholder='Type help'
    query.setAttribute('aria-label','Portfolio command')
    query.autocomplete='off'
    const actions={about:()=>go('about'),skills:()=>go('skills'),projects:()=>go('projects'),contact:()=>go('contact'),
      whoami:()=>output.append(make('p',window.nickFacts.identity)),
      resume:()=>{studio.close();$('.actions [download]').click()},
      interview,clear:()=>output.replaceChildren(),help:()=>output.append(make('p',Object.keys(actions).join('  ·  ')))}
    form.onsubmit=e=>{
      e.preventDefault()
      const cmd=query.value.trim().toLowerCase()
      query.value=''
      output.append(make('p','› '+cmd))
      if(Object.hasOwn(actions,cmd))actions[cmd]()
      else output.append(make('p','Unknown command. Type help.'))
      output.scrollTop=output.scrollHeight
    }
    form.append(query,button('Run ↵',()=>form.requestSubmit(),'quiet-link'))
    content.append(output,form)
    actions.help()
    query.focus()
  }
  commands.push(['Developer terminal',terminal],['AI interview mode',interview])
  const entry=button('Interview mode',interview,'tour-link interview-entry')
  $('#hello .tour-link:last-child').before(entry)
  $('#jump').append(button('Terminal ↗',terminal,'tour-link'))
  addEventListener('keydown',e=>{
    if(e.key==='\x60'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest('textarea,input,[contenteditable]')&&!$('dialog[open]')){
      e.preventDefault()
      terminal()
    }
  })
}
