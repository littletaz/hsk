import { createApp } from 'vue'
import AppRoot from './AppRoot.vue'
import './audio/player.js'
import { router } from './router.js'
import './styles/base.scss'

createApp(AppRoot).use(router).mount('#app')
