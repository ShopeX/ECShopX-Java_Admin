import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (relativePath) => readFileSync(path.resolve(root, relativePath), 'utf8')

test('main-carousel exposes sync_header_theme and slide header colors', () => {
  const section = read('src/components/sp-web-decoration/definitions/sections/carousel.js')
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')
  const imageBlock = read('src/components/sp-web-decoration/definitions/blocks/image.js')
  const videoBlock = read('src/components/sp-web-decoration/definitions/blocks/video.js')
  const panel = read('src/components/sp-web-decoration/panels/CarouselPanel.vue')
  const imagePanel = read('src/components/sp-web-decoration/panels/ImageBlockPanel.vue')
  const videoPanel = read('src/components/sp-web-decoration/panels/VideoBlockPanel.vue')
  const editor = read('src/components/sp-web-decoration/index.vue')
  const locale = read('src/i18n/locales/zh-CN.json')

  assert.match(section, /sync_header_theme:\s*false/)
  assert.match(schema, /sync_header_theme:\s*field\('boolean',\s*false\)/)
  assert.match(imageBlock, /header_background_color:\s*''/)
  assert.match(imageBlock, /header_text_color:\s*''/)
  assert.match(videoBlock, /header_background_color:\s*''/)
  assert.match(videoBlock, /header_text_color:\s*''/)
  assert.match(panel, /sync_header_theme/)
  assert.match(panel, /5987e78b\.d75c57/)
  assert.match(imagePanel, /header_background_color/)
  assert.match(imagePanel, /header_text_color/)
  assert.match(imagePanel, /syncHeaderTheme/)
  assert.doesNotMatch(imagePanel, /updateSyncHeaderTheme/)
  assert.match(videoPanel, /header_background_color/)
  assert.match(videoPanel, /header_text_color/)
  assert.match(videoPanel, /syncHeaderTheme/)
  assert.doesNotMatch(videoPanel, /updateSyncHeaderTheme/)
  assert.match(editor, /clearOtherSyncHeaderThemes/)
  assert.match(locale, /"5987e78b\.d75c57"\s*:\s*"联动顶部导航"/)
  assert.match(locale, /"94f92572\.ff6e6b"\s*:\s*"导航背景色"/)
  assert.match(locale, /"94f92572\.268b37"\s*:\s*"导航文字色"/)
})
