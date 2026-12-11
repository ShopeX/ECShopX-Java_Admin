import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (relativePath) => readFileSync(path.resolve(root, relativePath), 'utf8')

test('gallery section definition matches the schema contract', () => {
  const section = read('src/components/sp-web-decoration/definitions/sections/gallery.js')
  const schema = read('src/components/sp-web-decoration/definitions/schema.js')

  assert.match(section, /type:\s*'gallery'/)
  assert.match(section, /scope:\s*'template'/)
  assert.match(section, /header_alignment:\s*'left'/)
  assert.match(section, /padding_top:\s*'m'/)
  assert.match(section, /padding_bottom:\s*'m'/)
  assert.match(section, /defaultBlocks:\s*\[\s*\{\s*type:\s*'gallery-item'\s*\}\s*\]/)
  assert.match(section, /allowed:\s*\['gallery-item'\]/)
  assert.match(section, /sortable:\s*true/)
  assert.match(section, /removable:\s*true/)

  assert.match(schema, /\n  'gallery':\s*\{/)
  assert.match(schema, /header_alignment:\s*field\('enum',\s*'left',\s*\{\s*values:\s*\['left',\s*'center',\s*'right'\]\s*\}\)/)
  assert.match(schema, /'gallery-item':\s*\{/)
  assert.match(
    schema,
    /media_type:\s*field\('enum',\s*'image',\s*\{\s*values:\s*\['image',\s*'video'\]\s*\}\)/
  )
  assert.match(
    schema,
    /media_side:\s*field\('enum',\s*'left',\s*\{\s*values:\s*\['left',\s*'right'\]\s*\}\)/
  )
})

test('gallery block keeps image, video and copy fields', () => {
  const block = read('src/components/sp-web-decoration/definitions/blocks/gallery-item.js')

  assert.match(block, /type:\s*'gallery-item'/)
  assert.match(block, /media_type:\s*'image'/)
  assert.match(block, /media_side:\s*'left'/)
  assert.match(block, /content_alignment:\s*'left'/)
  assert.match(block, /image:\s*''/)
  assert.match(block, /video_url:\s*''/)
  assert.match(block, /poster_url:\s*''/)
  assert.match(block, /tag:\s*i18nValue\(/)
  assert.match(block, /title:\s*''/)
  assert.match(block, /description:\s*''/)
})

test('gallery is registered for the template area and has editor panels', () => {
  const registry = read('src/components/sp-web-decoration/definitions/registry.js')
  const areas = read('src/components/sp-web-decoration/definitions/areas/template.js')
  const configPanel = read('src/components/sp-web-decoration/components/ConfigPanel.vue')
  const sectionPanel = read('src/components/sp-web-decoration/panels/GalleryPanel.vue')
  const blockPanel = read('src/components/sp-web-decoration/panels/GalleryItemPanel.vue')

  assert.match(registry, /import gallerySection from '\.\/sections\/gallery\.js'/)
  assert.match(registry, /\[gallerySection\.type\]: gallerySection/)
  assert.match(registry, /import galleryItemBlock from '\.\/blocks\/gallery-item\.js'/)
  assert.match(registry, /\[galleryItemBlock\.type\]: galleryItemBlock/)
  assert.match(areas, /'gallery'/)

  assert.match(configPanel, /import GalleryPanel from '\.\.\/panels\/GalleryPanel\.vue'/)
  assert.match(configPanel, /'gallery': GalleryPanel/)
  assert.match(
    configPanel,
    /import GalleryItemPanel from '\.\.\/panels\/GalleryItemPanel\.vue'/
  )
  assert.match(configPanel, /'gallery-item': GalleryItemPanel/)

  assert.match(sectionPanel, /normalizeTypedSectionSettings\('gallery'/)
  assert.match(sectionPanel, /updateField\('header_alignment', \$event\)/)
  assert.match(sectionPanel, /<SectionAppearancePanel :value="settings" @change="updateField" \/>/)
  assert.match(blockPanel, /normalizeTypedBlockSettings\('gallery-item'/)
  assert.match(blockPanel, /updateField\('media_type', \$event\)/)
  assert.match(blockPanel, /updateField\('media_side', \$event\)/)
  assert.match(blockPanel, /updateField\('content_alignment', \$event\)/)
  assert.match(blockPanel, /VideoPicker/)
  assert.match(blockPanel, /SpImagePicker/)
  assert.match(blockPanel, /v-else/)
  assert.match(blockPanel, /v-if="settings.media_type !== 'video'"/)
})

test('gallery settings are normalized before hitting the DSL', () => {
  const panelState = read('src/components/sp-web-decoration/utils/panelState.js')

  assert.match(panelState, /normalizeGallerySettings/)
  assert.match(panelState, /\[\s*'image',\s*'video'\s*\]/)
  assert.match(panelState, /\[\s*'left',\s*'right'\s*\]/)
  assert.match(panelState, /header_alignment/)
})

test('gallery editor labels exist in every locale file', () => {
  const locales = ['zh-CN', 'zh-TW', 'en', 'ar', 'ja', 'ru', 'ko']
  const keys = [
    'b8901bb9.9c4bf0',
    '884fd4c5.b789a4',
    '884fd4c5.4c519e',
    'f4de69dd.e6fcce',
    'f4de69dd.20def7',
    'f4de69dd.7fcf42',
    'f4de69dd.8d968e',
    'f4de69dd.39a2cb',
    'f4de69dd.de2a77',
    'f4de69dd.32c65d',
    'f4de69dd.58378f',
    'f4de69dd.641cfa',
    'f4de69dd.32651e'
  ]

  locales.forEach((locale) => {
    const source = read(`src/i18n/locales/${locale}.json`)
    keys.forEach((key) => {
      assert.match(
        source,
        new RegExp(`"${key.replace('.', '\\.')}"\\s*:\\s*"`),
        `${locale} missing ${key}`
      )
    })
  })
})
