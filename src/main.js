import { createApp } from 'vue'
import AppRoot from './AppRoot.vue'
import { router } from './router.js'
import './styles/base.scss'

createApp(AppRoot).use(router).mount('#app')
