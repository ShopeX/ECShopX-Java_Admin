import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// Exercise the SFC options without requiring a browser or a Vue build.
function loadComponent(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8')
  const script = source
    .match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace(/^import .+$/gm, '')
    .replace('export default', 'return')
  return new Function(...Object.keys(dependencies), script)(...Object.values(dependencies))
}

const editor = loadComponent('./crowd_marking_editor.vue', { CompForm: {}, CompTagsMore: {} })
const form = loadComponent('./components/CompForm.vue', {
  h: (tag, data, children) => ({ tag, data, children })
})

function instance(component, props = {}) {
  const context = { ...component.data(), ...props }
  for (const [name, method] of Object.entries(component.methods)) {
    context[name] = method.bind(context)
  }
  context.$set = (target, key, value) => {
    target[key] = value
  }
  return context
}

function rule(params, totalCondition = false) {
  const config = { type: 'orderItem', condition_type: 'number_items', lebel: 'Goods' }
  return {
    structure: [{ type: 'order', sub: [config], total_condition: totalCondition ? [config] : [] }],
    condition: [
      {
        type: 'order',
        sub: [{ ...config, params: totalCondition ? [] : params }],
        total_condition: totalCondition ? [{ ...config, params }] : []
      }
    ]
  }
}

test('rule detail displays API goods names and pictures without nesting goods in item_id', () => {
  const goods = {
    item_id: 10627,
    item_name: 'Selected product',
    pics: ['https://example.com/goods.jpg']
  }
  const input = rule([goods])
  const page = instance(editor, { characteristicCategories: input.structure })
  page.fillConditionData(input.condition)
  assert.equal(page.formItems[0].value[0].item_id, 10627)
  const field = instance(form, { conditionType: 'number_items', disabled: true })
  field.syncValue(page.formItems[0].value)
  assert.equal(field.selectedGoods[0].item_name, 'Selected product')
  assert.equal(field.selectedGoods[0].image, 'https://example.com/goods.jpg')
  const output = JSON.stringify(field.renderSelectedGoodsList())
  assert.ok(output.includes('Selected product'))
  assert.ok(output.includes('https://example.com/goods.jpg'))
  assert.ok(!output.includes('[object Object]'))
  assert.equal(page.buildConditionsData()[0].sub[0].params[0], 10627)
  assert.deepEqual(input.condition[0].sub[0].params, [goods])
})

test('category-level goods conditions also preserve objects and serialize scalar IDs', () => {
  const input = rule([{ item_id: 8238, item_name: 'Category product', pics: [] }], true)
  const page = instance(editor, { characteristicCategories: input.structure })
  page.fillConditionData(input.condition)
  assert.equal(page.totalConditions.order[0].value[0].item_name, 'Category product')
  assert.deepEqual(page.buildConditionsData()[0].total_condition[0].params, [8238])
})

test('legacy IDs fetch goods details using scalar IDs and display the returned image', async () => {
  const input = rule([10627, '8238'])
  const page = instance(editor, { characteristicCategories: input.structure })
  page.fillConditionData(input.condition)
  const requests = []
  const field = instance(form, {
    conditionType: 'number_items',
    $api: {
      goods: {
        getItemsList: async (params) => {
          requests.push(params)
          return {
            list: [
              {
                item_id: 10627,
                item_name: 'Legacy product',
                pics: ['https://example.com/legacy.jpg']
              },
              { item_id: 8238, item_name: 'Other product', image: 'https://example.com/other.jpg' }
            ]
          }
        }
      }
    }
  })
  field.syncValue(page.formItems[0].value)
  await new Promise(setImmediate)
  assert.deepEqual(requests[0].item_id, [10627, '8238'])
  assert.equal(field.selectedGoods[0].item_name, 'Legacy product')
  assert.equal(field.selectedGoods[0].image, 'https://example.com/legacy.jpg')
  assert.equal(field.selectedGoods[1].item_name, 'Other product')
  assert.deepEqual(page.buildConditionsData()[0].sub[0].params, [10627, '8238'])
})

for (const [name, media] of [
  ['pics array', { pics: ['https://example.com/image.jpg'] }],
  ['JSON pics', { pics: '["https://example.com/image.jpg"]' }],
  ['URL pics', { pics: 'https://example.com/image.jpg' }],
  ['image takes precedence', { image: 'https://example.com/image.jpg', pics: ['other.jpg'] }]
]) {
  test(`detail displays ${name} without an unnecessary lookup`, () => {
    const field = instance(form, { conditionType: 'number_items' })
    field.syncValue([{ item_id: 10627, item_name: 'Product', ...media }])
    assert.equal(field.selectedGoods[0].image, 'https://example.com/image.jpg')
    assert.equal(field.enrichingGoods, false)
  })
}

test('save and audience preview send scalar IDs for mixed object and legacy detail data', async () => {
  const input = rule([{ item_id: 10627, item_name: 'Product' }, '8238'])
  const requests = {}
  const page = instance(editor, {
    characteristicCategories: input.structure,
    isEditMode: true,
    rulesName: 'Test audience',
    selectedTags: [{ tag_id: 12 }],
    $api: {
      member: {
        getSegmentRulePreview: async (params) => {
          requests.preview = params
          return { matched_count: 3 }
        },
        saveSegmentRule: async (params) => {
          requests.save = params
        }
      }
    },
    $message: { success() {} },
    $t: (key) => key,
    refresh() {},
    $router: { go() {} }
  })
  page.fillConditionData(input.condition)
  await page.onSearchChange()
  await page.handleSave()
  assert.deepEqual(requests.preview.condition[0].sub[0].params, [10627, '8238'])
  assert.deepEqual(JSON.parse(requests.save.condition)[0].sub[0].params, [10627, '8238'])
  assert.equal(page.estimateCount, 3)
})

test('missing goods details retain scalar IDs and render a usable fallback', async () => {
  const input = rule([10627])
  const page = instance(editor, { characteristicCategories: input.structure })
  page.fillConditionData(input.condition)
  const field = instance(form, {
    conditionType: 'number_items',
    disabled: true,
    $api: { goods: { getItemsList: async () => ({ list: [] }) } }
  })
  field.syncValue(page.formItems[0].value)
  await new Promise(setImmediate)
  const output = JSON.stringify(field.renderSelectedGoodsList())
  assert.ok(output.includes('ID: 10627'))
  assert.ok(!output.includes('[object Object]'))
})

test('empty goods conditions round-trip without lookup or display entries', () => {
  const input = rule([])
  const page = instance(editor, { characteristicCategories: input.structure })
  page.fillConditionData(input.condition)
  const field = instance(form, { conditionType: 'number_items' })
  field.syncValue(page.formItems[0].value)
  assert.equal(field.renderSelectedGoodsList(), null)
  assert.deepEqual(page.buildConditionsData()[0].sub[0].params, [])
})
