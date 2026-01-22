import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/assets/less/reset.less'
// 引入全部icons图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)
app.use(router).mount('#app')
// 注册全部icons图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
