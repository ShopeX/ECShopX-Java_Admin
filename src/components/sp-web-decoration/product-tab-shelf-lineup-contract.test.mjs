import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (relativePath) => readFileSync(path.resolve(root, relativePath), 'utf8')

test('product-tab-shelf is registered as product series and product-lineup is removed', () => {
  const section = read(
    'src/components/sp-web-decoration/definitions/sections/product-tab-shelf.js'
  )
  const registry = read('src/components/sp-web-decoration/definitions/registry.js')
  const area = read('src/components/sp-web-decoration/definitions/areas/template.js')
  const configPanel = read('src/components/sp-web-decoration/components/ConfigPanel.vue')

  assert.match(section, /type:\s*'product-tab-shelf'/)
  assert.match(section, /产品系列/)
  assert.match(registry, /product-tab-shelf/)
  assert.doesNotMatch(registry, /product-lineup/)
  assert.match(area, /product-tab-shelf/)
  assert.doesNotMatch(area, /product-lineup/)
  assert.match(configPanel, /ProductTabShelfPanel/)
  assert.doesNotMatch(configPanel, /ProductLineupPanel/)
})

test('product-tab panel supports lifestyle card fields', () => {
  const blockPanel = read(
    'src/components/sp-web-decoration/panels/ProductTabBlockPanel.vue'
  )
  const panelState = read('src/components/sp-web-decoration/utils/panelState.js')

  assert.match(blockPanel, /SpImagePicker/)
  assert.match(blockPanel, /image/)
  assert.match(blockPanel, /icon/)
  assert.match(blockPanel, /desc/)
  assert.match(blockPanel, /rating/)
  assert.match(panelState, /image:\s*product\.image/)
  assert.match(panelState, /icon:\s*product\.icon/)
})
