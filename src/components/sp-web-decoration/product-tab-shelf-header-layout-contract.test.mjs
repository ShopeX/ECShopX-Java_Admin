import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (relativePath) => readFileSync(path.resolve(root, relativePath), 'utf8')

test('product-tab-shelf exposes optional header_layout settings', () => {
  const section = read(
    'src/components/sp-web-decoration/definitions/sections/product-tab-shelf.js'
  )
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')
  const panel = read('src/components/sp-web-decoration/panels/ProductTabShelfPanel.vue')
  const locale = read('src/i18n/locales/zh-CN.json')

  assert.match(section, /header_layout:\s*'stack'/)
  assert.match(schema, /header_layout:\s*field\('enum',\s*'stack'/)
  assert.match(schema, /values:\s*\['stack',\s*'split',\s*'stack-center'\]/)
  assert.match(panel, /header_layout/)
  assert.match(panel, /936301c9\.39c567/)
  assert.match(panel, /936301c9\.e62b6f/)
  assert.match(panel, /936301c9\.e86ddf/)
  assert.match(panel, /936301c9\.906936/)
  assert.match(locale, /"936301c9\.39c567"\s*:\s*"标题与Tab布局"/)
  assert.match(locale, /"936301c9\.e62b6f"\s*:\s*"上下排列"/)
  assert.match(locale, /"936301c9\.e86ddf"\s*:\s*"左右分栏"/)
  assert.match(locale, /"936301c9\.906936"\s*:\s*"上下居中"/)
})
