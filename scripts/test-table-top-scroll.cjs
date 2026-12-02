// Run with PLAYWRIGHT_MODULE pointing to a Playwright installation when it is not local.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const root = path.resolve(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'src/directives/table-top-scroll.js'), 'utf8')

;(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 700 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setContent('<div id="app"></div>')
    await page.addScriptTag({ path: path.join(root, 'node_modules/vue/dist/vue.js') })
    await page.addScriptTag({ path: path.join(root, 'node_modules/element-ui/lib/index.js') })
    await page.addStyleTag({
      path: path.join(root, 'node_modules/element-ui/lib/theme-chalk/index.css')
    })
    await page.addStyleTag({ path: path.join(root, 'src/directives/table-top-scroll.scss') })
    await page.addStyleTag({
      content: '.host{width:500px}.custom-table{overflow-x:auto}.track{width:1400px;height:60px}'
    })
    await page.evaluate((source) => {
      Vue.directive('table-top-scroll', new Function(source.replace('export default', 'return'))())
      window.vm = new Vue({
        data: { shown: true, enabled: true },
        template: `<div class="host"><div v-if="shown" v-table-top-scroll="enabled" class="custom-table"><div class="track">Orders</div></div></div>`
      }).$mount('#app')
    }, source)
    const top = page.locator('.table-top-scroll')
    await top.waitFor({ state: 'visible' })
    await top.evaluate((el) => {
      el.scrollLeft = 220
    })
    await page.waitForFunction(() => document.querySelector('.custom-table').scrollLeft === 220)
    await page.locator('.custom-table').evaluate((el) => {
      el.scrollLeft = 400
    })
    await page.waitForFunction(() => document.querySelector('.table-top-scroll').scrollLeft === 400)
    await page.locator('.track').evaluate((el) => {
      el.style.width = '1900px'
    })
    await page.waitForFunction(
      () => document.querySelector('.table-top-scroll').scrollWidth === 1900
    )
    await page.locator('.host').evaluate((el) => {
      el.style.width = '700px'
    })
    await page.waitForFunction(
      () => document.querySelector('.table-top-scroll').clientWidth === 700
    )
    await page.locator('.track').evaluate((el) => {
      el.style.width = '300px'
    })
    await top.waitFor({ state: 'hidden' })
    await page.locator('.track').evaluate((el) => {
      el.style.width = '1700px'
    })
    await top.waitFor({ state: 'visible' })
    await page.evaluate(() => {
      vm.enabled = false
    })
    await page.waitForFunction(() => !document.querySelector('.table-top-scroll'))
    await page.evaluate(() => {
      vm.enabled = true
    })
    await top.waitFor({ state: 'visible' })
    await page.evaluate(() => {
      vm.shown = false
    })
    await page.waitForFunction(() => !document.querySelector('.table-top-scroll'))
    await page.evaluate(() => {
      vm.shown = true
    })
    await top.waitFor({ state: 'visible' })
    assert.equal(await top.count(), 1)
    await page.evaluate(() => {
      vm.$destroy()
      vm.$el.remove()
    })
    assert.equal(await top.count(), 0)
    // Real Element Table: native header and fixed columns keep their own behavior.
    await page.evaluate(() => {
      document.body.innerHTML = '<div id="element"></div>'
      window.vm = new Vue({
        data: { rows: [{ id: 1, name: 'Alice' }], wide: true, show: true },
        template: `<div class="host"><el-table v-if="show" ref="table" v-table-top-scroll :data="rows" height="260" border><el-table-column prop="id" label="ID" width="100" fixed="left"/><el-table-column v-if="wide" prop="name" label="Name" width="800"/><el-table-column label="Actions" width="180" fixed="right"/></el-table></div>`
      }).$mount('#element')
    })
    await top.waitFor({ state: 'visible' })
    await top.evaluate((el) => {
      el.scrollLeft = 200
    })
    await page.waitForFunction(
      () =>
        document.querySelector('.el-table__body-wrapper').scrollLeft === 200 &&
        document.querySelector('.el-table__header-wrapper').scrollLeft === 200
    )
    assert.equal(await page.locator('.el-table__fixed-right').count(), 1)
    await page.locator('.el-table__body-wrapper').evaluate((el) => {
      el.scrollLeft = 350
    })
    await page.waitForFunction(() => document.querySelector('.table-top-scroll').scrollLeft === 350)
    await page.evaluate(() => {
      vm.wide = false
    })
    await top.waitFor({ state: 'hidden' })
    await page.evaluate(() => {
      vm.wide = true
      vm.rows = []
    })
    await top.waitFor({ state: 'visible' })
    await page.evaluate(() => {
      vm.$destroy()
      vm.$el.remove()
    })
    assert.equal(await top.count(), 0)
    console.log(
      'PASS: Element Table header, fixed columns, native bottom scroll, column changes and empty data'
    )

    // Finder supplies the directive root; its Element Table can appear later.
    await page.evaluate(() => {
      document.body.innerHTML = '<div id="keepalive"></div>'
      const Cached = {
        template: `<div class="host"><div v-table-top-scroll><el-table v-if="loaded" :data="[{name:'Product'}]" border><el-table-column prop="name" label="Product" width="1200"/></el-table></div></div>`,
        data: () => ({ loaded: false })
      }
      Vue.component('cached-list', Cached)
      Vue.component('other-page', { template: '<div>Other</div>' })
      window.vm = new Vue({
        data: { active: 'cached-list' },
        template: '<keep-alive><component :is="active" ref="page"/></keep-alive>'
      }).$mount('#keepalive')
      setTimeout(() => {
        vm.$refs.page.loaded = true
      }, 20)
    })
    await top.waitFor({ state: 'visible' })
    await top.evaluate((el) => {
      el.scrollLeft = 150
    })
    await page.waitForFunction(
      () => document.querySelector('.el-table__body-wrapper').scrollLeft === 150
    )
    await page.evaluate(() => {
      vm.active = 'other-page'
    })
    await page.waitForFunction(() => !document.querySelector('.table-top-scroll'))
    await page.evaluate(() => {
      vm.active = 'cached-list'
    })
    await top.waitFor({ state: 'visible' })
    assert.equal(await top.count(), 1)
    await top.evaluate((el) => {
      el.scrollLeft = 250
    })
    await page.waitForFunction(
      () => document.querySelector('.el-table__body-wrapper').scrollLeft === 250
    )
    await page.evaluate(() => {
      vm.$destroy()
      vm.$el.remove()
    })
    assert.equal(await top.count(), 0)
    console.log('PASS: nested/delayed table, keep-alive deactivation, restoration and destroy')
    // The actual Finder dependency (not a stand-in) with its Element Table.
    await page.evaluate(() => {
      window['element-ui'] = ELEMENT
      window.vue = Vue
    })
    await page.addScriptTag({
      path: path.join(root, 'node_modules/@shopex-ui/finder/lib/finder.umd.min.js')
    })
    await page.addStyleTag({
      path: path.join(root, 'node_modules/@shopex-ui/finder/lib/finder.css')
    })
    await page.evaluate(() => {
      finder.initFinder(Vue, { fetchLibrary: {} })
      document.body.innerHTML = '<div id="finder"></div>'
      window.vm = new Vue({
        data: { rows: [{ name: 'Product' }] },
        template: `<div class="host"><SpFinder v-table-top-scroll :data="rows" :columns="[{name:'Product',key:'name',width:1200}]" :show-pager="false"/></div>`
      }).$mount('#finder')
    })
    await top.waitFor({ state: 'visible' })
    await top.evaluate((el) => {
      el.scrollLeft = 300
    })
    await page.waitForFunction(
      () =>
        document.querySelector('.el-table__body-wrapper').scrollLeft === 300 &&
        document.querySelector('.el-table__header-wrapper').scrollLeft === 300
    )
    assert.equal(await top.count(), 1)
    await page.evaluate(() => {
      vm.rows = []
    })
    await page.waitForFunction(() => document.querySelector('.el-table__empty-block'))
    await top.waitFor({ state: 'visible' })
    await page.evaluate(() => {
      vm.$destroy()
      vm.$el.remove()
    })
    assert.equal(await top.count(), 0)
    console.log('PASS: real SpFinder, empty response, header and horizontal scroll')

    // Render the real order grid component with its own compiled SCSS.
    const compiler = require(path.join(root, 'node_modules/vue-template-compiler'))
    const sass = require(path.join(root, 'node_modules/sass'))
    const order = compiler.parseComponent(
      fs.readFileSync(
        path.join(root, 'src/view/mall/trade/normalorders/components/OrderListTable.vue'),
        'utf8'
      )
    )
    const compiled = compiler.compile(order.template.content)
    assert.deepEqual(compiled.errors, [])
    const css = sass.renderSync({ data: order.styles[0].content }).css.toString()
    await page.addStyleTag({ content: css })
    await page.evaluate(
      ({ script, render, staticRenderFns }) => {
        const component = new Function(
          'PAY_TYPE',
          'isOfflineOrder',
          'appendOfflineOrderMark',
          script.replace(/^import .*$/gm, '').replace('export default', 'return')
        )(
          {},
          () => false,
          (value) => value
        )
        component.render = new Function(render)
        component.staticRenderFns = staticRenderFns.map((code) => new Function(code))
        Vue.prototype.$t = (key) => key
        Vue.prototype.$route = { path: '/orders/order-manage/order-list' }
        Vue.filter('datetime', (value) => value)
        Vue.component('router-link', { props: ['to'], template: '<a><slot/></a>' })
        Vue.component('OrderListTable', component)
        document.body.innerHTML = '<div id="orders"></div>'
        window.vm = new Vue({
          data: { rows: [] },
          template: `<div class="host"><OrderListTable v-table-top-scroll :list="rows" :get-distribution-type="()=>''"/></div>`
        }).$mount('#orders')
      },
      {
        script: order.script.content,
        render: compiled.render,
        staticRenderFns: compiled.staticRenderFns
      }
    )
    await top.waitFor({ state: 'visible' })
    await top.evaluate((el) => {
      el.scrollLeft = 240
    })
    await page.waitForFunction(() => document.querySelector('.order-list-table').scrollLeft === 240)
    await page.locator('.order-list-table').evaluate((el) => {
      el.scrollLeft = 360
    })
    await page.waitForFunction(() => document.querySelector('.table-top-scroll').scrollLeft === 360)
    await page.evaluate(() => {
      vm.rows = [{ order_id: 'TEST-1', items: [], create_time: 0 }]
    })
    await page.locator('.order-card').waitFor()
    await top.waitFor({ state: 'visible' })
    await page.screenshot({ path: process.env.SCROLL_SCREENSHOT || '/tmp/ecx-11451-orders.png' })
    await page.evaluate(() => {
      vm.$destroy()
      vm.$el.remove()
    })
    assert.equal(await top.count(), 0)
    console.log('PASS: real order grid, empty and populated rows, bidirectional scroll')
    assert.deepEqual(errors, [])
    console.log(
      'PASS: custom viewport, bidirectional scroll, dynamic width, resize, overflow, enable/disable, v-if cleanup'
    )
  } finally {
    await browser.close()
  }
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
