import {defineClientConfig} from 'vuepress/client'
import Layout from './Layout.vue'
import VideoEmbed from './VideoEmbed.vue'
import './style.css'
import './reading.css'

export default defineClientConfig({
  layouts:{Layout,NotFound:Layout},
  enhance({app,router}){
    app.component('VideoEmbed',VideoEmbed)
    if(typeof window==='undefined')return
    // Vue Router calculates pixel offsets itself, bypassing scroll-margin.
    const original=router.options.scrollBehavior
    router.options.scrollBehavior=(to,from,saved)=>{
      if(!saved && to.hash && window.matchMedia('(max-width:1020px)').matches){
        return {el:to.hash,top:64}
      }
      return original(to,from,saved)
    }
  }
})
import './navigation.css'
