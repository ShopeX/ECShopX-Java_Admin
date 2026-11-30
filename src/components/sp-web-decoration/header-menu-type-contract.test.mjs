import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (relativePath) => readFileSync(path.resolve(root, relativePath), 'utf8')

test('header exposes desktop menu type settings for drawer/dropdown/mega', () => {
  const section = read('src/components/sp-web-decoration/definitions/sections/header.js')
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')
  const panel = read('src/components/sp-web-decoration/panels/HeaderPanel.vue')
  const locale = read('src/i18n/locales/zh-CN.json')

  assert.match(section, /menu_type_desktop:\s*'drawer'/)
  assert.match(
    schema,
    /menu_type_desktop:\s*field\('enum',\s*'drawer',\s*\{\s*values:\s*\['drawer',\s*'dropdown',\s*'mega'\]/
  )
  assert.match(panel, /menu_type_desktop/)
  assert.match(panel, /label="drawer"/)
  assert.match(panel, /label="dropdown"/)
  assert.match(panel, /label="mega"/)
  assert.match(locale, /"9eb4229d\.6ba91e"\s*:\s*"桌面菜单模式"/)
  assert.match(locale, /"9eb4229d\.7ddd9d"\s*:\s*"横向平铺"/)
})

test('header exposes sticky_header_type none/always in panel and schema', () => {
  const section = read('src/components/sp-web-decoration/definitions/sections/header.js')
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')
  const panel = read('src/components/sp-web-decoration/panels/HeaderPanel.vue')
  const locale = read('src/i18n/locales/zh-CN.json')

  assert.match(section, /sticky_header_type:\s*'none'/)
  assert.match(
    schema,
    /sticky_header_type:\s*field\('enum',\s*'none',\s*\{\s*values:\s*\['none',\s*'always'\]/
  )
  assert.match(panel, /sticky_header_type/)
  assert.match(panel, /label="none"/)
  assert.match(panel, /label="always"/)
  assert.match(locale, /"9eb4229d\.ba2765"\s*:\s*"导航吸顶"/)
  assert.match(locale, /"9eb4229d\.0c1d6f"\s*:\s*"不吸顶"/)
  assert.match(locale, /"9eb4229d\.2ea76e"\s*:\s*"吸顶"/)
})

test('header exposes custom background_color and text_color pickers', () => {
  const section = read('src/components/sp-web-decoration/definitions/sections/header.js')
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')
  const panel = read('src/components/sp-web-decoration/panels/HeaderPanel.vue')
  const appearance = read('src/components/sp-web-decoration/panels/SectionAppearancePanel.vue')
  const locale = read('src/i18n/locales/zh-CN.json')

  assert.match(section, /background_color:\s*'#ffffff'/)
  assert.match(section, /text_color:\s*'#191A1D'/)
  assert.match(schema, /background_color:\s*field\('string',\s*'#ffffff'\)/)
  assert.match(schema, /text_color:\s*field\('string',\s*'#191A1D'\)/)
  assert.match(panel, /background_color/)
  assert.match(panel, /text_color/)
  assert.match(panel, /el-color-picker/)
  assert.match(panel, /:show-color-scheme="false"/)
  assert.match(appearance, /showColorScheme/)
  assert.match(locale, /"9eb4229d\.4573a7"\s*:\s*"背景颜色"/)
  assert.match(locale, /"9eb4229d\.7ec907"\s*:\s*"文字颜色"/)
})
