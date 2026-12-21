import type {useRouter} from 'vuepress/client'

interface Resume { y?: number; hash: string }
declare global {
  interface Window { trackResume?: Resume }
}

// Also used in the document head, before native fragment scrolling.
export function prepareReading(){
  if(window.trackResume || (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined)?.type!=='reload')return
  let reading:{url:string;y:number}|null|undefined
  try{
    reading=JSON.parse(sessionStorage.getItem('track-reading')||'null')
    sessionStorage.removeItem('track-reading')
  }catch{}
  const y=reading?.url===location.href ? reading.y : undefined
  if(!y && !location.hash)return
  history.scrollRestoration='manual'
  window.trackResume={y,hash:location.hash}
  history.replaceState(history.state,'',location.pathname+location.search)
}

// Keep the exact reading position in this history entry, and only the
// shareable section in the URL. Passive scrolling must not add Back steps.
export function trackReading(router:ReturnType<typeof useRouter>){
  let headings:HTMLElement[]=[], frame=0, restoring=false, ready=false
  // A running dev server may still serve the previous head during HMR.
  prepareReading()
  const resume=window.trackResume
  delete window.trackResume
  const original=router.options.scrollBehavior
  let initial=true
  router.options.scrollBehavior=(to,from,saved)=>{
    if(initial){
      initial=false
      if(resume)return false
    }
    if(!saved && to.hash && matchMedia('(max-width:1020px)').matches)
      return {el:to.hash,top:64}
    return original?.(to,from,saved)
  }
  function update(){
    frame=0
    if(!ready || restoring || !headings.length)return
    let hash=''
    if(scrollY>0){
      for(const h of headings){
        if(h.getBoundingClientRect().top>100)break
        if(h.offsetHeight)hash='#'+encodeURIComponent(h.id)
      }
    }
    if(location.hash!==hash)history.replaceState(history.state,'',location.pathname+location.search+hash)
  }
  addEventListener('scroll',()=>{
    if(ready && !restoring && !frame)frame=requestAnimationFrame(update)
  },{passive:true})
  addEventListener('pagehide',()=>{
    if(!document.querySelector('.manual article'))return
    try{
      sessionStorage.setItem('track-reading',JSON.stringify({url:location.href,y:scrollY}))
    }catch{/* Storage may be disabled. */}
  })
  function restore(resume:Resume){
    if(resume.hash)history.replaceState(history.state,'',location.pathname+location.search+resume.hash)
    let target:number,anchor:HTMLElement|null=null
    if(resume.y==null){
      let id=resume.hash.slice(1)
      try{id=decodeURIComponent(id)}catch{}
      anchor=document.getElementById(id)
      if(!anchor)return
      target=anchorTop(anchor)
    }else target=resume.y
    function anchorTop(anchor:HTMLElement){
      return scrollY+anchor.getBoundingClientRect().top-(parseFloat(getComputedStyle(anchor).scrollMarginTop)||0)
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches || !document.querySelector('.manual article')){
      scrollTo({top:target,behavior:'instant'})
      return
    }
    restoring=true
    const controller=new AbortController()
    const finish=()=>{
      controller.abort()
      restoring=false
      update()
    }
    for(const type of ['wheel','touchstart','pointerdown','keydown'])
      addEventListener(type,finish,{passive:true,signal:controller.signal})
    scrollTo({top:0,behavior:'instant'})
    const duration=Math.min(760,500+target/40)
    let start:number|undefined
    function step(now:number){
      if(!restoring)return
      // Images above an anchor can finish loading during the scroll.
      if(anchor)target=anchorTop(anchor)
      start??=now
      const t=Math.min(1,(now-start)/duration)
      scrollTo({top:Math.round(target*t*t*(3-2*t)),behavior:'instant'})
      if(t<1)requestAnimationFrame(step)
      else finish()
    }
    requestAnimationFrame(step)
  }
  router.afterEach((to,from)=>{
    ready=false
    requestAnimationFrame(()=>{
      headings=[...document.querySelectorAll<HTMLElement>('.manual article :is(h2,h3,h4)[id]')]
      ready=true
      if(!from.matched.length && resume)restore(resume)
    })
  })
}
