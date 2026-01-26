import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/assets/less/reset.less'
// 引入全部icons图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
// 引入pinia
import { createPinia } from 'pinia'
// 引入mockjs
import '@/api/mockData/mock.js'

const pinia = createPinia()
const app = createApp(App)
app.use(pinia)
app.use(router).mount('#app')
// 注册全部icons图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
