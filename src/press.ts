// Delegate presses so newly rendered search results and Markdown links work too.
// Never cancel the browser's scroll, text selection or long-press menu.
export function press(event:PointerEvent){
  if(!event.isPrimary || event.button!==0 || !(event.target instanceof Element))return
  const el=event.target.closest<HTMLElement>('a[href],button,summary,[role="button"]')
  if(!el || el.matches(':disabled,[aria-disabled="true"]'))return

  const controller=new AbortController()
  const options={signal:controller.signal,capture:true}
  const clear=()=>{
    el.removeAttribute('data-pressed')
    controller.abort()
  }
  const end=(e:PointerEvent)=>{
    if(e.pointerId===event.pointerId)clear()
  }
  el.setAttribute('data-pressed','')
  window.addEventListener('pointerup',end,options)
  window.addEventListener('pointercancel',end,options)
  window.addEventListener('lostpointercapture',end,options)
  el.addEventListener('pointerleave',end,{signal:controller.signal})
  window.addEventListener('blur',clear,{signal:controller.signal})
  window.addEventListener('pagehide',clear,{signal:controller.signal})
}
