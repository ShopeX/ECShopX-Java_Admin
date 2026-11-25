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
                      <el-table :data="onlinePriorityRows" class="rule-table">
                        <el-table-column label="优先级" width="110" prop="rank" />
                        <el-table-column label="库存来源" width="220" prop="label" />
                        <el-table-column label="使用规则" width="350" prop="ruleText" />
                        <el-table-column label="调整顺序" min-width="160">
                          <template slot-scope="scope">
                            <el-button
                              size="mini"
                              class="order-btn"
                              :disabled="scope.$index === 0"
                              @click="moveOnlineSource(scope.$index, -1)"
                              >上移</el-button
                            >
                            <el-button
                              size="mini"
                              class="order-btn"
                              :disabled="scope.$index === onlinePriorityRows.length - 1"
                              @click="moveOnlineSource(scope.$index, 1)"
                              >下移</el-button
                            >
                          </template>
                        </el-table-column>
                      </el-table>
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

          <el-tab-pane label="按店铺&商品配置" name="override">
            <el-form :inline="true" :model="overrideQuery" class="search-form" size="small">
              <el-form-item label="门店名称">
                <el-input
                  v-model="overrideQuery.store_name"
                  clearable
                  placeholder="请输入门店名称"
                />
              </el-form-item>
              <el-form-item label="编号">
                <el-input v-model="overrideQuery.store_bn" clearable placeholder="请输入门店编号" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="loadOverrideList">查询</el-button>
                <el-button @click="resetOverrideQuery">重置</el-button>
              </el-form-item>
              <el-form-item class="fr">
                <el-button type="primary" @click="openRuleDialog()">添加规则</el-button>
              </el-form-item>
            </el-form>

            <el-table
              v-loading="overrideLoading"
              :data="overrideList"
              border
              class="mt-4 data-table"
            >
              <el-table-column type="selection" width="48" />
              <el-table-column
                label="规则名称"
                prop="rule_name"
                min-width="140"
                show-overflow-tooltip
              />
              <el-table-column label="适用门店" min-width="120">
                <template slot-scope="scope">
                  <span>{{ scope.row.store_count || 0 }}个门店</span>
                  <el-button type="text" @click="openStoresDialog(scope.row)">查看</el-button>
                </template>
              </el-table-column>
              <el-table-column label="适用商品" min-width="120">
                <template slot-scope="scope">
                  <span>{{ scope.row.product_scope_label }}</span>
                  <el-button
                    v-if="scope.row.goods_scope !== 'all'"
                    type="text"
                    @click="openProductsDialog(scope.row)"
                    >查看</el-button
                  >
                </template>
              </el-table-column>
              <el-table-column
                label="线上可售库存"
                min-width="160"
                :formatter="(row) => channelSummary(row.online)"
              />
              <el-table-column
                label="线下可售库存"
                min-width="160"
                :formatter="(row) => channelSummary(row.offline)"
              />
              <el-table-column label="操作" width="120" fixed="right">
                <template slot-scope="scope">
                  <el-button type="text" @click="openRuleDialog(scope.row)">编辑</el-button>
                  <el-button type="text" class="text-danger" @click="removeOverride(scope.row)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>

            <div class="pagination-wrap">
              <el-pagination
                background
                layout="total, sizes, prev, pager, next, jumper"
                :current-page.sync="overridePage.page"
                :page-size.sync="overridePage.page_size"
                :page-sizes="[10, 20, 50]"
                :total="overridePage.total"
                @size-change="loadOverrideList"
                @current-change="loadOverrideList"
              />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 添加/编辑规则 -->
      <el-dialog
        :title="ruleDialogTitle"
        :visible.sync="ruleDialogVisible"
        width="720px"
        :close-on-click-modal="false"
        @closed="resetRuleForm"
      >
        <el-form ref="ruleFormRef" :model="ruleForm" :rules="ruleRules" label-width="130px">
          <el-form-item label="规则名称" prop="rule_name">
            <el-input v-model="ruleForm.rule_name" placeholder="请输入规则名称" maxlength="64" />
          </el-form-item>
          <el-form-item label="适用门店" prop="distributor_ids">
            <el-select
              v-model="ruleForm.distributor_ids"
              multiple
              filterable
              collapse-tags
              placeholder="请选择适用门店，可多选"
              class="w-full"
            >
              <el-option
                v-for="item in storeOptions"
                :key="item.distributor_id"
                :label="item.name"
                :value="String(item.distributor_id)"
              />
            </el-select>
            <p class="field-tip">仅对选中的门店生效；未配置的门店按全局默认规则读取。</p>
          </el-form-item>
          <el-form-item label="适用商品" prop="goods_scope">
            <el-radio-group v-model="ruleForm.goods_scope" @change="onGoodsScopeChange">
              <el-radio label="all">全部商品</el-radio>
              <el-radio label="custom">指定商品</el-radio>
            </el-radio-group>
            <div v-if="ruleForm.goods_scope === 'custom'" class="mt-2">
              <el-button size="small" type="primary" plain @click="goodsSelectVisible = true"
                >选择商品</el-button
              >
              <span v-if="ruleForm.item_ids.length" class="ml-2 muted"
                >已选 {{ ruleForm.item_ids.length }} 个</span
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
        <span slot="footer">
          <el-button @click="ruleDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="ruleSaving" @click="submitRule">保存规则</el-button>
        </span>
      </el-dialog>

      <GoodsSelect
        :items-visible="goodsSelectVisible"
        :rel-items-ids="ruleForm.item_ids"
        is-spec
        item-type="normal"
        @chooseStore="onGoodsChosen"
      />

      <!-- 参与门店 -->
      <el-dialog title="参与门店" :visible.sync="storesDialogVisible" width="800px">
        <el-table :data="storesDialogList" border max-height="400">
          <el-table-column label="门店名称" prop="name" min-width="160" />
          <el-table-column label="门店编码" prop="shop_code" width="120" />
          <el-table-column label="门店状态" prop="status_label" width="120" />
        </el-table>
        <el-pagination
          v-if="storesDialogRow"
          class="mt-4 text-right"
          background
          small
          layout="total, prev, pager, next"
          :page-size="10"
          :total="storesDialogRow.store_count || storesDialogList.length"
        />
      </el-dialog>

      <!-- 适用商品 -->
      <el-dialog title="适用商品" :visible.sync="productsDialogVisible" width="880px">
        <el-form :inline="true" size="small" class="mb-2">
          <el-form-item label="商品名称">
            <el-input v-model="productFilter.keywords" clearable placeholder="请输入商品名称" />
          </el-form-item>
          <el-form-item label="商品编码">
            <el-input v-model="productFilter.item_bn" clearable placeholder="请输入商品编码" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="filterProductsDialog">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table :data="productsDialogFiltered" border max-height="400">
          <el-table-column
            label="商品名称"
            prop="item_name"
            min-width="200"
            show-overflow-tooltip
          />
          <el-table-column label="商品规格" prop="spec_info" min-width="120" />
          <el-table-column label="商品编码" prop="item_bn" width="120" />
        </el-table>
      </el-dialog>
    </template>
  </SpPage>
</template>

<script>
import { VERSION_STANDARD } from '@/utils'
import GoodsSelect from '@/components/goodsSelect'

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
    rule_name: '',
    distributor_ids: [],
    goods_scope: 'custom',
    item_ids: [],
    online: { use_store: true, use_warehouse: false, priority: 'store_first' },
    offline: { use_store: true, use_warehouse: false }
  }
}

export default {
  name: 'InventorySourceRuleSettings',
  components: { GoodsSelect },
  data() {
    return {
      activeTab: 'global',
      globalLoading: false,
      globalSaving: false,
      globalForm: defaultGlobalForm(),
      overrideLoading: false,
      overrideList: [],
      overrideQuery: { store_name: '', store_bn: '' },
      overridePage: { page: 1, page_size: 10, total: 0 },
      storeOptions: [],
      ruleDialogVisible: false,
      ruleSaving: false,
      ruleForm: defaultRuleForm(),
      ruleRules: {
        rule_name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
        distributor_ids: [
          { type: 'array', required: true, min: 1, message: '请选择门店', trigger: 'change' }
        ],
        goods_scope: [{ required: true, message: '请选择适用商品范围', trigger: 'change' }]
      },
      goodsSelectVisible: false,
      storesDialogVisible: false,
      storesDialogRow: null,
      storesDialogList: [],
      productsDialogVisible: false,
      productsDialogRow: null,
      productsDialogList: [],
      productFilter: { keywords: '', item_bn: '' }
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
    productsDialogFiltered() {
      const { keywords, item_bn } = this.productFilter
      return this.productsDialogList.filter((row) => {
        const nameOk = !keywords || (row.item_name || '').includes(keywords)
        const bnOk = !item_bn || (row.item_bn || '').includes(item_bn)
        return nameOk && bnOk
      })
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
    }
  },
  created() {
    if (VERSION_STANDARD()) {
      this.bootstrap()
    }
  },
  methods: {
    VERSION_STANDARD,
    async bootstrap() {
      await Promise.all([this.loadStores(), this.loadGlobal(), this.loadOverrideList()])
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
    async loadStores() {
      try {
        const data = await this.$api.marketing.getDistributorEasyList({
          is_valid: 'cloud_all',
          show_distributor_self: 1
        })
        this.storeOptions = Array.isArray(data) ? data : data?.list || []
      } catch (e) {
        this.storeOptions = []
      }
    },
    async loadGlobal() {
      this.globalLoading = true
      try {
        const data = await this.$api.inventorySourceRule.getGlobalInventorySourceRule()
        if (data && (data.online || data.offline)) {
          this.globalForm = this.normalizeGlobalFromApi(data)
        }
      } catch (e) {
        this.$message.warning('全局规则接口未就绪，已展示默认配置')
        this.globalForm = defaultGlobalForm()
      } finally {
        this.globalLoading = false
      }
    },
    normalizeGlobalFromApi(data) {
      const form = defaultGlobalForm()
      form.version = data.version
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
      const priorityFromOrder = (order) =>
        order[0] === 'warehouse' ? 'warehouse_first' : 'store_first'
      return {
        version,
        online: {
          use_store: online.use_store,
          use_warehouse: online.use_warehouse,
          source_order: online.source_order,
          priority: this.onlineBothEnabled
            ? priorityFromOrder(online.source_order)
            : online.use_warehouse
            ? 'warehouse_first'
            : 'store_first'
        },
        offline: {
          use_store: true,
          use_warehouse: offline.use_warehouse,
          source_order: offline.use_warehouse ? ['store', 'warehouse'] : ['store'],
          priority: 'store_first'
        }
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
        await this.$api.inventorySourceRule.saveGlobalInventorySourceRule(payload)
        this.$message.success('库存规则保存成功')
        await this.loadGlobal()
      } catch (e) {
        const msg = e?.message || '保存失败，请稍后重试'
        this.$message.error(msg)
      } finally {
        this.globalSaving = false
      }
    },
    async loadOverrideList() {
      this.overrideLoading = true
      try {
        const data = await this.$api.inventorySourceRule.listInventorySourceOverrideRules({
          page: this.overridePage.page,
          page_size: this.overridePage.page_size,
          ...this.overrideQuery
        })
        const list = data?.list || data?.items || (Array.isArray(data) ? data : [])
        this.overrideList = list.map((row) => this.normalizeOverrideRow(row))
        this.overridePage.total = data?.total ?? list.length
      } catch (e) {
        this.overrideList = []
        this.overridePage.total = 0
      } finally {
        this.overrideLoading = false
      }
    },
    normalizeOverrideRow(row) {
      const goodsScope = row.goods_scope || (row.item_ids?.length ? 'custom' : 'all')
      return {
        ...row,
        goods_scope: goodsScope,
        product_scope_label:
          goodsScope === 'all'
            ? '全部商品'
            : `${row.item_ids?.length || row.goods_count || 0}个商品`,
        store_count: row.store_count || row.distributor_ids?.length || 0
      }
    },
    resetOverrideQuery() {
      this.overrideQuery = { store_name: '', store_bn: '' }
      this.overridePage.page = 1
      this.loadOverrideList()
    },
    openRuleDialog(row) {
      if (row) {
        this.ruleForm = {
          rule_id: row.rule_id || row.id,
          rule_name: row.rule_name,
          distributor_ids: (row.distributor_ids || []).map(String),
          goods_scope: row.goods_scope || 'custom',
          item_ids: [...(row.item_ids || [])],
          online: { ...defaultRuleForm().online, ...row.online },
          offline: { use_store: true, use_warehouse: !!row.offline?.use_warehouse }
        }
      } else {
        this.ruleForm = defaultRuleForm()
      }
      this.ruleDialogVisible = true
    },
    resetRuleForm() {
      this.ruleForm = defaultRuleForm()
      this.$refs.ruleFormRef?.clearValidate()
    },
    onGoodsScopeChange(val) {
      if (val === 'all') {
        this.ruleForm.item_ids = []
      }
    },
    onGoodsChosen(items) {
      this.ruleForm.item_ids = (items || []).map((i) => i.item_id)
      this.goodsSelectVisible = false
    },
    submitRule() {
      this.$refs.ruleFormRef.validate(async (valid) => {
        if (!valid) return
        if (!this.ruleForm.online.use_store && !this.ruleForm.online.use_warehouse) {
          this.$message.error('线上渠道至少选择一种库存来源')
          return
        }
        if (this.ruleForm.goods_scope === 'custom' && !this.ruleForm.item_ids.length) {
          this.$message.error('请选择指定商品')
          return
        }
        this.ruleSaving = true
        try {
          const payload = {
            ...this.ruleForm,
            offline: { use_store: true, use_warehouse: this.ruleForm.offline.use_warehouse },
            item_ids: this.ruleForm.goods_scope === 'all' ? [] : this.ruleForm.item_ids
          }
          await this.$api.inventorySourceRule.saveInventorySourceOverrideRule(payload)
          this.$message.success('保存成功')
          this.ruleDialogVisible = false
          this.loadOverrideList()
        } catch (e) {
          const msg = e?.response?.data?.message || e?.message || '保存失败'
          if (
            String(msg).includes('重复') ||
            e?.response?.data?.code === 'inventory_rule_duplicate'
          ) {
            this.$message.error('设置重复')
          } else {
            this.$message.error(msg)
          }
        } finally {
          this.ruleSaving = false
        }
      })
    },
    async removeOverride(row) {
      try {
        await this.$confirm('确认删除该库存规则？', '提示', { type: 'warning' })
        const id = row.rule_id || row.id
        await this.$api.inventorySourceRule.deleteInventorySourceOverrideRule(id)
        this.$message.success('已删除')
        this.loadOverrideList()
      } catch (e) {
        if (e !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    },
    openStoresDialog(row) {
      this.storesDialogRow = row
      const ids = row.distributor_ids || []
      this.storesDialogList = this.storeOptions
        .filter((s) => ids.includes(String(s.distributor_id)) || ids.includes(s.distributor_id))
        .map((s) => ({
          name: s.name,
          shop_code: s.shop_code || s.distributor_bn || '-',
          status_label: s.is_valid === 'true' ? '开启云店' : '关闭云店'
        }))
      this.storesDialogVisible = true
    },
    openProductsDialog(row) {
      this.productsDialogRow = row
      this.productsDialogList = (row.goods_items || []).length
        ? row.goods_items
        : (row.item_ids || []).map((id) => ({
            item_id: id,
            item_name: `商品#${id}`,
            item_bn: '-',
            spec_info: '-'
          }))
      this.productFilter = { keywords: '', item_bn: '' }
      this.productsDialogVisible = true
    },
    filterProductsDialog() {
      // computed handles filter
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
