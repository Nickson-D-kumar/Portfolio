function installExtras({$,all,make,button,commands,openPanel,studio,content,mini,nick,act,showProject}){
  const projects=[...cards]
  const title=card=>$('h3',card).textContent
  const slug=card=>title(card).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
  const link=(text,url)=>{
    const a=make('a',text)
    a.href=url
    a.target='_blank'
    a.rel='noopener noreferrer'
    return a
  }

  // Anchor a dropped avatar to a visible edge. Scrolling releases the pose.
  let releaseTimer, docked=false
  const token=document.createElementNS('http://www.w3.org/2000/svg','image')
  token.setAttribute('class','skill-token')
  token.setAttribute('width','45')
  token.setAttribute('height','45')
  token.setAttribute('x','77')
  token.setAttribute('y','52')
  $('.standing',nick).append(token)
  function undock(){
    clearTimeout(releaseTimer)
    mini.classList.remove('perched','inspecting')
    docked=false
  }
  function home(){
    if(!docked)return
    undock()
    for(const key of ['right','bottom','--bubble-x'])mini.style.removeProperty(key)
    mini.classList.remove('low-bubble')
  }
  mini.addEventListener('undock',undock)
  addEventListener('scroll',home,{passive:true})
  addEventListener('resize',home)
  document.addEventListener('pointerdown',e=>{if(!nick.contains(e.target))home()},true)
  mini.addEventListener('nickdrop',e=>{
    const {x,y,place}=e.detail
    const box=nick.getBoundingClientRect()
    const skill=all('.skill-link').find(el=>{
      const b=el.getBoundingClientRect()
      return x>b.left-12 && x<b.right+12 && y>b.top-12 && y<b.bottom+12
    })
    if(skill && $('img',skill)){
      e.preventDefault()
      docked=true
      token.setAttribute('href',$('img',skill).src)
      mini.classList.add('inspecting')
      place(x-box.width*.75,y-box.height*.4)
      releaseTimer=setTimeout(home,2600)
      return
    }
    for(const card of projects){
      const b=$('.work-art',card).getBoundingClientRect()
      if(!b.width || b.top<box.height*.7 || x<b.left || x>b.right || Math.abs(y-b.top)>44)continue
      e.preventDefault()
      docked=true
      place(x-box.width/2,b.top-box.height*.66)
      mini.classList.add('perched')
      break
    }
  })

  // Offer actions for explicit selections in public portfolio text only.
  const bar=make('div',undefined,'selection-actions')
  bar.hidden=true
  let selected=''
  async function copy(text,control){
    try{
      await navigator.clipboard.writeText(text)
      const label=control.textContent
      control.textContent='Copied ✓'
      setTimeout(()=>control.textContent=label,1300)
    }catch{window.prompt('Copy this text',text)}
  }
  const copyText=button('Copy',()=>copy(selected,copyText))
  bar.append(copyText,button('Ask Mini Nick',()=>{
    const question='Explain this from Nickson’s portfolio: '+selected
    window.getSelection().removeAllRanges()
    document.dispatchEvent(new CustomEvent('selectionquestion',{detail:question}))
    bar.hidden=true
  }))
  document.body.append(bar)
  bar.addEventListener('pointerdown',e=>e.preventDefault())
  function selection(){
    const sel=window.getSelection()
    bar.hidden=true
    if(!sel.rangeCount || sel.isCollapsed || $('dialog[open]'))return
    const range=sel.getRangeAt(0)
    const el=range.commonAncestorContainer
    const parent=el.nodeType===1?el:el.parentElement
    if(!parent?.closest('main')||parent.closest('form')||range.intersectsNode($('form[name=contact]')))return
    selected=sel.toString().trim()
    if(selected.length<2 || selected.length>450)return
    const b=range.getBoundingClientRect()
    bar.hidden=false
    bar.style.left=Math.max(8,Math.min(innerWidth-bar.offsetWidth-8,b.left+(b.width-bar.offsetWidth)/2))+'px'
    bar.style.top=(b.top>62?b.top-53:b.bottom+8)+'px'
  }
  document.addEventListener('selectionchange',selection)
  addEventListener('scroll',()=>bar.hidden=true,{passive:true})
  addEventListener('keydown',e=>{if(e.key==='Escape')bar.hidden=true})

  function jobMatch(){
    openPanel('Compare a role')
    const field=make('textarea')
    field.maxLength=4000
    field.rows=7
    field.placeholder='Paste the role’s requirements here…'
    field.setAttribute('aria-label','Job description')
    const status=make('p','','match-result')
    status.setAttribute('role','status')
    const compare=button('Compare with portfolio',async()=>{
      if(!field.value.trim()){field.focus();return}
      compare.disabled=true
      status.textContent='Checking the listed projects and skills…'
      const controller=new AbortController()
      const abort=()=>controller.abort()
      studio.addEventListener('close',abort,{once:true})
      try{
        const response=await fetch('/api/mini-nick',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({job:field.value.trim()}),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(17000)])})
        if(!response.ok)throw Error()
        const {answer}=await response.json()
        if(!answer)throw Error()
        status.textContent=answer
      }catch{
        const text=field.value.toLowerCase()
        const matches=projects.filter(card=>all('.tags span',card).some(tag=>{
          const term=tag.textContent.trim().toLowerCase()
          return term.length>2 && text.includes(term)
        }))
        status.textContent='Gemini is unavailable. '+(matches.length?'Local project tag matches only: '+matches.map(title).join(' · '):'No matching project tags found.')
      }finally{
        studio.removeEventListener('close',abort)
        compare.disabled=false
      }
    },'btn')
    content.append(make('p','Compare the requirements with Nickson’s public project evidence. Remove names and private details. Google may use descriptions submitted to Gemini to improve its services.'),field,compare,status)
    field.focus()
  }

  const profile=$('.profile-link').href.replace(/\/$/,'')
  const account=new URL(profile).pathname.split('/')[1]
  let cache
  async function activity(){
    openPanel('GitHub activity')
    const feed=make('section',undefined,'public-feed')
    feed.textContent='Reading public activity…'
    content.append(link('@'+account+' ↗',profile),feed)
    const api=async endpoint=>{
      const result=await fetch('https://api.github.com/'+endpoint,{signal:AbortSignal.timeout(9000)})
      if(!result.ok)throw Error()
      return result.json()
    }
    try{
      if(!cache || Date.now()-cache.time>300000){
        const [repos,events]=await Promise.all([api('users/'+account+'/repos?sort=pushed&per_page=4'),api('users/'+account+'/events/public?per_page=30').catch(()=>[])])
        const commits=await Promise.all(repos.map(repo=>api('repos/'+repo.full_name+'/commits?per_page=1').then(rows=>rows[0]).catch(()=>null)))
        cache={repos,events,commits,time:Date.now()}
      }
      const {repos,events,commits}=cache
      feed.replaceChildren(make('h3','Recently updated repositories'))
      repos.forEach((repo,i)=>{
        const row=make('article')
        row.append(link(repo.name+' ↗',repo.html_url))
        const commit=commits[i]
        if(commit)row.append(link(commit.commit.message.split('\n')[0]+' · '+commit.sha.slice(0,7),commit.html_url))
        row.append(make('small','Last push · '+new Date(repo.pushed_at).toLocaleDateString()))
        feed.append(row)
      })
      if(events.length){
        const pushes=events.filter(e=>e.type==='PushEvent')
        feed.append(make('h3','Recent public contributions'),make('p',pushes.length+' pushes in the latest '+events.length+' public events · GitHub events may be delayed.'))
        for(const event of pushes.slice(0,3))feed.append(link(event.repo.name+' · '+new Date(event.created_at).toLocaleDateString(),'https://github.com/'+event.repo.name+(event.payload.head?'/commit/'+event.payload.head:'')))
      }
    }catch{feed.textContent='GitHub activity is unavailable. Open the profile above for public repositories.'}
  }
  commands.push(['Live GitHub activity',activity],['Job description matcher',jobMatch])
  $('#about>div').append(button('GitHub activity ↗',activity,'quiet-link'))
  $('#jump').append(button('Compare a role',jobMatch,'tour-link'))

  // Zoom uses only the local image already displayed in the drawer.
  drawer.addEventListener('projectready',({detail:card})=>{
    const viewer=$('.viewer',detail),device=$('.device',viewer)
    const tools=make('div',undefined,'viewer-tools inspect-tools')
    const url=new URL('https://nicksondkumar.netlify.app/')
    if(location.protocol!=='file:'){url.protocol=location.protocol;url.host=location.host}
    url.searchParams.set('project',slug(card))
    url.hash='projects'
    const share=button('Copy link',()=>copy(url.href,share))
    const lens=make('div',undefined,'image-lens')
    lens.hidden=true
    lens.setAttribute('aria-hidden','true')
    const xray=make('section',undefined,'stack-view')
    xray.hidden=true
    const labels=[
      ['Interface',/react|html|css|figma|javascript|^js$|thymeleaf|streamlit|tailwind|design|layout|variants|components|animate|bootstrap/i],
      ['Data',/sql|mongo|mongoose|jpa/i],
      ['Analysis',/pandas|shapely|rasterio|scikit|folium/i],
      ['Application',/node|flask|express|python|java|spring|socket|jwt|api/i]
    ]
    const groups=new Map()
    for(const tag of all('.tags span',card)){
      const text=tag.textContent.trim()
      const name=labels.find(([,pattern])=>pattern.test(text))?.[0]||'Tools'
      if(!groups.has(name))groups.set(name,[])
      groups.get(name).push(text)
    }
    const info=make('p')
    info.setAttribute('aria-live','polite')
    const rows=make('div')
    xray.append(make('strong','Technology layers'),rows,info)
    const ordered=['Interface','Application','Analysis','Data','Tools'].filter(key=>groups.has(key))
    for(const key of ordered){
      const activate=()=>{
        for(const item of rows.children)item.setAttribute('aria-pressed',String(item===row))
        info.textContent=groups.get(key).join(' · ')
      }
      const row=button(key,activate)
      row.addEventListener('pointerenter',activate)
      row.onfocus=activate
      rows.append(row)
      if(rows.children.length===1)activate()
    }
    const inspect=button('X-Ray',()=>{
      resetZoom()
      xray.hidden=!xray.hidden
      device.hidden=!xray.hidden
      inspect.setAttribute('aria-pressed',!xray.hidden)
    })
    let scrollTop
    const magnify=button('Magnify',()=>{
      if(!lens.hidden)return resetZoom()
      const img=$('img',device)
      if(!img)return
      img.scrollIntoView({block:'nearest',behavior:'instant'})
      lens.hidden=false
      magnify.setAttribute('aria-pressed','true')
      device.classList.add('magnifying')
      scrollTop=device.scrollTop
      const b=img.getBoundingClientRect(),r=device.getBoundingClientRect()
      move((b.left+b.right)/2,Math.max(b.top,r.top)+Math.min(b.bottom,r.bottom,innerHeight)/2-Math.max(b.top,r.top)/2)
    })
    function move(x,y){
      const img=$('img',device)
      if(lens.hidden||!img)return
      const b=img.getBoundingClientRect(),r=viewer.getBoundingClientRect()
      const left=Math.max(0,Math.min(x-b.left,b.width))
      const top=Math.max(0,Math.min(y-b.top,b.height))
      lens.style.backgroundImage='url("'+img.src+'")'
      const cover=getComputedStyle(img).objectFit==='cover'
      const scale=cover?Math.max(b.width/img.naturalWidth,b.height/img.naturalHeight):0
      const width=scale?img.naturalWidth*scale:b.width,height=scale?img.naturalHeight*scale:b.height
      lens.style.backgroundSize=width*2.3+'px '+height*2.3+'px'
      lens.style.backgroundPosition=(lens.clientWidth/2-(left+(width-b.width)/2)*2.3)+'px '+(lens.clientHeight/2-(top+(height-b.height)/2)*2.3)+'px'
      lens.style.left=b.left-r.left+left+'px'
      lens.style.top=b.top-r.top+top+'px'
    }
    function resetZoom(){
      lens.hidden=true
      magnify.setAttribute('aria-pressed','false')
      device.classList.remove('magnifying')
    }
    device.addEventListener('pointerenter',e=>{if(!lens.hidden)e.stopImmediatePropagation()},true)
    device.addEventListener('pointermove',e=>{if(e.target.tagName==='IMG')move(e.clientX,e.clientY)})
    device.addEventListener('pointerdown',e=>move(e.clientX,e.clientY))
    device.addEventListener('scroll',()=>{if(device.scrollTop!==scrollTop)resetZoom()})
    const update=()=>{
      resetZoom()
      device.hidden=false
      xray.hidden=true
      inspect.setAttribute('aria-pressed','false')
      magnify.disabled=!$('img',device)
    }
    new MutationObserver(update).observe(device,{childList:true})
    update()
    tools.append(magnify,inspect,share)
    device.before(tools)
    device.after(xray,lens)
    enhanceProject({viewer,device,tools,xray,rows,info,groups,inspect,magnify,button,make})
  })
  const requested=new URL(location.href).searchParams.get('project')
  const target=projects.find(card=>slug(card)===requested)
  if(target){
    showProject(target)
    drawer.addEventListener('close',()=>{
      const url=new URL(location.href)
      url.searchParams.delete('project')
      history.replaceState(null,'',url)
    },{once:true})
  }
  return {jobMatch}
}
