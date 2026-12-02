/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 */
const instances = new WeakMap()

function createScrollbar(el) {
  const bar = document.createElement('div')
  bar.className = 'table-top-scroll'
  bar.tabIndex = 0
  const spacer = document.createElement('div')
  spacer.className = 'table-top-scroll__spacer'
  bar.appendChild(spacer)

  let viewport
  let table
  let frame
  let stopped = false
  let observed = []
  const copyScroll = (from, to) => {
    if (to && to.scrollLeft !== from.scrollLeft) to.scrollLeft = from.scrollLeft
  }
  const fromTop = () => copyScroll(bar, viewport)
  const fromBottom = () => copyScroll(viewport, bar)
  bar.addEventListener('scroll', fromTop, { passive: true })

  const schedule = () => {
    if (!stopped && frame == null) frame = requestAnimationFrame(refresh)
  }
  const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
  const mutation = new MutationObserver((records) => {
    // Finder contains the injected bar. Ignore our own size/visibility changes.
    if (records.some((record) => !bar.contains(record.target))) schedule()
  })

  function refresh() {
    frame = null
    if (stopped) return
    // Element Table and Finder share the same scrollable body; custom tables
    // (orders) apply the directive directly to their scrollable root.
    const nextTable = el.matches('.el-table') ? el : el.querySelector('.el-table')
    const nextViewport = nextTable ? nextTable.querySelector('.el-table__body-wrapper') : el
    if (nextViewport !== viewport) {
      if (viewport) viewport.removeEventListener('scroll', fromBottom)
      viewport = nextViewport
      if (viewport) viewport.addEventListener('scroll', fromBottom, { passive: true })
    }
    table = nextTable || el
    if (!viewport || !table.parentNode) {
      bar.remove()
      return
    }
    if (bar.parentNode !== table.parentNode || bar.nextSibling !== table) {
      table.parentNode.insertBefore(bar, table)
    }
    const width = viewport.clientWidth
    const visible = width > 0 && viewport.scrollWidth > width + 1
    bar.style.display = visible ? 'block' : 'none'
    bar.style.width = `${width}px`
    spacer.style.width = `${viewport.scrollWidth}px`
    // Match RTL scrollLeft semantics as well as the normal left-to-right case.
    bar.style.direction = getComputedStyle(viewport).direction
    copyScroll(viewport, bar)

    const targets = [viewport, ...viewport.children]
    if (
      resize &&
      (targets.length !== observed.length || targets.some((node, i) => node !== observed[i]))
    ) {
      resize.disconnect()
      targets.forEach((node) => resize.observe(node))
      observed = targets
    }
  }

  mutation.observe(el, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'style', 'width', 'hidden']
  })
  window.addEventListener('resize', schedule)
  schedule()

  return {
    refresh: schedule,
    destroy() {
      stopped = true
      if (frame != null) cancelAnimationFrame(frame)
      mutation.disconnect()
      if (resize) resize.disconnect()
      window.removeEventListener('resize', schedule)
      if (viewport) viewport.removeEventListener('scroll', fromBottom)
      bar.removeEventListener('scroll', fromTop)
      bar.remove()
    }
  }
}

export default {
  inserted(el, binding, vnode) {
    const state = { enabled: binding.value !== false, active: true, scrollbar: null }
    state.start = () => {
      if (state.enabled && state.active && !state.scrollbar) state.scrollbar = createScrollbar(el)
    }
    state.stop = () => {
      if (state.scrollbar) state.scrollbar.destroy()
      state.scrollbar = null
    }
    state.activate = () => {
      state.active = true
      state.start()
    }
    state.deactivate = () => {
      state.active = false
      state.stop()
    }
    state.vm = vnode.context
    if (state.vm) {
      state.vm.$on('hook:activated', state.activate)
      state.vm.$on('hook:deactivated', state.deactivate)
    }
    instances.set(el, state)
    state.start()
  },
  componentUpdated(el, binding) {
    const state = instances.get(el)
    if (!state) return
    state.enabled = binding.value !== false
    if (!state.enabled) state.stop()
    else {
      state.start()
      if (state.scrollbar) state.scrollbar.refresh()
    }
  },
  unbind(el) {
    const state = instances.get(el)
    if (!state) return
    state.stop()
    if (state.vm) {
      state.vm.$off('hook:activated', state.activate)
      state.vm.$off('hook:deactivated', state.deactivate)
    }
    instances.delete(el)
  }
}
