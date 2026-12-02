<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<template>
  <el-form ref="form" :model="form" class="box-set" label-width="100px">
    <el-card :header="$t('cfc108c7.6fd631')" shadow="never">
      <el-form-item :label="$t('cfc108c7.350355')">
        <div class="frm-tips">
          {{ $t('cfc108c7.270fe3') }}
        </div>
        <div>
          <imgBox :img-url="wximageurl + form.pics" @click="handleImgChange" />
        </div>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.f95101')">
        <el-row :gutter="20">
          <el-col :span="20">
            <p class="frm-tips" />
            <div class="logo-box" @click="changeItem">
              <div class="bran-img">
                <div v-if="goods.pics" class="groups-addgoods">
                  <img :src="wximageurl + goods.pics[0]" class="groups-goodspic" />
                  <div class="gooups-goodsmsg">
                    <div>{{ goods.itemName }}</div>
                    <div>{{ $t('cfc108c7.80193b') }}{{ goods.price }}</div>
                    <div v-if="goods.item_type == 'normal'">{{ $t('cfc108c7.b008bd') }}{{ goods.store }}</div>
                  </div>
                </div>
                <div v-else tabindex="0" class="el-upload el-upload--picture-card">
                  <i class="el-icon-plus" />
                </div>
              </div>
              <!-- <el-button size="small" type="primary" @click="changeItem">选择商品</el-button> -->
            </div>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.39834b')" prop="act_name" :rules="rules.act_name">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input v-model="form.act_name" :maxlength="30" :placeholder="$t('cfc108c7.68b3e2')" />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.c799f5')" prop="date" :rules="rules.date">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-date-picker
              v-model="form.date"
              type="datetimerange"
              :range-separator="$t('cfc108c7.981cbe')"
              :start-placeholder="$t('cfc108c7.fc92e9')"
              :end-placeholder="$t('cfc108c7.1fa23f')"
              value-format="yyyy-MM-dd HH:mm:ss"
              :default-time="['00:00:00', '23:59:59']"
            />
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item v-show="specRows.length === 0" :label="$t('cfc108c7.b96ff6')" prop="store" :rules="rules.store">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input v-model="form.store" placeholder="" />
          </el-col>
          <el-col :span="2">{{ $t('cfc108c7.f7edf5') }}</el-col>
        </el-row>
      </el-form-item>
      <el-form-item v-show="specRows.length === 0" :label="$t('cfc108c7.8c918e')" prop="act_price" :rules="rules.act_price">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input v-model="form.act_price" placeholder="">{{ $t('cfc108c7.c16655') }}</el-input>
          </el-col>
          <el-col :span="2">{{ $t('cfc108c7.c16655') }}</el-col>
        </el-row>
      </el-form-item>
      <el-form-item v-if="specRows.length > 0" :label="$t('cfc108c7.b39100')">
        <el-table :data="specRows" border style="width: 100%">
          <el-table-column width="55">
            <template slot="header">
              <el-checkbox
                :value="allSpecChecked"
                :indeterminate="specIndeterminate"
                :disabled="!show"
                @change="toggleAllSpec"
              />
            </template>
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.checked" :disabled="!show" />
            </template>
          </el-table-column>
          <el-table-column prop="item_spec_desc" :label="$t('cfc108c7.ea887b')" min-width="120">
            <template slot-scope="scope">
              {{ scope.row.item_spec_desc || $t('cfc108c7.064eb9') }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('cfc108c7.1afdfe')" width="100">
            <template slot-scope="scope">
              {{ cursymbol }}{{ scope.row.price }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('cfc108c7.35a576')" width="120">
            <template slot-scope="scope">
              <el-input v-model="scope.row.act_price" size="mini" :disabled="!show || !scope.row.checked">
                <i slot="prefix" class="el-input__icon">{{ cursymbol }}</i>
              </el-input>
            </template>
          </el-table-column>
          <el-table-column :label="$t('cfc108c7.0eac88')" width="100">
            <template slot-scope="scope">
              <el-input v-model="scope.row.store" size="mini" :disabled="!show || !scope.row.checked" />
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.25c463')" prop="person_num" :rules="rules.person_num">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input v-model="form.person_num" placeholder="">{{ $t('cfc108c7.465afe') }}</el-input>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.2c7235')" prop="limit_time" :rules="rules.limit_time">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input v-model="form.limit_time" :placeholder="$t('cfc108c7.2de0d4')" />
          </el-col>
          <el-col :span="2">{{ $t('cfc108c7.2de0d4') }}</el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.9bd6cd')" prop="limit_buy_num" :rules="rules.limit_buy_num">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input v-model="form.limit_buy_num" placeholder="" />
            <p class="frm-tips">{{ $t('cfc108c7.ba09a0') }}</p>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.93a064')">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-switch v-model="form.robot" active-value="1" inactive-value="0" />
            <p class="frm-tips">
              {{ $t('cfc108c7.c29269') }}
            </p>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.e1e717')">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-switch v-model="form.rig_up" active-value="1" inactive-value="0" />
            <p class="frm-tips">
              {{ $t('cfc108c7.bf4a11') }}
            </p>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item v-if="goods.item_type == 'normal'" :label="$t('cfc108c7.56f046')">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-switch v-model="form.free_post" active-value="1" inactive-value="0" />
            <p class="frm-tips">{{ $t('cfc108c7.cdaed5') }}</p>
          </el-col>
        </el-row>
      </el-form-item>
      <el-form-item :label="$t('cfc108c7.8fcba7')" prop="share_desc" :rules="rules.share_desc">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-input
              v-model="form.share_desc"
              :maxlength="25"
              :placeholder="$t('cfc108c7.1aa60b')"
            >
              {{ $t('cfc108c7.4570f6') }}
            </el-input>
          </el-col>
        </el-row>
      </el-form-item>
    </el-card>
    <div style="margin-top: 10px">
      <el-button @click.native="handleCancel">{{ $t('cfc108c7.5f4112') }}</el-button>
      <el-button v-if="true == show" type="primary" @click.prevent="submitItemsAction('form')">
        {{ $t('cfc108c7.be5fbb') }}
      </el-button>
    </div>
    <el-dialog :title="$t('cfc108c7.43d1e2')" :visible.sync="goodsDialogVisible" center>
      <!-- <el-button-group class="tab-group">
        <el-button
          class="tab-btn"
          @click="changeGoods('every')"
          :class="goodsTypeTitle === '服务类商品' ? 'on' : ''"
          >服务类商品</el-button
        >
        <el-button
          class="tab-btn"
          @click="changeGoods('normal')"
          :class="goodsTypeTitle === '实体类商品' ? 'on' : ''"
          >实体类商品</el-button
        >
      </el-button-group> -->
      <el-row class="content-bottom-padded" :gutter="20">
        <el-col :span="12">
          <el-input v-model="itemsParams.keywords" :placeholder="$t('cfc108c7.1fd1d5')">
            <el-button slot="append" icon="el-icon-search" @click="goodsSearch" />
          </el-input>
        </el-col>
      </el-row>
      <el-table v-loading="itemsLoading" :data="itemsList" style="width: 100%" border height="500">
        <el-table-column prop="itemName" :label="$t('cfc108c7.1fd1d5')" />
        <el-table-column :label="$t('cfc108c7.0f088d')" width="100" align="center">
          <template slot-scope="scope">
            <SpImage :src="groupGoodsPic(scope.row)" :width="52" :height="52" />
          </template>
        </el-table-column>
        <el-table-column prop="price" :label="$t('cfc108c7.e29575')" :formatter="priceformatter" />
        <el-table-column prop="itemName" :label="$t('cfc108c7.3fea7c')">
          <template slot-scope="scope">
            <el-button
              v-if="selectedProductId != (scope.row.default_item_id || scope.row.itemId)"
              type="text"
              @click="chooseItem(scope.row)"
            >
              {{ $t('cfc108c7.153fa6') }}
            </el-button>
            <span v-else>{{ $t('cfc108c7.f08afd') }}</span>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="itemsTotalCount > itemsParams.pageSize" class="content-center content-top-padded">
        <el-pagination
          layout="prev, pager, next"
          :current-page.sync="itemsParams.page"
          :total="itemsTotalCount"
          :page-size="itemsParams.pageSize"
          @current-change="goodsHandleCurrentChange"
        />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="goodsDialogVisible = false">{{ $t('cfc108c7.9d2578') }}</el-button>
        <el-button type="primary" @click="goodsDialogVisible = false">{{ $t('cfc108c7.aa7527') }}</el-button>
      </span>
    </el-dialog>
  </el-form>
</template>
<script>
import { uploadMaterial } from '../../../api/wechat'
import { getItemsList } from '../../../api/goods'
import { getDefaultCurrency } from '../../../api/company'
import { createGroupActivity, updateGroupActivity, getGroupsInfo } from '../../../api/promotions'
import imgBox from '@/components/element/imgBox'

export default {
  inject: ['refresh'],
  components: {
    imgBox
  },
  data() {
    return {
      show: true,
      itemsLoading: false,
      groups_activity_id: '',
      form: {
        pics: '',
        goods_id: '',
        act_name: '',
        date: '',
        store: '',
        act_price: '',
        person_num: '',
        limit_time: '',
        limit_buy_num: '',
        robot: '1',
        rig_up: '1',
        free_post: '1',
        share_desc: ''
      },
      goods: {},
      specRows: [],
      selectedProductId: '',
      itemsList: [],
      itemsParams: {
        page: 1,
        pageSize: 20,
        // consume_type: 'every',
        item_type: 'normal',
        keywords: ''
      },
      itemsTotalCount: 0,
      logo_url: '',
      dialogVisible: false,
      dialogImageUrl: '',
      goodsDialogVisible: false,
      currency: {},
      cursymbol: '￥',
      goodsTypeTitle: ''
    }
  },
  computed: {
    allSpecChecked() {
      return this.specRows.length > 0 && this.specRows.every((r) => r.checked)
    },
    specIndeterminate() {
      const checked = this.specRows.filter((r) => r.checked).length
      return checked > 0 && checked < this.specRows.length
    },
    rules() {
      return {
        act_name: [{ required: true, message: this.$t('cfc108c7.6b7caf') }],
        date: [{ required: true, message: this.$t('cfc108c7.696416') }],
        store: [
          { required: true, message: this.$t('cfc108c7.05c81c') },
          { pattern: /^[1-9]\d{0,4}$/, message: this.$t('cfc108c7.e8ba08') }
        ],
        act_price: [
          { required: true, message: this.$t('cfc108c7.91c590') },
          { pattern: /^(?=.*[1-9])\d+(\.\d{1,2})?$/, message: this.$t('cfc108c7.6cd091') }
        ],
        person_num: [
          { required: true, message: this.$t('cfc108c7.19b2d8') },
          { pattern: /^([2-9]|[1-9]\d{1})$/, message: this.$t('cfc108c7.a7e01e') }
        ],
        limit_time: [
          { required: true, message: this.$t('cfc108c7.7df867') },
          { pattern: /^[1-9]\d{0,1}$/, message: this.$t('cfc108c7.fdbb26') }
        ],
        limit_buy_num: [
          { required: true, message: this.$t('cfc108c7.d5297f') },
          { pattern: /^\d{0,2}$/, message: this.$t('cfc108c7.b7d94a') }
        ],
        share_desc: [{ required: true, message: this.$t('cfc108c7.f80b7a') }]
      }
    }
  },
  mounted() {
    this.goodsTypeTitle = this.$t('cfc108c7.fcd4d7')
    if (this.$route.query.show) {
      this.show = false
    }
    if (this.$route.params.groups_id) {
      this.groups_activity_id = this.$route.params.groups_id
      this.getGroupsInfo()
    }
    this.getCurrencyInfo()
  },
  methods: {
    groupGoodsPic(row) {
      const pic = row?.pics?.[0]
      if (!pic) return ''
      if (/^https?:\/\//i.test(pic)) return pic
      return `${this.wximageurl}${pic}`
    },
    submitItemsAction(formName) {
      const that = this
      if (this.specRows.length > 0) {
        if (!this.syncItemsFromSpecRows()) {
          return false
        }
      }
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if (!this.form.pics) {
            this.$message.error(this.$t('cfc108c7.104b35'))
            return false
          }
          if (!this.form.goods_id) {
            this.$message.error(this.$t('cfc108c7.c5c5f2'))
            return false
          }
          if (this.groups_activity_id) {
            updateGroupActivity(this.groups_activity_id, this.form).then((res) => {
              if (res.data.data) {
                this.$message({
                  message: this.$t('cfc108c7.55aa63'),
                  type: 'success',
                  duration: 2 * 1000,
                  onClose() {
                    that.refresh()
                    that.$router.go(-1)
                  }
                })
              }
            })
          } else {
            createGroupActivity(this.form).then((res) => {
              if (res.data.data) {
                this.$message({
                  message: this.$t('cfc108c7.3fdaea'),
                  type: 'success',
                  duration: 2 * 1000,
                  onClose() {
                    that.refresh()
                    that.$router.go(-1)
                  }
                })
              }
            })
          }
        } else {
          return false
        }
      })
    },
    handleCancel() {
      this.$router.go(-1)
    },
    //老的活动封面上传
    // handlePicChange (file) {
    //   let that = this
    //   if (file && file.raw) {
    //     if (file.raw.type !== 'image/jpeg' && file.raw.type !== 'image/png') {
    //       that.$message.error('上传图片只能是 JPG 或者 PNG 格式!')
    //     }
    //     if (file.raw.size / 1024 / 1024 > 5) {
    //       that.$message.error('上传图片大小不能超过 5MB!')
    //     }
    //   }

    //   let params = {isUploadFile: true, file: file.raw, type: 'image'}
    //   uploadMaterial(params).then(res => {
    //     file.url = this.wximageurl + res.data.data.url
    //     that.form.pics = res.data.data.url
    //     that.logo_url = file.url
    //   })
    // },
    changeItem() {
      if (!this.show) return
      this.goodsDialogVisible = true
      this.getGoodsList()
    },
    chooseItem(row) {
      this.goodsDialogVisible = false
      // 规格行按「分」转元；展示用 goods 单独 /100，避免同一引用被除两次
      const fenPrice = Number(row.price || 0)
      this.loadSpecRows(Object.assign({}, row))
      this.goods = Object.assign({}, row, { price: fenPrice / 100 })
      this.selectedProductId = row.default_item_id || row.itemId
      this.form.goods_id = row.itemId
    },
    isNospecGoods(row) {
      const v = row && row.nospec
      return v === true || v === 1 || v === '1' || v === 'true'
    },
    toggleAllSpec(val) {
      this.specRows.forEach((r) => {
        r.checked = val
      })
    },
    buildSpecRow(sku, savedItems) {
      const itemId = sku.itemId || sku.item_id
      const savedItem = savedItems.find((s) => String(s.item_id) === String(itemId))
      const hasSaved = savedItems.length > 0
      return {
        checked: hasSaved ? !!savedItem : true,
        itemId,
        item_spec_desc: sku.item_spec_desc || '',
        price: Number((Number(sku.price || 0) / 100).toFixed(2)),
        act_price: savedItem ? Number((Number(savedItem.act_price || 0) / 100).toFixed(2)) : '',
        store: savedItem ? savedItem.store : ''
      }
    },
    loadSpecRows(row, savedItems = []) {
      if (this.isNospecGoods(row)) {
        this.specRows = [this.buildSpecRow(row, savedItems)]
        return
      }
      // 多规格必须传 is_sku=true；item_id 须用 default_item_id：
      // 传非默认 SKU（如活动 goods_id=7226）时接口只返回该一行，编辑页会只剩一个规格
      const seedId = row.default_item_id || row.itemId || row.item_id
      getItemsList({
        page: 1,
        pageSize: -1,
        item_type: 'normal',
        approve_status: ['onsale', 'offline_sale'],
        is_sku: 'true',
        item_id: seedId
      })
        .then((response) => {
          const list = (response.data.data && response.data.data.list) || []
          const parentId = String(row.itemId || row.item_id || '')
          const defaultId = String(row.default_item_id || parentId)
          let skus = list.filter((sku) => {
            const skuDefault = String(sku.default_item_id || '')
            const skuId = String(sku.itemId || sku.item_id || '')
            return (
              skuDefault === parentId ||
              skuDefault === defaultId ||
              skuId === parentId ||
              skuId === defaultId
            )
          })
          if (!skus.length) {
            skus = list
          }
          // 货品接口仍不全时，用详情已保存的 items 兜底展示
          if (skus.length <= 1 && savedItems.length > 1) {
            this.specRows = savedItems.map((item) => this.buildSpecRow(item, savedItems))
            return
          }
          this.specRows = skus.length
            ? skus.map((sku) => this.buildSpecRow(sku, savedItems))
            : [this.buildSpecRow(row, savedItems)]
        })
        .catch(() => {
          if (savedItems.length > 1) {
            this.specRows = savedItems.map((item) => this.buildSpecRow(item, savedItems))
            return
          }
          this.specRows = [this.buildSpecRow(row, savedItems)]
          this.$message.error(this.$t('cfc108c7.2b0005'))
        })
    },
    syncItemsFromSpecRows() {
      const pricePattern = /^(?=.*[1-9])\d+(\.\d{1,2})?$/
      const storePattern = /^[1-9]\d{0,4}$/
      const items = this.specRows
        .filter((r) => r.checked)
        .map((r) => {
          if (!pricePattern.test(String(r.act_price))) {
            return null
          }
          if (!storePattern.test(String(r.store))) {
            return null
          }
          return {
            item_id: r.itemId,
            act_price: String(r.act_price),
            store: Number(r.store)
          }
        })
      if (items.some((item) => item === null)) {
        this.$message.error(this.$t('cfc108c7.1100b8'))
        return false
      }
      if (!items.length) {
        this.$message.error(this.$t('cfc108c7.6a1ccc'))
        return false
      }
      this.form.items = items
      this.form.goods_id = items[0].item_id
      const prices = items.map((item) => Number(item.act_price))
      const stores = items.map((item) => item.store)
      this.form.act_price = String(Math.min(...prices))
      this.form.store = String(stores.reduce((sum, n) => sum + n, 0))
      return true
    },
    goodsHandleCurrentChange(val) {
      this.itemsParams.page = val
      this.getGoodsList()
    },
    goodsSearch() {
      this.getGoodsList()
    },
    getGoodsList() {
      this.itemsLoading = true

      let where = this.itemsParams
      where.approve_status = ['onsale', 'offline_sale']
      where.is_gift = false
      where.is_presale = 0
      getItemsList(where)
        .then((response) => {
          this.itemsLoading = false
          this.itemsList = response.data.data.list
          this.itemsTotalCount = response.data.data.total_count
        })
        .catch((error) => {
          this.itemsLoading = false
          this.$message({
            type: 'error',
            message: this.$t('cfc108c7.325305')
          })
        })
    },
    getGroupsInfo() {
      getGroupsInfo(this.groups_activity_id)
        .then((response) => {
          const data = response.data.data
          this.form = data
          this.form.act_price = this.form.act_price / 100
          const goodsRaw = data.goods ? Object.assign({}, data.goods) : {}
          const fenPrice = Number(goodsRaw.price || 0)
          const fenMarketPrice = Number(goodsRaw.market_price || 0)
          if (this.form.goods) {
            this.form.goods.price = fenPrice / 100
            this.form.goods.market_price = fenMarketPrice / 100
          }
          this.form.date = [
            new Date(data.begin_time * 1000),
            new Date(data.end_time * 1000)
          ]
          this.form.robot = data.robot == 1 ? '1' : '0'
          this.form.rig_up = data.rig_up == 1 ? '1' : '0'
          this.form.free_post = data.free_post == 1 ? '1' : '0'
          this.logo_url = this.wximageurl + data.pics
          this.goods = Object.assign({}, goodsRaw, {
            price: fenPrice / 100,
            market_price: fenMarketPrice / 100
          })
          const savedItems = data.items || []
          if (goodsRaw.item_id || goodsRaw.itemId) {
            this.selectedProductId =
              goodsRaw.default_item_id || goodsRaw.item_id || goodsRaw.itemId
            // 传「分」单价给规格构建，避免展示价已 /100 后再除
            const goodsRow = Object.assign({}, goodsRaw, {
              itemId: goodsRaw.item_id || goodsRaw.itemId,
              price: fenPrice,
              nospec: this.isNospecGoods(goodsRaw)
            })
            this.loadSpecRows(goodsRow, savedItems)
          } else if (savedItems.length) {
            this.specRows = savedItems.map((item) => this.buildSpecRow(item, savedItems))
            this.selectedProductId = savedItems[0].item_id
          }
        })
        .catch((error) => {
          this.$message({
            type: 'error',
            message: this.$t('cfc108c7.c5c26e')
          })
        })
    },
    priceformatter(row, column) {
      return this.cursymbol + row.price / 100
    },
    getCurrencyInfo() {
      getDefaultCurrency().then((res) => {
        this.currency = res.data.data
        this.cursymbol = this.currency.symbol
      })
    },
    //活动封面
    async handleImgChange() {
      try {
        const { data } = await this.$picker.image({
          data: this.form.pics ? { url: this.form.pics } : undefined
        })

        // 获取图片URL，可能是对象中的url属性，也可能是直接的字符串
        const imgUrl = (data && data.url) || data || ''

        if (imgUrl) {
          // 如果包含 wximageurl，则提取相对路径
          // form.pics 存储的是相对路径（显示时使用 wximageurl + form.pics）
          if (this.wximageurl && imgUrl.indexOf(this.wximageurl) === 0) {
            this.form.pics = imgUrl.replace(this.wximageurl, '')
          } else {
            this.form.pics = imgUrl
          }
        }
      } catch (error) {
        // 用户取消选择时不处理错误
        console.log('图片选择已取消')
      }
    },
    changeGoods(type) {
      switch (type) {
        case 'every':
          this.$set(this.itemsParams, 'consume_type', 'every')
          this.$delete(this.itemsParams, 'item_type')
          this.goodsTypeTitle = this.$t('cfc108c7.fcd4d7')
          break
        case 'normal':
          this.$set(this.itemsParams, 'item_type', 'normal')
          this.$delete(this.itemsParams, 'consume_type')
          this.goodsTypeTitle = this.$t('cfc108c7.ddf672')
          break
      }
      this.getGoodsList()
    }
  }
}
</script>

<style scoped lang="scss">
.groups-addgoods {
  display: flex;
  .groups-goodspic {
    float: left;
    width: 120px;
    height: 120px;
    border: 1px solid #ddd;
  }
  .gooups-goodsmsg {
    float: left;
    max-width: 670px;
    margin-left: 10px;
    margin-top: 15px;
    overflow: hidden;
  }
}
.form-view {
  float: left;
  width: 25%;
  margin-right: 40px;
  min-width: 387px;
}

.form-wrapper {
  margin-top: 10px;
  display: flow-root;
  margin-left: 20px;
  float: left;
  min-width: 750px;
}
.upload-box {
  display: inline-block;
  border: 1px dashed #c0ccda;
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  width: 150px;
  height: 150px;
  .avatar {
    max-width: 100%;
    max-height: 100%;
  }
  .avatar-uploader-icon {
    width: 100%;
    height: 100%;
    line-height: 150px;
  }
  .avatar-uploader-icon {
    font-size: 38px;
  }
}
.tab-group {
  margin-bottom: 20px;
  .tab-btn {
    &.on {
      border-color: #e6a23c;
      background-color: #e6a23c;
      color: #fff;
    }
  }
}
</style>
