import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/home/index.vue')
  },
  {
    path: '/size-select',
    name: 'SizeSelect',
    component: () => import('@/views/size-select/index.vue')
  },
  {
    path: '/upload',
    name: 'Upload',
    component: () => import('@/views/upload/index.vue')
  },
  {
    path: '/editor',
    name: 'Editor',
    component: () => import('@/views/editor/index.vue')
  },
  {
    path: '/preview',
    name: 'Preview',
    component: () => import('@/views/preview/index.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
