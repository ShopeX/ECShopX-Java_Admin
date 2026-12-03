<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  ECX-11182 / 11184 / 11186 — 库存规则设置（标准版 B2C，Figma 库存规则）
-->
<template>
  <SpPage>
    <template v-if="!VERSION_STANDARD()">
      <el-alert title="库存规则设置仅适用于标准版（B2C）" type="info" :closable="false" show-icon />
    </template>
    <template v-else>
      <div class="inventory-rule-page">
        <div class="page-head">
          <h2 class="page-title">库存规则设置</h2>
          <p class="page-desc">按销售渠道配置可用库存来源，并设置库存扣减的使用顺序。</p>
        </div>

        <div class="mb-5">
          <h3 class="m-0 text-xl font-medium leading-6 text-[#303133]">全局默认配置</h3>
          <ul class="mt-2 list-disc space-y-1 pl-5 text-sm leading-[22px] text-[#606266]">
            <li>至少选择一种库存来源；同时勾选门店和仓库时，必须指定扣减优先级。</li>
            <li>
              仅勾选门店库存时，门店缺货即使仓库有货也无法销售；需合并销售请同时勾选仓库库存。
            </li>
            <li>门店库存为线下必选项，不可关闭；扣减顺序固定为门店→仓库，不可调整。</li>
            <li>本配置为全局基线，修改后所有未单独配置的门店商品同步生效。</li>
          </ul>
          <h3 class="m-0 mt-4 text-xl font-medium leading-6 text-[#303133]">按店铺/商品配置</h3>
          <ul class="mt-2 list-disc space-y-1 pl-5 text-sm leading-[22px] text-[#606266]">
            <li>本规则优先级高于全局配置，保存后仅对选中的门店和商品生效。</li>
            <li>一个商品只能归属一个库存规则，已配置的商品不可重复添加。</li>
            <li>
              自提商品必须配置门店库存。若仅配置仓库库存，即使店铺开启自提，顾客下单选择自提也会被拦截。
            </li>
            <li>删除规则后，该商品恢复按全局默认配置执行。</li>
          </ul>
        </div>

        <el-tabs v-model="activeTab" class="rule-tabs">
          <el-tab-pane label="全局默认配置" name="global">
            <div v-loading="globalLoading" class="global-tab-body">
              <el-card class="source-card" shadow="never">
                <div slot="header" class="source-card__header">
                  <span class="source-card__title">线上渠道</span>
                  <span class="source-card__subtitle">适用于商城、小程序等线上销售订单</span>
                </div>
                <el-form label-width="160px" class="channel-form">
                  <el-form-item label="可用库存来源">
                    <div class="source-options">
                      <el-checkbox v-model="globalForm.online.use_store" class="source-checkbox"
                        >门店库存</el-checkbox
                      >
                      <el-checkbox v-model="globalForm.online.use_warehouse" class="source-checkbox"
                        >仓库库存</el-checkbox
                      >
                    </div>
                  </el-form-item>
                  <el-form-item
                    v-if="onlineAnyEnabled"
                    label="使用优先级"
                    class="form-item--label-top"
                  >
                    <div class="priority-block">
                      <p class="priority-tip">数字越小，优先级越高；仅对已勾选的库存来源排序。</p>
                      <SpTable
                        :data="onlinePriorityRows"
                        :columns="priorityTableColumns"
                        :show-pager="false"
                        row-key="key"
                        class="rule-table"
                      />
                    </div>
                  </el-form-item>
                </el-form>
              </el-card>

              <el-card class="source-card" shadow="never">
                <div slot="header" class="source-card__header">
                  <span class="source-card__title">线下渠道</span>
                  <span class="source-card__subtitle">适用于门店收银等线下销售订单</span>
                </div>
                <el-form label-width="160px" class="channel-form">
                  <el-form-item label="可用库存来源">
                    <div class="source-options">
                      <el-checkbox
                        v-model="globalForm.offline.use_store"
                        class="source-checkbox"
                        disabled
                        >门店库存</el-checkbox
                      >
                      <el-checkbox
                        v-model="globalForm.offline.use_warehouse"
                        class="source-checkbox"
                        >仓库库存</el-checkbox
                      >
                    </div>
                  </el-form-item>
                </el-form>
              </el-card>

              <div class="form-footer">
                <el-button
                  type="primary"
                  class="save-btn"
                  :loading="globalSaving"
                  @click="saveGlobal"
                  >保存设置</el-button
                >
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="按店铺&商品配置" name="override" lazy>
            <div class="override-toolbar">
              <el-button type="primary" size="small" @click="openRuleDialog()">添加规则</el-button>
            </div>

            <SpTable
              ref="overrideTable"
              class="mt-4 data-table"
              url="/goods/inventory-rule/override/list"
              row-key="rule_id"
              selection-mode="multiple"
              :page-size="10"
              :page-sizes="[10, 20, 50]"
              :params="overrideTableParams"
              :hooks="overrideTableHooks"
              :columns="overrideTableColumns"
            />
          </el-tab-pane>
        </el-tabs>
      </div>

      <SpDialogPlus
        class="rule-form-dialog"
        :is-show="ruleDialogVisible"
        :value="{ title: ruleDialogTitle }"
        width="720px"
        :button-cancel="{ text: '取消' }"
        :button-confirm="{ text: '保存规则' }"
        @close="onRuleDialogClose"
        @confirm="onRuleDialogConfirm"
      >
        <template slot="body">
        <el-form ref="ruleFormRef" :model="ruleForm" :rules="ruleRules" label-width="130px">
          <el-form-item label="规则名称" prop="rule_name">
            <el-input v-model="ruleForm.rule_name" placeholder="请输入规则名称" maxlength="64" />
          </el-form-item>
          <el-form-item label="适用门店" prop="distributor_ids">
            <SpSelectShop
              ref="shopSelect"
              v-model="ruleForm.distributor_ids"
              multiple
              clearable
              class="w-full"
              placeholder="请选择适用门店，可多选"
              :query-params="shopPickerQueryParams"
              @change="onDistributorChange"
            />
            <p class="field-tip">仅对选中的门店生效；未配置的门店按全局默认规则读取。</p>
          </el-form-item>
          <el-form-item label="适用商品" prop="goods_scope">
            <el-radio-group v-model="ruleForm.goods_scope" @change="onGoodsScopeChange">
              <el-radio label="all">全部商品</el-radio>
              <el-radio label="custom">指定商品</el-radio>
            </el-radio-group>
            <div v-if="ruleForm.goods_scope === 'custom'" class="mt-2">
              <el-button size="small" type="primary" plain @click="openGoodsSelect"
                >选择商品</el-button
              >
              <span v-if="ruleForm.goods_ids.length" class="ml-2 muted"
                >已选 {{ ruleForm.goods_ids.length }} 个</span
              >
            </div>
            <p class="field-tip">仅对选中的商品生效；未配置的商品按全局默认规则读取。</p>
          </el-form-item>

          <div class="form-section-title">线上渠道库存规则</div>
          <el-form-item label="可售库存来源" required>
            <el-checkbox v-model="ruleForm.online.use_store">门店库存</el-checkbox>
            <el-checkbox v-model="ruleForm.online.use_warehouse" class="ml-4">仓库库存</el-checkbox>
          </el-form-item>
          <el-form-item v-if="ruleOnlineBoth" label="库存扣减顺序" prop="online.priority">
            <el-select v-model="ruleForm.online.priority" placeholder="请选择">
              <el-option label="优先扣减门店库存" value="store_first" />
              <el-option label="优先扣减仓库库存" value="warehouse_first" />
            </el-select>
            <p class="field-tip">优先扣减已选中的库存；不足时再扣减另一来源。</p>
          </el-form-item>

          <div class="form-section-title">线下渠道库存规则</div>
          <el-form-item label="可售库存来源" required>
            <el-checkbox :value="true" disabled>门店库存</el-checkbox>
            <el-checkbox v-model="ruleForm.offline.use_warehouse" class="ml-4"
              >仓库库存</el-checkbox
            >
          </el-form-item>
        </el-form>
        </template>
      </SpDialogPlus>

      <SpDialogPlus
        :is-show="storesDialogVisible"
        :value="{ title: '参与门店' }"
        width="800px"
        :button-confirm="{ visible: false }"
        :button-cancel="{ text: '关闭' }"
        @close="closeStoresDialog"
      >
        <template slot="body">
          <div class="dialog-toolbar">
            <el-button
              size="small"
              type="danger"
              plain
              :disabled="!storesSelected.length"
              :loading="storesRemoving"
              @click="removeSelectedStores"
              >批量移除</el-button
            >
          </div>
          <SpTable
            v-if="storesDialogVisible && storesDialogRow"
            ref="storesTable"
            url="/goods/inventory-rule/override/distributors"
            row-key="distributor_id"
            selection-mode="multiple"
            reserve-selection
            :selected-rows.sync="storesSelected"
            :params="storesDialogParams"
            :columns="storesDialogColumns"
            :page-size="20"
            :page-sizes="[10, 20, 50]"
            max-height="400"
          />
        </template>
      </SpDialogPlus>

      <SpDialogPlus
        :is-show="productsDialogVisible"
        :value="{ title: '适用商品' }"
        width="880px"
        :button-confirm="{ visible: false }"
        :button-cancel="{ text: '关闭' }"
        @close="closeProductsDialog"
      >
        <template slot="body">
          <el-form :inline="true" size="small" class="mb-2" @submit.native.prevent>
            <el-form-item label="商品名称">
              <el-input v-model="productFilter.item_name" clearable placeholder="请输入商品名称" />
            </el-form-item>
            <el-form-item label="商品编码">
              <el-input v-model="productFilter.goods_bn" clearable placeholder="请输入商品编码" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="refreshProductsDialog">查询</el-button>
            </el-form-item>
            <el-form-item>
              <el-button
                size="small"
                type="danger"
                plain
                :disabled="!productsSelected.length || !!(productsDialogRow && productsDialogRow.is_all_items)"
                :loading="productsRemoving"
                @click="removeSelectedGoods"
                >批量移除</el-button
              >
            </el-form-item>
          </el-form>
          <SpTable
            v-if="productsDialogVisible && productsDialogRow"
            ref="productsTable"
            url="/goods/inventory-rule/override/items"
            row-key="goods_id"
            selection-mode="multiple"
            reserve-selection
            :selected-rows.sync="productsSelected"
            :params="productsDialogParams"
            :hooks="productsDialogHooks"
            :columns="productsDialogColumns"
            :page-size="20"
            :page-sizes="[10, 20, 50]"
            max-height="400"
          />
        </template>
      </SpDialogPlus>
    </template>
  </SpPage>
</template>

<script>
import { VERSION_STANDARD } from '@/utils'
import SpTable from '@/components/sp-table'
import SpDialogPlus from '@/components/sp-dialog-plus/main.vue'
import { GoodsPicker } from '@/components/sp-picker-plus'

const SOURCE_LABEL = { store: '门店库存', warehouse: '仓库库存' }

function defaultGlobalForm() {
  return {
    version: null,
    online: {
      use_store: true,
      use_warehouse: false,
      source_order: ['store']
    },
    offline: {
      use_store: true,
      use_warehouse: false,
      source_order: ['store']
    }
  }
}

function defaultRuleForm() {
  return {
    rule_id: null,
    config_version: null,
    rule_name: '',
    distributor_ids: [],
    goods_scope: 'custom',
    goods_ids: [],
    online: { use_store: true, use_warehouse: false, priority: 'store_first' },
    offline: { use_store: true, use_warehouse: false }
  }
}

function priorityToSourceOrder(priority, useStore, useWarehouse) {
  if (!useStore && !useWarehouse) return []
  if (!useStore) return ['warehouse']
  if (!useWarehouse) return ['store']
  return priority === 'warehouse_first' ? ['warehouse', 'store'] : ['store', 'warehouse']
}

function sourceOrderToPriority(order) {
  if (!order?.length) return 'store_first'
  return order[0] === 'warehouse' ? 'warehouse_first' : 'store_first'
}

function apiErrorPayload(error) {
  return error?.response?.data || error || {}
}

function readApiError(error, fallback) {
  const payload = apiErrorPayload(error)
  const nested = payload.data && typeof payload.data === 'object' ? payload.data : {}
  const message =
    (typeof nested.message === 'string' && nested.message) ||
    (typeof nested.error === 'string' && nested.error) ||
    (typeof payload.message === 'string' && payload.message) ||
    (typeof payload.msg === 'string' && payload.msg) ||
    ''
  return message || fallback
}

function readApiCode(error) {
  const payload = apiErrorPayload(error)
  const nested = payload.data && typeof payload.data === 'object' ? payload.data : {}
  return nested.code || payload.code || ''
}

function isFlatGlobalRule(data) {
  return data && typeof data.online_store_enabled === 'boolean'
}

function channelSummaryFromFlat(prefix, row) {
  if (!row) return '-'
  const useStore = row[`${prefix}_store_enabled`]
  const useWarehouse = row[`${prefix}_warehouse_enabled`]
  const parts = []
  if (useStore) parts.push('门店库存')
  if (useWarehouse) parts.push('仓库库存')
  let text = parts.join(' & ')
  const priority = row[`${prefix}_priority`]
  if (parts.length === 2 && priority) {
    text += priority === 'warehouse_first' ? '（仓库优先）' : '（门店优先）'
  }
  return text || '-'
}

export default {
  name: 'InventorySourceRuleSettings',
  components: { SpTable, SpDialogPlus },
  data() {
    return {
      activeTab: 'global',
      globalLoading: false,
      globalSaving: false,
      globalForm: defaultGlobalForm(),
      shopPickerQueryParams: {
        is_valid: 'cloud_all',
        show_distributor_self: 1
      },
      ruleDialogVisible: false,
      ruleForm: defaultRuleForm(),
      ruleRules: {
        rule_name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
        distributor_ids: [
          { type: 'array', required: true, min: 1, message: '请选择门店', trigger: 'change' }
        ],
        goods_scope: [{ required: true, message: '请选择适用商品范围', trigger: 'change' }]
      },
      storesDialogVisible: false,
      storesDialogRow: null,
      storesSelected: [],
      storesRemoving: false,
      productsDialogVisible: false,
      productsDialogRow: null,
      productsSelected: [],
      productsRemoving: false,
      productFilter: { item_name: '', goods_bn: '' }
    }
  },
  computed: {
    onlineBothEnabled() {
      return this.globalForm.online.use_store && this.globalForm.online.use_warehouse
    },
    // 只要勾选了任一来源，就展示优先级列表（列表中只出现已勾选的来源）
    onlineAnyEnabled() {
      return this.globalForm.online.use_store || this.globalForm.online.use_warehouse
    },
    onlinePriorityRows() {
      return this.buildPriorityRows(this.globalForm.online.source_order)
    },
    ruleDialogTitle() {
      return this.ruleForm.rule_id ? '编辑库存规则' : '添加库存规则'
    },
    ruleOnlineBoth() {
      return this.ruleForm.online.use_store && this.ruleForm.online.use_warehouse
    },
    storesDialogParams() {
      const row = this.storesDialogRow
      return row?.rule_id ? { rule_id: row.rule_id } : {}
    },
    productsDialogParams() {
      const row = this.productsDialogRow
      return row?.rule_id ? { rule_id: row.rule_id } : {}
    },
    productsDialogHooks() {
      const vm = this
      return {
        beforeSearch(params) {
          const next = { ...params }
          const itemName = (vm.productFilter.item_name || '').trim()
          const goodsBn = (vm.productFilter.goods_bn || '').trim()
          if (itemName) next.item_name = itemName
          if (goodsBn) next.goods_bn = goodsBn
          return next
        }
      }
    },
    overrideTableParams() {
      return {}
    },
    overrideTableHooks() {
      const vm = this
      return {
        afterSearch(response) {
          const payload = response?.data?.data || {}
          const source = payload.list || payload.rows || []
          const rows = source.map((row) => vm.normalizeOverrideRow(row))
          return {
            ...response,
            data: {
              ...response.data,
              data: {
                list: rows,
                total_count: payload.total_count ?? payload.total ?? 0
              }
            }
          }
        }
      }
    },
    priorityTableColumns() {
      const vm = this
      return [
        { key: 'rank', label: '优先级', width: 110 },
        { key: 'label', label: '库存来源', width: 220 },
        { key: 'ruleText', label: '使用规则', width: 350 },
        {
          key: 'order',
          label: '调整顺序',
          minWidth: 160,
          render: {
            functional: true,
            render(h, ctx) {
              const index = ctx.props.index
              const total = vm.onlinePriorityRows.length
              return h('div', [
                h(
                  'el-button',
                  {
                    props: { size: 'mini', disabled: index === 0 },
                    class: 'order-btn',
                    on: { click: () => vm.moveOnlineSource(index, -1) }
                  },
                  '上移'
                ),
                h(
                  'el-button',
                  {
                    props: { size: 'mini', disabled: index === total - 1 },
                    class: 'order-btn',
                    on: { click: () => vm.moveOnlineSource(index, 1) }
                  },
                  '下移'
                )
              ])
            }
          }
        }
      ]
    },
    overrideTableColumns() {
      const vm = this
      return [
        {
          key: 'rule_name',
          label: '规则名称',
          minWidth: 140,
          showOverflowTooltip: true
        },
        {
          key: 'store_count',
          label: '适用门店',
          minWidth: 120,
          render: {
            functional: true,
            render(h, ctx) {
              const row = ctx.props.row
              return h('span', [
                `${row.store_count || 0}个门店 `,
                h(
                  'el-button',
                  {
                    props: { type: 'text' },
                    on: { click: () => vm.openStoresDialog(row) }
                  },
                  '查看'
                )
              ])
            }
          }
        },
        {
          key: 'product_scope_label',
          label: '适用商品',
          minWidth: 120,
          render: {
            functional: true,
            render(h, ctx) {
              const row = ctx.props.row
              const children = [row.product_scope_label]
              if (row.goods_scope !== 'all') {
                children.push(
                  h(
                    'el-button',
                    {
                      props: { type: 'text' },
                      on: { click: () => vm.openProductsDialog(row) }
                    },
                    '查看'
                  )
                )
              }
              return h('span', children)
            }
          }
        },
        {
          key: 'online_summary',
          label: '线上可售库存',
          minWidth: 160,
          formatter: (_, row) =>
            row.online ? vm.channelSummary(row.online) : channelSummaryFromFlat('online', row)
        },
        {
          key: 'offline_summary',
          label: '线下可售库存',
          minWidth: 160,
          formatter: (_, row) =>
            row.offline ? vm.channelSummary(row.offline) : channelSummaryFromFlat('offline', row)
        },
        {
          key: 'actions',
          label: '操作',
          width: 120,
          fixed: 'right',
          render: {
            functional: true,
            render(h, ctx) {
              const row = ctx.props.row
              return h('div', [
                h(
                  'el-button',
                  {
                    props: { type: 'text' },
                    on: { click: () => vm.openRuleDialog(row) }
                  },
                  '编辑'
                ),
                h(
                  'el-button',
                  {
                    props: { type: 'text' },
                    class: 'text-danger',
                    on: { click: () => vm.removeOverride(row) }
                  },
                  '删除'
                )
              ])
            }
          }
        }
      ]
    },
    storesDialogColumns() {
      const vm = this
      return [
        { key: 'distributor_id', label: '门店ID', width: 100 },
        { key: 'name', label: '门店名称', minWidth: 160 },
        { key: 'shop_code', label: '门店编码', width: 140 },
        {
          key: 'is_valid',
          label: '门店状态',
          width: 120,
          formatter: (value) => (value === 'true' || value === true ? '开启云店' : '关闭云店')
        },
        {
          key: 'actions',
          label: '操作',
          width: 80,
          render: {
            functional: true,
            render(h, ctx) {
              return h(
                'el-button',
                {
                  props: { type: 'text', disabled: vm.storesRemoving },
                  class: 'text-danger',
                  on: { click: () => vm.removeStoreRow(ctx.props.row) }
                },
                '移除'
              )
            }
          }
        }
      ]
    },
    productsDialogColumns() {
      const vm = this
      return [
        { key: 'goods_id', label: '商品ID', width: 100 },
        {
          key: 'pics',
          label: '商品图片',
          width: 88,
          render: {
            functional: true,
            render(h, ctx) {
              const pics = ctx.props.row?.pics
              const src = Array.isArray(pics) ? pics[0] : pics
              if (!src) return h('span', {})
              return h('SpImage', {
                props: {
                  src,
                  width: 48,
                  height: 48
                }
              })
            }
          }
        },
        { key: 'item_name', label: '商品名称', minWidth: 150, showOverflowTooltip: true },
        { key: 'goods_bn', label: '商品编码', width: 160 },
        {
          key: 'actions',
          label: '操作',
          width: 80,
          render: {
            functional: true,
            render(h, ctx) {
              return h(
                'el-button',
                {
                  props: {
                    type: 'text',
                    disabled: vm.productsRemoving || !!vm.productsDialogRow?.is_all_items
                  },
                  class: 'text-danger',
                  on: { click: () => vm.removeGoodsRow(ctx.props.row) }
                },
                '移除'
              )
            }
          }
        }
      ]
    }
  },
  watch: {
    'globalForm.online.use_store'(v) {
      this.syncGlobalSourceOrder('online', v, this.globalForm.online.use_warehouse)
    },
    'globalForm.online.use_warehouse'(v) {
      this.syncGlobalSourceOrder('online', this.globalForm.online.use_store, v)
    },
    'globalForm.offline.use_warehouse'(v) {
      this.syncGlobalSourceOrder('offline', true, v)
    },
    activeTab(tab) {
      if (VERSION_STANDARD()) {
        this.loadTabData(tab)
      }
    }
  },
  created() {
    if (VERSION_STANDARD()) {
      this.loadTabData(this.activeTab)
    }
  },
  methods: {
    VERSION_STANDARD,
    loadTabData(tab) {
      if (tab === 'global') {
        this.loadGlobal()
        return
      }
      if (tab === 'override') {
        this.refreshOverrideTable()
      }
    },
    refreshOverrideTable() {
      this.$nextTick(() => {
        this.$refs.overrideTable?.refresh(true)
      })
    },
    onRuleDialogClose() {
      this.ruleDialogVisible = false
      this.resetRuleForm()
    },
    onRuleDialogConfirm(done) {
      this.submitRule(done)
    },
    buildPriorityRows(order) {
      return (order || []).map((key, index) => ({
        key,
        rank: index + 1,
        label: SOURCE_LABEL[key] || key,
        ruleText: index === 0 ? '优先使用' : '前一来源库存不足时使用'
      }))
    },
    syncGlobalSourceOrder(channelKey, useStore, useWarehouse) {
      const channel = this.globalForm[channelKey]
      const next = []
      if (useStore) next.push('store')
      if (useWarehouse) next.push('warehouse')
      if (next.length === 0) {
        channel.source_order = []
        return
      }
      const prev = channel.source_order || []
      channel.source_order = next.sort((a, b) => {
        const ia = prev.indexOf(a)
        const ib = prev.indexOf(b)
        if (ia === -1 && ib === -1) return a === 'store' ? -1 : 1
        if (ia === -1) return 1
        if (ib === -1) return -1
        return ia - ib
      })
    },
    moveOnlineSource(index, delta) {
      const order = [...this.globalForm.online.source_order]
      const target = index + delta
      if (target < 0 || target >= order.length) return
      const tmp = order[index]
      order[index] = order[target]
      order[target] = tmp
      this.globalForm.online.source_order = order
    },
    channelSummary(channel) {
      if (!channel) return '-'
      const parts = []
      if (channel.use_store) parts.push('门店库存')
      if (channel.use_warehouse) parts.push('仓库库存')
      let text = parts.join(' & ')
      if (parts.length === 2 && channel.priority) {
        text += channel.priority === 'warehouse_first' ? '（仓库优先）' : '（门店优先）'
      }
      return text || '-'
    },
    async loadGlobal() {
      this.globalLoading = true
      try {
        const data = await this.$api.inventorySourceRule.getGlobalInventorySourceRule()
        if (data && (isFlatGlobalRule(data) || data.online || data.offline)) {
          this.globalForm = this.normalizeGlobalFromApi(data)
        }
      } catch (e) {
        this.$message.warning('全局规则加载失败，已展示默认配置')
        this.globalForm = defaultGlobalForm()
      } finally {
        this.globalLoading = false
      }
    },
    normalizeGlobalFromApi(data) {
      const form = defaultGlobalForm()
      if (isFlatGlobalRule(data)) {
        form.version = data.config_version ?? null
        form.online.use_store = !!data.online_store_enabled
        form.online.use_warehouse = !!data.online_warehouse_enabled
        form.online.source_order = priorityToSourceOrder(
          data.online_priority,
          form.online.use_store,
          form.online.use_warehouse
        )
        form.offline.use_store = true
        form.offline.use_warehouse = !!data.offline_warehouse_enabled
        form.offline.source_order = form.offline.use_warehouse
          ? ['store', 'warehouse']
          : ['store']
        return form
      }
      form.version = data.version ?? data.config_version ?? null
      ;['online', 'offline'].forEach((ch) => {
        if (!data[ch]) return
        form[ch].use_store = !!data[ch].use_store
        form[ch].use_warehouse = !!data[ch].use_warehouse
        if (data[ch].source_order?.length) {
          form[ch].source_order = [...data[ch].source_order]
        } else if (data[ch].priority === 'warehouse_first') {
          form[ch].source_order = ['warehouse', 'store']
        } else if (form[ch].use_store && form[ch].use_warehouse) {
          form[ch].source_order = ['store', 'warehouse']
        }
      })
      form.offline.use_store = true
      return form
    },
    buildGlobalPayload() {
      const { online, offline, version } = this.globalForm
      if (!online.use_store && !online.use_warehouse) {
        return null
      }
      const onlinePriority = this.onlineBothEnabled
        ? sourceOrderToPriority(online.source_order)
        : online.use_warehouse
        ? 'warehouse_first'
        : 'store_first'
      return {
        config_version: version,
        online_store_enabled: online.use_store,
        online_warehouse_enabled: online.use_warehouse,
        online_priority: this.onlineBothEnabled ? onlinePriority : undefined,
        offline_store_enabled: true,
        offline_warehouse_enabled: offline.use_warehouse
      }
    },
    async saveGlobal() {
      const payload = this.buildGlobalPayload()
      if (!payload) {
        this.$message.error('线上渠道至少选择一种库存来源')
        return
      }
      this.globalSaving = true
      try {
        const res = await this.$api.inventorySourceRule.saveGlobalInventorySourceRule(payload)
        this.globalForm.version = res?.config_version ?? this.globalForm.version
        this.$message.success('库存规则保存成功')
        await this.loadGlobal()
      } catch (e) {
        const msg = readApiError(e, '保存失败，请稍后重试')
        this.$message.error(msg)
        if (String(msg).includes('刷新')) {
          await this.loadGlobal()
        }
      } finally {
        this.globalSaving = false
      }
    },
    normalizeOverrideRow(row) {
      const itemCount = row.goods_count ?? 0
      const goodsScope = row.is_all_items === true ? 'all' : 'custom'
      return {
        ...row,
        rule_id: row.rule_id ?? row.id,
        rule_name: row.name || row.rule_name || '',
        goods_scope: goodsScope,
        product_scope_label: goodsScope === 'all' ? '全部商品' : `${itemCount}个商品`,
        store_count: row.distributor_count ?? 0
      }
    },
    ruleFormFromApi(detail) {
      const allItems = detail.is_all_items === true
      const useStore = !!detail.online_store_enabled
      const useWarehouse = !!detail.online_warehouse_enabled
      return {
        rule_id: detail.rule_id ?? detail.id,
        config_version: detail.config_version ?? null,
        rule_name: detail.name || detail.rule_name || '',
        distributor_ids: (detail.distributor_ids || []).map(String),
        goods_scope: allItems ? 'all' : 'custom',
        goods_ids: [...(detail.goods_ids || [])],
        online: {
          use_store: useStore,
          use_warehouse: useWarehouse,
          priority: detail.online_priority || 'store_first'
        },
        offline: {
          use_store: true,
          use_warehouse: !!detail.offline_warehouse_enabled
        }
      }
    },
    buildOverrideSavePayload() {
      const { ruleForm } = this
      const both = ruleForm.online.use_store && ruleForm.online.use_warehouse
      const payload = {
        name: (ruleForm.rule_name || '').trim(),
        is_all_items: ruleForm.goods_scope === 'all',
        distributor_ids: ruleForm.distributor_ids.map((id) => Number(id)),
        goods_ids: ruleForm.goods_scope === 'all' ? [] : ruleForm.goods_ids.map((id) => Number(id)),
        online_store_enabled: ruleForm.online.use_store,
        online_warehouse_enabled: ruleForm.online.use_warehouse,
        offline_store_enabled: true,
        offline_warehouse_enabled: ruleForm.offline.use_warehouse
      }
      if (both) payload.online_priority = ruleForm.online.priority
      if (ruleForm.rule_id) {
        payload.rule_id = ruleForm.rule_id
        payload.config_version = ruleForm.config_version
      }
      return payload
    },
    async openRuleDialog(row) {
      if (row) {
        const ruleId = row.rule_id || row.id
        try {
          const detail = await this.$api.inventorySourceRule.getInventoryRuleOverrideDetail({
            rule_id: ruleId
          })
          this.ruleForm = this.ruleFormFromApi(detail)
          this.ruleDialogVisible = true
          this.syncShopSelectDisplay(detail.distributors)
          return
        } catch (e) {
          this.ruleForm = {
            ...defaultRuleForm(),
            rule_id: ruleId,
            rule_name: row.rule_name,
            goods_scope: row.goods_scope || 'custom'
          }
          this.$message.warning('规则详情加载失败，部分字段需重新选择')
        }
      } else {
        this.ruleForm = defaultRuleForm()
      }
      this.ruleDialogVisible = true
      this.syncShopSelectDisplay()
    },
    onDistributorChange() {
      this.$refs.ruleFormRef?.validateField('distributor_ids')
    },
    syncShopSelectDisplay(distributors = []) {
      this.$nextTick(() => {
        const shopSelect = this.$refs.shopSelect
        if (!shopSelect) return
        const ids = this.ruleForm.distributor_ids || []
        const shops = Array.isArray(distributors) ? distributors : []
        if (!ids.length) {
          shopSelect.selectValue = ''
          return
        }
        if (shops.length === 1 && shops[0].name) {
          shopSelect.selectValue = shops[0].name
          return
        }
        shopSelect.selectValue = this.$t('d6d1dfc8.013ecd', {
          n: shops.length || ids.length
        })
      })
    },
    resetRuleForm() {
      this.ruleForm = defaultRuleForm()
      this.$refs.ruleFormRef?.clearValidate()
    },
    onGoodsScopeChange(val) {
      if (val === 'all') {
        this.ruleForm.goods_ids = []
      }
    },
    async openGoodsSelect() {
      const initialSelected = (this.ruleForm.goods_ids || [])
        .map((id) => Number(id))
        .filter(Boolean)
        .map((goods_id) => ({ goods_id, goodsId: goods_id }))
      const result = await this.$dialog.open(GoodsPicker, {
        parent: this,
        title: '选择商品',
        props: {
          multiple: true,
          idKey: 'goods_id',
          initialSelected,
          queryParams: {
            item_type: 'normal',
            is_sku: false,
            is_presale: 0,
            item_source: 'platform'
          }
        }
      })
      if (!result) return
      const ids = []
      ;(Array.isArray(result) ? result : [result]).forEach((item) => {
        const id = Number(item.goods_id ?? item.goodsId)
        if (id && !ids.includes(id)) ids.push(id)
      })
      if (!ids.length) {
        this.$message.warning('请选择有效的商品（SPU）')
        return
      }
      this.ruleForm.goods_ids = ids
      this.$refs.ruleFormRef?.validateField('goods_scope')
    },
    submitRule(done) {
      this.$refs.ruleFormRef.validate(async (valid) => {
        if (!valid) {
          done?.()
          return
        }
        if (!this.ruleForm.online.use_store && !this.ruleForm.online.use_warehouse) {
          this.$message.error('线上渠道至少选择一种库存来源')
          done?.()
          return
        }
        if (this.ruleForm.goods_scope === 'custom' && !this.ruleForm.goods_ids.length) {
          this.$message.error('请选择指定商品')
          done?.()
          return
        }
        try {
          const payload = this.buildOverrideSavePayload()
          const res = await this.$api.inventorySourceRule.saveInventorySourceOverrideRule(payload)
          if (res?.status_code === 403) {
            this.$message.error(res.message || '您没有权限管理此店铺')
            return
          }
          if (res?.deleted) {
            this.$message.success('规则已删除，相关商品恢复全局配置')
          } else {
            this.$message.success('保存成功')
          }
          this.ruleDialogVisible = false
          this.resetRuleForm()
          this.refreshOverrideTable()
        } catch (e) {
          const msg = readApiError(e, '保存失败')
          const code = readApiCode(e)
          if (String(msg).includes('重复') || code === 'INVENTORY_RULE_ITEM_CONFLICT') {
            this.$message.error('设置重复')
          } else {
            this.$message.error(msg)
          }
          if (String(msg).includes('刷新') && this.ruleForm.rule_id) {
            await this.openRuleDialog({ rule_id: this.ruleForm.rule_id })
          }
        } finally {
          done?.()
        }
      })
    },
    async removeOverride(row) {
      try {
        await this.$confirm('确认删除该库存规则？', '提示', { type: 'warning' })
        const id = row.rule_id || row.id
        await this.$api.inventorySourceRule.deleteInventorySourceOverrideRule(id)
        this.$message.success('已删除')
        this.refreshOverrideTable()
      } catch (e) {
        if (e !== 'cancel') {
          this.$message.error(readApiError(e, '删除失败'))
        }
      }
    },
    openStoresDialog(row) {
      this.storesDialogRow = row
      this.storesSelected = []
      this.storesDialogVisible = true
    },
    closeStoresDialog() {
      this.storesDialogVisible = false
      this.storesSelected = []
      this.storesDialogRow = null
    },
    openProductsDialog(row) {
      this.productsDialogRow = row
      this.productsSelected = []
      this.productFilter = { item_name: '', goods_bn: '' }
      this.productsDialogVisible = true
    },
    closeProductsDialog() {
      this.productsDialogVisible = false
      this.productsSelected = []
      this.productsDialogRow = null
    },
    refreshProductsDialog() {
      this.$refs.productsTable?.refresh(true)
    },
    removeStoreRow(store) {
      const id = Number(store?.distributor_id)
      if (!id) return
      const name = store.name || id
      this.removeStores([id], `确认移出门店「${name}」？`)
    },
    removeSelectedStores() {
      const ids = this.storesSelected.map((item) => Number(item.distributor_id)).filter(Boolean)
      if (!ids.length) return
      this.removeStores(ids, `确认移出选中的 ${ids.length} 家门店？`)
    },
    async removeStores(ids, confirmText) {
      const row = this.storesDialogRow
      if (!row || !ids.length) return
      try {
        await this.$confirm(confirmText, '提示', { type: 'warning' })
      } catch (e) {
        return
      }
      this.storesRemoving = true
      try {
        const res = await this.$api.inventorySourceRule.batchRemoveInventoryRuleDistributors({
          rule_id: row.rule_id,
          config_version: row.config_version,
          distributor_ids: ids
        })
        if (res?.config_version != null) row.config_version = res.config_version
        this.storesSelected = this.storesSelected.filter(
          (item) => !ids.includes(Number(item.distributor_id))
        )
        this.$message.success('已移出')
        this.$refs.storesTable?.refresh(true)
        this.refreshOverrideTable()
      } catch (e) {
        const msg = readApiError(e, '移出失败')
        this.$message.error(msg)
        if (String(msg).includes('刷新')) this.closeStoresDialog()
      } finally {
        this.storesRemoving = false
      }
    },
    removeGoodsRow(goods) {
      const id = Number(goods?.goods_id)
      if (!id) return
      const name = goods.item_name || id
      this.removeGoods([id], `确认移出商品「${name}」？`)
    },
    removeSelectedGoods() {
      const ids = this.productsSelected.map((item) => Number(item.goods_id)).filter(Boolean)
      if (!ids.length) return
      this.removeGoods(ids, `确认移出选中的 ${ids.length} 个商品？`)
    },
    async removeGoods(ids, confirmText) {
      const row = this.productsDialogRow
      if (row?.is_all_items) {
        this.$message.error('全部商品规则不能移出产品')
        return
      }
      if (!row || !ids.length) return
      try {
        await this.$confirm(confirmText, '提示', { type: 'warning' })
      } catch (e) {
        return
      }
      this.productsRemoving = true
      try {
        const res = await this.$api.inventorySourceRule.batchRemoveInventoryRuleGoods({
          rule_id: row.rule_id,
          config_version: row.config_version,
          goods_ids: ids
        })
        if (res?.config_version != null) row.config_version = res.config_version
        this.productsSelected = this.productsSelected.filter(
          (item) => !ids.includes(Number(item.goods_id))
        )
        this.$message.success('已移出')
        this.$refs.productsTable?.refresh(true)
        this.refreshOverrideTable()
      } catch (e) {
        const msg = readApiError(e, '移出失败')
        this.$message.error(msg)
        if (String(msg).includes('刷新')) this.closeProductsDialog()
      } finally {
        this.productsRemoving = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
/* 库存规则设置 —— 视觉对齐 Figma「库存规则」(node 1:233) */
$border-base: #dcdfe6; // border-color
$border-light: #e4e7ed; // border-color-light
$border-lighter: #ebeef5; // border-color-lighter
$fill-light: #f5f7fa; // fill-color-light
$text-primary: #303133;
$text-regular: #606266;
$text-secondary: #909399;
$text-disabled: #c0c4cc;

.inventory-rule-page {
  max-width: 1124px;
  // SpPage 内容区已有 16px 内边距，补齐设计稿的 32px 左 / 28px 上留白
  padding: 12px 16px 16px;
}

.page-head {
  margin-bottom: 20px;
}
.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  line-height: 24px;
  color: $text-primary;
}
.page-desc {
  margin: 5px 0 0;
  font-size: 14px;
  line-height: 22px;
  color: $text-regular;
}

.global-tab-body {
  max-width: 1124px;
}

.override-toolbar,
.dialog-toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 12px;
}

// 顶层标签
.rule-tabs {
  ::v-deep .el-tabs__header {
    margin-bottom: 20px;
  }
  ::v-deep .el-tabs__nav-wrap::after {
    height: 1px;
    background-color: $border-light;
  }
  ::v-deep .el-tabs__item {
    height: 40px;
    padding: 0 20px;
    font-size: 14px;
    font-weight: 500;
    line-height: 40px;
    color: $text-primary;
    &.is-active {
      color: var(--primary, #409eff);
    }
  }
  ::v-deep .el-tabs__active-bar {
    height: 2px;
    background-color: var(--primary, #409eff);
  }
}

// 渠道卡片
.source-card {
  border: 1px solid $border-base;
  border-radius: 4px;
  box-shadow: none;
  overflow: hidden;

  & + .source-card {
    margin-top: 20px;
  }

  ::v-deep .el-card__header {
    padding: 0;
    background-color: $fill-light;
    border-bottom: 1px solid $border-base;
  }
  ::v-deep .el-card__body {
    padding: 20px;
  }
}
.source-card__header {
  display: flex;
  flex-direction: column;
  padding: 13px 24px 7px;
}
.source-card__title {
  font-size: 18px;
  font-weight: 400;
  line-height: 26px;
  color: $text-primary;
}
.source-card__subtitle {
  margin-top: 4px;
  font-size: 13px;
  line-height: 22px;
  color: $text-secondary;
}

// 表单
.channel-form {
  ::v-deep .el-form-item {
    margin-bottom: 21px;
  }
  ::v-deep .el-form-item:last-child {
    margin-bottom: 0;
  }
  ::v-deep .el-form-item__label {
    padding: 9px 12px 0 0;
    font-size: 14px;
    line-height: 22px;
    text-align: left;
    color: $text-regular;
  }
  ::v-deep .form-item--label-top .el-form-item__label {
    padding-top: 0;
  }
}

// 库存来源复选项（卡片式）
.source-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.source-checkbox {
  display: inline-flex;
  align-items: center;
  width: 234px;
  height: 40px;
  margin: 0;
  padding: 0 20px 0 12px;
  border: 1px solid $border-base;
  border-radius: 4px;
  box-sizing: border-box;

  &.is-checked {
    border-color: var(--primary, #409eff);
  }
  &.is-disabled {
    border-color: $fill-light;
  }
  ::v-deep .el-checkbox__label {
    padding-left: 8px;
    font-size: 14px;
    font-weight: 500;
    line-height: 22px;
  }
}

// 优先级说明 + 表格
.priority-block {
  width: 100%;
}
.priority-tip {
  margin: 0 0 11px;
  font-size: 13px;
  line-height: 22px;
  color: $text-secondary;
}
.rule-table {
  border: 1px solid $border-base;
  border-radius: 4px;
  overflow: hidden;

  &::before,
  &::after {
    display: none;
  }

  ::v-deep th.el-table__cell {
    height: 40px;
    padding: 0;
    background-color: $fill-light;
    border-bottom: 1px solid $border-lighter;
  }
  ::v-deep th .cell {
    display: flex;
    align-items: center;
    padding: 0 12px;
    font-size: 14px;
    font-weight: 500;
    line-height: 22px;
    color: $text-secondary;
  }
  ::v-deep td.el-table__cell {
    height: 48px;
    padding: 0;
    border-bottom: 1px solid $border-lighter;
  }
  ::v-deep td .cell {
    display: flex;
    align-items: center;
    padding: 0 12px;
    font-size: 14px;
    line-height: 22px;
    color: $text-regular;
  }
  ::v-deep .el-table__body tr:last-child td.el-table__cell {
    border-bottom: none;
  }
}

// 列表表格（与渠道卡片保持同一套视觉）
.data-table {
  border-color: $border-base;

  ::v-deep th.el-table__cell {
    height: 40px;
    background-color: $fill-light;
    border-bottom-color: $border-lighter;
  }
  ::v-deep th .cell {
    font-size: 14px;
    font-weight: 500;
    line-height: 22px;
    color: $text-secondary;
  }
  ::v-deep td.el-table__cell {
    height: 48px;
    border-color: $border-lighter;
  }
  ::v-deep td .cell {
    font-size: 14px;
    line-height: 22px;
    color: $text-regular;
  }
}

// 上移 / 下移
.order-btn {
  width: 56px;
  height: 24px;
  padding: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 22px;
  border-color: $border-base;
  border-radius: 4px;
  color: $text-regular;
  background-color: #fff;

  & + .order-btn {
    margin-left: 8px;
  }
  &.is-disabled,
  &.is-disabled:hover,
  &.is-disabled:focus {
    border-color: $border-light;
    color: $text-disabled;
    background-color: #fff;
  }
}

// 底部保存
.form-footer {
  margin-top: 20px;
}
.save-btn {
  min-width: 112px;
  height: 40px;
  padding: 0 20px;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  border-radius: 4px;
}

.field-tip {
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 20px;
  color: $text-secondary;
}
.search-form {
  margin-bottom: 16px;

  &::after {
    content: '';
    display: table;
    clear: both;
  }
}
.form-section-title {
  margin: 16px 0 8px;
  font-weight: 600;
  color: $text-primary;
}

// 通用小工具（列表页沿用）
.w-full {
  width: 100%;
}
.ml-4 {
  margin-left: 16px;
}
.ml-2 {
  margin-left: 8px;
}
.muted {
  color: $text-secondary;
  font-size: 12px;
}
.text-danger {
  color: #f56c6c;
}
.fr {
  float: right;
}
.pagination-wrap {
  margin-top: 16px;
  text-align: right;
}
.w-full {
  width: 100%;
}
.ml-4 {
  margin-left: 16px;
}
.ml-2 {
  margin-left: 8px;
}
.muted {
  color: #999;
  font-size: 12px;
}
.text-danger {
  color: #f56c6c;
}
.fr {
  float: right;
}
.pagination-wrap {
  margin-top: 16px;
  text-align: right;
}
.search-form::after {
  content: '';
  display: table;
  clear: both;
}
</style>

<style lang="scss">
.el-dialog__wrapper.rule-form-dialog {
  .el-dialog__header {
    padding: 18px 32px;
  }
  .el-dialog__headerbtn {
    right: 32px;
  }
  .el-dialog__body {
    padding: 24px 32px 8px;
  }
  .el-dialog__footer {
    padding: 16px 32px 24px;
  }
}
</style>
