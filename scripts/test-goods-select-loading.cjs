const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const test = require('node:test')

const script = readFileSync(require('node:path').join(__dirname, '../src/components/goodsSelect/index.vue'), 'utf8')
  .split('<script>')[1].split('</script>')[0]
  .replace(/^import .*$/gm, '')
  .replace('export default', 'return')

function setup(api = {}) {
  const component = new Function('StoreFilter', 'GOOD_CATEGORY_MAP', 'getItemsList',
    'getDistributorItems', 'getShippingTemplatesList', script)(
    {}, {}, api.items, api.items, api.shipping
  )
  const vm = {
    getStatus: true, loading: false, params: {}, select_branch_value: [],
    select_category_value: [], relItemsIds: [],
    VERSION_STANDARD: () => false, VERSION_PLATFORM: () => true,
    toggleSelection() {}, getCurrencyInfo() {}, getGoodsBranchList() {}, getCategory() {},
  }
  for (const [key, method] of Object.entries(component.methods)) vm[key] = method.bind(vm)
  vm.getCurrencyInfo = vm.getGoodsBranchList = vm.getCategory = async () => {}
  return vm
}

test('opening twice with unchanged getStatus reloads goods and settles loading', async () => {
  let calls = 0
  const vm = setup({
    shipping: async () => ({ data: { data: { list: [] } } }),
    items: async () => { calls++; return { data: { data: { list: [], total_count: 0 } } } },
  })
  await vm.onOpen()
  await vm.onOpen()
  assert.equal(calls, 2)
  assert.equal(vm.loading, false)
})

test('shipping metadata does not control the goods loading mask', async () => {
  const vm = setup({ shipping: async () => ({ data: { data: { list: [] } } }) })
  await vm.getShippingTemplatesList()
  assert.equal(vm.loading, false)
})

test('failed goods request releases loading and the next attempt can succeed', async () => {
  let fail = true
  const vm = setup({ items: async () => {
    if (fail) throw new Error('network unavailable')
    return { data: { data: { list: [{ itemId: 1 }], total_count: 1 } } }
  } })
  await vm.getNewsList()
  assert.equal(vm.loading, false)
  fail = false
  await vm.getNewsList()
  assert.equal(vm.loading, false)
  assert.equal(vm.itemsData[0].itemId, 1)
})

test('shop-specific goods failures also release the loading mask', async () => {
  const vm = setup({ items: async () => { throw new Error('shop unavailable') } })
  vm.VERSION_PLATFORM = () => false
  vm.params.distributor_id = 12
  await vm.getNewsList()
  assert.equal(vm.loading, false)
})

test('shipping metadata failure does not prevent opening the goods list', async () => {
  const vm = setup({
    shipping: async () => { throw new Error('metadata unavailable') },
    items: async () => ({ data: { data: { list: [{ itemId: 42 }], total_count: 1 } } }),
  })
  await vm.onOpen()
  assert.equal(vm.loading, false)
  assert.equal(vm.itemsData[0].itemId, 42)
})
