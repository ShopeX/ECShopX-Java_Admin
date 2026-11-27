import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (relativePath) => readFileSync(path.resolve(root, relativePath), 'utf8')

test('thumb-hero-carousel section and block keep optional groups contract', () => {
  const section = read(
    'src/components/sp-web-decoration/definitions/sections/thumb-hero-carousel.js'
  )
  const block = read('src/components/sp-web-decoration/definitions/blocks/thumb-hero-slide.js')
  const registry = read('src/components/sp-web-decoration/definitions/registry.js')
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')
  const area = read('src/components/sp-web-decoration/definitions/areas/template.js')

  assert.match(section, /type:\s*'thumb-hero-carousel'/)
  assert.match(section, /groups:\s*\[\]/)
  assert.match(section, /active_color/)
  assert.match(section, /enable_auto_play/)
  assert.match(section, /thumb-hero-slide/)
  assert.match(block, /type:\s*'thumb-hero-slide'/)
  assert.match(block, /group_id/)
  assert.match(block, /content_layout:\s*'left'/)
  assert.match(block, /overlay_color/)
  assert.match(block, /active_caption/)
  assert.match(registry, /thumb-hero-carousel/)
  assert.match(registry, /thumb-hero-slide/)
  assert.match(schema, /'thumb-hero-carousel'/)
  assert.match(schema, /'thumb-hero-slide'/)
  assert.match(schema, /content_layout:\s*field\('enum',\s*'left'/)
  assert.match(area, /thumb-hero-carousel/)
})

test('thumb-hero panels expose optional groups and clearable color controls', () => {
  const sectionPanel = read(
    'src/components/sp-web-decoration/panels/ThumbHeroCarouselPanel.vue'
  )
  const blockPanel = read(
    'src/components/sp-web-decoration/panels/ThumbHeroSlideBlockPanel.vue'
  )
  const configPanel = read('src/components/sp-web-decoration/components/ConfigPanel.vue')

  assert.match(sectionPanel, /groups|addGroup|removeGroup/)
  assert.match(sectionPanel, /active_color/)
  assert.match(sectionPanel, /el-color-picker/)
  assert.match(sectionPanel, /SectionAppearancePanel/)
  assert.match(blockPanel, /group_id|groupOptions/)
  assert.match(blockPanel, /content_layout/)
  assert.match(blockPanel, /label="left"/)
  assert.match(blockPanel, /label="center"/)
  assert.match(blockPanel, /label="right"/)
  assert.match(blockPanel, /overlay_color/)
  assert.doesNotMatch(blockPanel, /content_x|拖拽定位|positionCanvas/)
  assert.match(blockPanel, /SpRichTextEditor/)
  assert.match(blockPanel, /SpImagePicker/)
  assert.match(blockPanel, /CompPickerLink/)
  assert.match(configPanel, /ThumbHeroCarouselPanel/)
  assert.match(configPanel, /ThumbHeroSlideBlockPanel/)
  assert.match(configPanel, /thumb-hero-carousel/)
  assert.match(configPanel, /thumb-hero-slide/)
})

test('thumb-hero i18n keys exist in zh-CN locale', () => {
  const locale = read('src/i18n/locales/zh-CN.json')
  assert.match(locale, /"152e1267\.e81201"\s*:\s*"缩略图轮播"/)
  assert.match(locale, /"df614388\.3db933"\s*:\s*"轮播项"/)
  assert.match(locale, /"946947a3\.2be7ee"/)
  assert.match(locale, /"00cd6974\.26d0d9"/)
  assert.match(locale, /"00cd6974\.60e228"\s*:\s*"内容布局"/)
  assert.match(locale, /"1abcb769\.230165"\s*:\s*"图片滚动"/)
})
