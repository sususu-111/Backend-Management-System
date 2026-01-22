// 路由配置
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Main',
    component: () => import('@/views/Main.vue'),
  },
]

const router = createRouter({
  // 设置路由模式
  history: createWebHistory(),
  routes,
})

export default router
