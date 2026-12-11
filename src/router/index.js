/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 */
import Vue from 'vue'
import VueRouter from 'vue-router'
import { createRouterGuard } from './guard'
import { routes } from './routes'

Vue.use(VueRouter)

// ECX-11473：菜单重复跳转等场景避免未捕获的 NavigationDuplicated 影响后续导航
const originalPush = VueRouter.prototype.push
VueRouter.prototype.push = function push(location, onResolve, onReject) {
  if (onResolve || onReject) {
    return originalPush.call(this, location, onResolve, onReject)
  }
  return originalPush.call(this, location).catch((err) => {
    if (err?.name !== 'NavigationDuplicated' && !err?.message?.includes('Avoided redundant navigation')) {
      return Promise.reject(err)
    }
  })
}

const router = new VueRouter({
  mode: 'history',
  // 与 vue.config.js publicPath / VUE_APP_PUBLIC_PATH 对齐（宝塔部署为 /admin/）
  base: process.env.VUE_APP_PUBLIC_PATH || '/',
  routes
})

// 创建路由守卫
createRouterGuard(router)

export default router
