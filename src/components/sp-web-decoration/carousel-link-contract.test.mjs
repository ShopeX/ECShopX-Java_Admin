import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const source = readFileSync(new URL('./definitions/schema.js', import.meta.url), 'utf8')
const { createDecorationSchema, toDefaultSettings, getBlockFields } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`
)

test('exported carousel image schema includes the link picker contract', () => {
  const schema = createDecorationSchema()
  assert.deepEqual(schema.blocks.image.link, {
    type: 'object',
    default: { linkType: 0, linkUrl: '', linkPage: '', id: '', title: '' }
  })
  assert.deepEqual(
    toDefaultSettings(getBlockFields('image')).link,
    schema.blocks.image.link.default
  )
})

test('carousel link defaults are independent between images and schema exports', () => {
  const first = toDefaultSettings(getBlockFields('image'))
  first.link.id = '123'
  assert.equal(toDefaultSettings(getBlockFields('image')).link.id, '')
  const schema = createDecorationSchema()
  schema.blocks.image.link.default.linkUrl = 'https://example.test'
  assert.equal(createDecorationSchema().blocks.image.link.default.linkUrl, '')
})
