import {trackReading} from './reading.ts'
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
    trackReading(router)
  }
})
import './navigation.css'
