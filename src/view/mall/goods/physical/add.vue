<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<style lang="scss" scoped>
.section-page {
  padding-bottom: 100px;
}
.mode-text {
  margin-bottom: 20px;
}
.component-block {
  margin-top: 20px;
}
.ricktext-con {
  width: calc(100% - 100px);
  display: inline-block;
}
.tpl-btn {
  border: 1px solid #ddd;
  background-color: #fff;
  text-align: left;
  padding: 0 15px;
  line-height: 36px;
  cursor: pointer;
  border-radius: 3px;
  float: right;
}
</style>

<template>
  <div>
    <template v-if="!isEditor">
      <el-card v-loading="mainCateLoader" shadow="never" :header="$t('7504d59b.c50637')">
        <el-cascader
          v-model="selectedMainCategory"
          :options="mainCategory"
          style="width: 360px"
          @change="handleCategoryChange"
        />
      </el-card>
    </template>
    <template v-else>
      <div class="form-block-head clearfix">
        <div class="block-head-hd">{{ $t('d41d8cd9.53413a') }}</div>
      </div>
      <div class="form-block-body">
        <el-breadcrumb separator-class="el-icon-arrow-right" class="inline">
          <el-breadcrumb-item v-for="(item, index) in categoryNames" :key="index">
            {{ item }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </template>
    <template v-if="isEditor || selectedMainCategory.length > 0">
      <!-- 基础信息 -->
      <CmBaseForm
        v-model="baseData"
        :is-cross="isCross"
        :presale-enabled="presaleData.enabled"
      />

      <!-- 商品参数 -->

      <CmGoodsParams
        v-if="paramsData.length > 0"
        v-model="paramsData"
        :point-access="baseData.point_access"
      />

      <!-- 商品规格 -->
      <CmSkuForm
        v-model="skuData"
        :is-editor="isEditor"
        :is-package-items="baseData.isPackageItems"
        :point-access="baseData.point_access"
        :presale-enabled="presaleData.enabled"
        @specOnChange="specOnChange"
      />

      <!-- 预售设置（商品级，ECX-10653） -->
      <div class="mb-10">
        <div class="flex items-center justify-between border-b border-[#efefef] py-2">
          <span class="text-base font-bold text-[#333]">{{ $t('presale.sectionTitle') }}</span>
          <span class="ml-4 shrink-0 text-sm font-normal leading-snug text-[#909399]">
            {{ $t('presale.sectionHint') }}
          </span>
        </div>
        <div class="pt-4">
          <CmPresaleForm
            ref="presaleForm"
            v-model="presaleData"
            :sku-price-list="skuPriceList"
            :disabled="presaleEndStatus === 'ended'"
            :member-level-options="memberLevelOptions"
            :show-sku-stock="skuData.nospec && presaleData.enabled"
            :gift-enabled="giftSwitchOn"
            hide-section-head
            plain-panel
            @toggle="handlePresaleToggle"
          />
        </div>
      </div>

      <div class="comp-tdk">
        <div class="form-block-head clearfix">
          <div class="block-head-hd">{{ $t('d41d8cd9.b02a70') }}</div>
        </div>
        <div class="form-block-body">
          <el-form label-position="right" label-width="80px">
            <el-form-item :label="$t('7504d59b.8d6b59')" style="margin-bottom: 20px; width: 600px">
              <el-input v-model="tdk_info.title" type="text" />
            </el-form-item>
            <el-form-item :label="$t('7504d59b.abf8f4')" style="margin-bottom: 20px; width: 600px">
              <el-input v-model="tdk_info.mate_description" type="textarea" />
            </el-form-item>
            <el-form-item :label="$t('7504d59b.9699a5')" style="width: 600px">
              <el-input v-model="tdk_info.mate_keywords" type="textarea" />
              <span class="tip">{{ $t('7504d59b.c0a63b') }}</span>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <div class="comp-desc">
        <div class="form-block-head clearfix">
          <div class="block-head-hd">{{ $t('d41d8cd9.7db2d6') }}</div>
        </div>
        <div class="form-block-body">
          <el-radio-group v-model="mode" class="mode-text">
            <el-radio :label="'richText'"> {{ $t('d41d8cd9.e2591e') }} </el-radio>
            <el-radio :label="'component'"> {{ $t('d41d8cd9.b09ce9') }} </el-radio>
          </el-radio-group>
          <div v-if="mode === 'richText'" class="richText-block">
            <div class="ricktext-con">
              <SpRichText v-model="intro" />
            </div>
            <!-- <span class="tpl-btn" @click="addImgPreview" style="">
              <i class="el-icon-picture"></i>图片
            </span> -->
          </div>
          <div v-else class="component-block">
            <richTextEditor
              :data="content"
              :control="['film', 'slider', 'heading', 'writing']"
              @change="
                (data) => {
                  content = data
                }
              "
            />
          </div>
          <imgPicker
            :dialog-visible="thumbDialog"
            :sc-status="isGetThumb"
            :is-most="true"
            @chooseImg="pickThumb"
            @closeImgDialog="closeThumbDialog"
          />
        </div>
      </div>

      <div class="footer-container">
        <el-button @click.native="handleCancel"> {{ $t('d41d8cd9.625fb2') }} </el-button>
        <el-button
          v-if="
            presaleEndStatus !== 'ended' &&
            (!VERSION_STANDARD() || (!IS_DISTRIBUTOR() && VERSION_STANDARD()))
          "
          type="primary"
          :loading="submitLoading"
          @click="handleSave"
        >
          {{ submitLoading ? $t('7504d59b.7ef44a') : $t('7504d59b.be5fbb') }}
        </el-button>
      </div>
    </template>
  </div>
</template>

<script>
import store from '@/store'
import {
  getItemsDetail,
  createItems,
  updateItems,
  getCategory,
  getCategoryInfo
} from '@/api/goods'
import richTextEditor from '@/components/function/richTextEditor'
import imgBox from '@/components/element/imgBox'
import imgPicker from '@/components/imageselect'
import CmBaseForm from './comps/CmBaseForm'
import CmGoodsParams from './comps/CmGoodsParams'
import CmSkuForm from './comps/CmSkuForm'
import CmPresaleForm from './comps/CmPresaleForm'
import {
  createPresaleData,
  PRESALE_STOCK_DEFAULT,
  STOCK_MIN,
  STOCK_MAX,
  parsePresaleFromItemDetail,
  applyPresaleSkuStocks,
  isGiftEnabled,
  isPresaleGiftConflict,
  isPresaleGiftConflictError
} from './presale'
import { getOrigincountry, getTaxstrategyList } from '../../../../api/crossborder'
import { getPointRule } from '../../../../api/promotions'
import { normalizeRegionsId } from '@/utils'

export default {
  components: {
    richTextEditor,
    imgBox,
    imgPicker,
    CmBaseForm,
    CmGoodsParams,
    CmSkuForm,
    CmPresaleForm
  },
  inject: ['refresh'],
  beforeRouteLeave(to, from, next) {
    if (!this.isLeave) {
      this.$confirm(this.$t('7504d59b.3ba67c'), this.$t('7504d59b.02d981'), {
        confirmButtonText: this.$t('7504d59b.38cf16'),
        cancelButtonText: this.$t('7504d59b.625fb2'),
        type: 'warning'
      })
        .then((res) => {
          next()
        })
        .catch(() => {
          next(false)
        })
    } else {
      next()
    }
  },
  data() {
    return {
      itemVideo: {},
      select_regions_value: [],

      categoryNames: [],
      mainCateLoader: false,

      submitLoading: false,
      isEditor: false,
      isLeave: false,
      imgDialog: false,
      isGetVideo: false,

      thumbDialog: false,
      isGetThumb: false,

      cacheCreateDetail: {},
      mainCategory: [],
      selectedMainCategory: [],
      loading: true,
      isCross: false,
      origincountry: [], // 产地国
      taxstrategy: [], // 税费策略
      baseData: {
        item_type: 'normal',
        special_type: 'normal',
        item_source: 'mall',
        item_id: '',
        itemName: '',
        brief: '',
        templatesId: '',
        brandId: '',
        itemUnit: '',
        sort: 1,
        regionsId: [],
        taxRate: 0,
        isProfit: true,
        isPackageItems: false,
        isGift: false,
        itemCategory: [],
        pics: [],
        pics_create_qrcode: [],
        itemVideo: {
          media_id: '',
          url: ''
        },
        point_access: 'order'
      },
      modules: [
        {
          icon: 'el-icon-picture',
          name: 'uploader'
        }
      ],
      paramsData: [],
      skuData: {
        // 单规格
        nospec: true,
        // 是否显示图片规格
        isShowSpecimg: false,
        // 单规格数据
        specData: {
          approve_status: 'onsale',
          store: 1,
          item_bn: '',
          weight: '',
          volume: '',
          price: '',
          cost_price: '',
          market_price: '',
          barcode: '',
          point_num: 0
        },
        skus: [],
        specImages: [],
        specItems: [],
        itemSpecList: []
      },
      // 预售设置（ECX-10653），字段名待接口确认，默认关闭
      presaleData: createPresaleData(),
      memberLevelOptions: [],
      presaleEndStatus: null,
      pendingPresaleSkus: null,
      tdk_info: {
        title: '',
        mate_description: '',
        mate_keywords: ''
      },
      mode: 'richText',
      content: [],
      intro: ''
    }
  },
  computed: {
    // 当前商品所有 SKU 的销售价，用于定金金额校验
    skuPriceList() {
      if (!this.skuData) return []
      if (this.skuData.nospec) {
        return [this.skuData.specData && this.skuData.specData.price]
      }
      return (this.skuData.specItems || [])
        .filter((item) => !!item.approve_status)
        .map((item) => item.price)
    }
    // isAllCheck ({ form }) {
    //   const { pics_create_qrcode } = form
    //   const isNotAll = pics_create_qrcode.some(item => !item)
    //   return !isNotAll
    // }
    giftSwitchOn() {
      return isGiftEnabled(this.baseData.isGift)
    }
  },
  watch: {
    selectedMainCategory: {
      handler: function (val) {
        console.log('===selectedMainCategory===>', val)
        if (val.length > 0) {
          this.addUploaderEventListener()
        }
      },
      immediate: true
    }
  },
  async created() {
    const { itemId } = this.$route.params
    this.isEditor = !!itemId

    if (this.$route.path.split('/')[2] === 'godsphysicalkj') {
      // 跨境
      this.isCross = true
      this.fetchOriginData()
    } else {
      this.isCross = false
    }
    if (itemId) {
      await this.fetchDetail()
    } else {
      await this.getMainCategory()
    }
    this.fetch()
  },
  mounted: function () {
    this.addUploaderEventListener()
    console.log(this.$route)
  },
  methods: {
    async fetch() {
      const resPointRule = await getPointRule()
      // this.baseData.point_access = resPointRule.data.data.access

      this.$set(this.baseData, 'point_access', resPointRule.data.data.access)
    },
    addUploaderEventListener() {
      const self = this
      setTimeout(() => {
        const uploaderDom = document.getElementsByClassName('icon el-icon-picture')[0]
        uploaderDom &&
          uploaderDom.addEventListener('click', () => {
            self.addImgPreview()
          })
      }, 0)
    },
    async fetchOriginData() {
      // 获取产地国
      const resCountry = await getOrigincountry({
        page: 1,
        pageSize: 99999
      })
      this.origincountry = resCountry.data.data.list
      // 获取税费策略
      const resTax = await getTaxstrategyList({
        page: 1,
        pageSize: 99999
      })
      this.taxstrategy = [
        ...resTax.data.data.list,
        {
          id: '0',
          taxstrategy_name: this.$t('7504d59b.01aba9'),
          created: '0',
          updated: '0'
        }
      ]
    },
    async fetchDetail() {
      const { itemId } = this.$route.params
      const { is_new } = this.$route.query
      const res = await getItemsDetail(itemId)
      const goodsDetail = res.data.data
      const categoryInfoRes = await getCategoryInfo(goodsDetail.item_main_cat_id)
      const categoryInfoDetail = categoryInfoRes.data.data
      // this.select_regions_value = goodsDetail.regions_id
      // this.form = {
      //   ...this.form,
      //   ...goodsDetail
      // }
      this.baseData = {
        item_type: goodsDetail.item_type,
        special_type: goodsDetail.special_type,
        item_source: goodsDetail.item_source,
        item_id: goodsDetail.item_id,
        itemName: goodsDetail.item_name,
        brief: goodsDetail.brief,
        templatesId: goodsDetail.templates_id != null ? String(goodsDetail.templates_id) : '',
        brandId:
          goodsDetail.brand_id != null && goodsDetail.brand_id !== ''
            ? String(goodsDetail.brand_id)
            : '',
        itemUnit: goodsDetail.item_unit,
        sort: goodsDetail.sort,
        regionsId: normalizeRegionsId(goodsDetail.regions_id),
        taxRate: goodsDetail.tax_rate,
        isProfit: goodsDetail.is_profit,
        isPackageItems: goodsDetail.is_package_items,
        isGift: goodsDetail.is_gift,
        itemCategory: goodsDetail.item_category,
        pics: goodsDetail.pics,
        pics_create_qrcode: goodsDetail.pics_create_qrcode,
        item_main_cat_id: goodsDetail.item_main_cat_id,
        distributor_id: goodsDetail.distributor_id,
        itemVideo: {
          media_id: goodsDetail.videos,
          url: goodsDetail.videos_url || goodsDetail.videos
        }
      }
      console.log(this.baseData)

      this.deepMainCategory(goodsDetail.item_category_main[0], this.categoryNames)

      this.skuData = {
        ...this.skuData,
        nospec: goodsDetail.nospec,
        specImages: goodsDetail.spec_images,
        specItems: goodsDetail.spec_items,
        itemSpecDesc: goodsDetail.item_spec_desc,
        itemSpecList: categoryInfoDetail.goods_spec,
        isShowSpecimg: goodsDetail.is_show_specimg
      }

      this.getGoodsParams(goodsDetail.item_params_list, goodsDetail.item_params)

      if (!goodsDetail.nospec) {
        goodsDetail.spec_items.forEach((item) => {
          item.price = item.price / 100
          item.cost_price = item.cost_price / 100
          item.market_price = item.market_price / 100
        })
        // this.getGoodsSkus(categoryInfoDetail.goods_spec, goodsDetail.spec_items)
        this.getGoodsSkus(goodsDetail.item_spec_list, goodsDetail.spec_items)
        this.getSkuItems()

        goodsDetail.spec_items.forEach((item) => {
          item['sku_id'] = item.custom_spec_id
          item['spec_name'] = item.custom_spec_name
        })

        this.skuData.specItems = this.skuData.specItems.concat(goodsDetail.spec_items)

        this.skuData.specItems = this.skuData.specItems.filter((item, index) => {
          return this.skuData.specItems.indexOf(item) === index
        })
      } else {
        this.skuData.specData = {
          approve_status: goodsDetail.approve_status,
          store: goodsDetail.store,
          item_bn: is_new ? '' : goodsDetail.item_bn,
          weight: goodsDetail.weight,
          volume: goodsDetail.volume,
          price: goodsDetail.price / 100,
          cost_price: goodsDetail.cost_price / 100,
          market_price: goodsDetail.market_price / 100,
          barcode: goodsDetail.barcode,
          point_num: goodsDetail.point_num
        }
      }
      this.loadPresaleConfig(goodsDetail, is_new)
      this.flushPendingPresaleSkus()
      if (goodsDetail.tdk_content) {
        this.tdk_info = JSON.parse(goodsDetail.tdk_content)
      }
      if (typeof goodsDetail.intro === 'object') {
        this.mode = 'component'
        this.content = goodsDetail.intro
      } else {
        this.intro = goodsDetail.intro
      }
      this.loading = false
    },
    // 递归管理分类
    deepMainCategory(item, cateNames) {
      cateNames.push(item.category_name)
      if (item.children) {
        this.deepMainCategory(item.children[0], cateNames)
      }
    },
    // 商品参数
    getGoodsParams(list, value) {
      list.forEach((item) => {
        const temp = {
          value: item.attribute_id,
          label: item.attribute_name,
          attribute_value_id: '',
          attribute_value_name: '',
          children: []
        }
        item.attribute_values.list.forEach(({ attribute_value_id, attribute_value }) => {
          temp.children.push({
            value: attribute_value_id,
            label: attribute_value
          })
        })
        const fd = value.find((sitem) => sitem.attribute_id == item.attribute_id)
        if (fd) {
          temp.attribute_value_id = fd.attribute_value_id
          temp.attribute_value_name = fd.attribute_value_name
        }
        this.paramsData.push(temp)
      })
    },
    // 商品skus
    getGoodsSkus(list, value) {
      this.skuData.skus = []

      if (list) {
        list.forEach((item) => {
          const specs = []
          item.attribute_values.list.forEach((attr) => {
            specs.push({
              image_url: attr.image_url ? attr.image_url : '',
              attribute_value_id: attr.attribute_value_id,
              custom_attribute_value: attr.custom_attribute_value || attr.attribute_value,
              attribute_value: attr.attribute_value
            })
          })
          const checked_sku = []
          value.forEach((spec) => {
            spec.item_spec.forEach((sitem) => {
              if (item.attribute_id == sitem.spec_id) {
                if (checked_sku.indexOf(sitem.spec_value_id) < 0) {
                  checked_sku.push(sitem.spec_value_id)
                }
              }
            })
          })
          this.skuData.skus.push({
            sku_id: item.attribute_id,
            sku_name: item.attribute_name,
            is_image: item.is_image,
            sku_value: specs,
            checked_sku
          })
        })
      }
    },
    // 生成skuItems
    getSkuItems() {
      const { is_new } = this.$route.query
      const skuMartix = []
      this.skuData.skus.forEach((sku) => {
        skuMartix.push(sku.checked_sku)
      })
      console.log('skuMartix:', skuMartix)
      const _specItmes = this.cartesianProductOf(...skuMartix)
      const cacheItems = {}
      console.log('specItems:', this.skuData.specItems)
      console.log('this.skuData:', this.skuData)
      this.skuData.specItems.forEach((sitem) => {
        const itemSpecs = sitem.item_spec.map((k) => {
          return k.spec_value_id
        })
        cacheItems[itemSpecs.join('_')] = sitem
      })
      console.log('_specItmes:', _specItmes)
      console.log('cacheItems:', cacheItems)
      this.skuData.specItems = _specItmes.map((item) => {
        console.log('item:', item)
        const key = item.join('_')
        const temp = {
          sku_id: key,
          spec_name: this.getSpecName(item),
          is_default: cacheItems[key] ? cacheItems[key].is_default : false,
          approve_status: cacheItems[key] ? cacheItems[key].approve_status : '',
          store: cacheItems[key] ? cacheItems[key].store : '',
          item_bn: is_new ? '' : cacheItems[key] ? cacheItems[key].item_bn : '',
          weight: cacheItems[key] ? cacheItems[key].weight : '',
          volume: cacheItems[key] ? cacheItems[key].volume : '',
          price: cacheItems[key] ? cacheItems[key].price : '',
          cost_price: cacheItems[key] ? cacheItems[key].cost_price : '',
          market_price: cacheItems[key] ? cacheItems[key].market_price : '',
          barcode: cacheItems[key] ? cacheItems[key].barcode : '',
          presale_stock: cacheItems[key] ? cacheItems[key].presale_stock : '',
          point_num: cacheItems[key] ? cacheItems[key].point_num : '',
          item_spec: cacheItems[key]
            ? cacheItems[key].item_spec
            : item.map((m, n) => {
                let sub_sku_id, sub_fd
                this.skuData.skus.forEach((skuItem) => {
                  let fd = skuItem.sku_value.find((sv) => sv.attribute_value_id == m)
                  if (fd) {
                    sub_fd = fd
                    sub_sku_id = skuItem.sku_id
                  }
                })
                // const { sku_id, sku_value } = this.skuData.skus[n]
                // const fd = sku_value.find((sv) => sv.attribute_value_id == m)
                return {
                  spec_id: sub_sku_id,
                  spec_value_id: m,
                  spec_value_name: sub_fd.attribute_value,
                  spec_custom_value_name: sub_fd.custom_attribute_value
                }
              })
        }
        if (this.isEditor) {
          temp['item_id'] = cacheItems[key] ? cacheItems[key].item_id : ''
        }
        // console.log('temp:', temp)
        return temp
      })
      console.log('specItems:', this.skuData.specItems)
      // 查找规格图片, 取最后一行
      const skus = JSON.parse(JSON.stringify(this.skuData.skus))
      const imgSkus = skus
        .reverse()
        .find((item) => item.is_image == true || item.is_image == 1 || item.is_image == 'true')
      if (imgSkus) {
        const checkedImgSkus = imgSkus.sku_value.filter(
          (item) => imgSkus.checked_sku.indexOf(item.attribute_value_id) > -1
        )
        this.skuData.specImages = checkedImgSkus.map((skuItem) => {
          const fd = this.skuData.specImages.find(
            (item) => item.spec_value_id == skuItem.attribute_value_id
          )
          return {
            spec_value_id: skuItem.attribute_value_id,
            spec_custom_value_name: skuItem.custom_attribute_value,
            spec_value_name: skuItem.attribute_value,
            item_image_url: fd ? fd.item_image_url : skuItem.image_url ? [skuItem.image_url] : []
          }
        })
      }
      console.log(this.skuData.specImages)
    },
    cartesianProductOf() {
      var result = Array.prototype.reduce.call(
        arguments,
        function (a, b) {
          var ret = []
          if (b.length > 0) {
            a.forEach(function (a) {
              b.forEach(function (b) {
                ret.push(a.concat([b]))
              })
            })
          } else {
            a[0].length ? ret.push(...a) : (ret = [[]])
          }
          return ret
        },
        [[]]
      )
      if (result.length === 1 && result[0].length === 0) {
        result = []
      }
      return result
    },
    //
    getSpecName(keys) {
      const specNames = []
      var fd
      keys.forEach((key, index) => {
        this.skuData.itemSpecList.forEach((outerItem) => {
          var sub_fd = outerItem.attribute_values.list.find(
            (item) => item.attribute_value_id == key
          )
          if (sub_fd) {
            fd = sub_fd
          }
        })
        // const fd = this.skuData.itemSpecList[index].attribute_values.list.find(
        //   (item) => item.attribute_value_id == key
        // )
        // if (fd) {
        specNames.push(fd.custom_attribute_value || fd.attribute_value)
        // }
      })
      return specNames.join(' ')
    },
    // 获取管理分类
    async getMainCategory() {
      const res = await getCategory({ is_main_category: true })
      const category = res.data.data
      function deepMainCategory(cate, temp) {
        cate.forEach((item) => {
          const _temp = {
            label: item.category_name,
            value: item.category_id
          }
          if (item.children) {
            _temp['children'] = []
            deepMainCategory(item.children, _temp.children)
          }
          temp.push(_temp)
        })
      }
      deepMainCategory(category, this.mainCategory)
      this.mainCateLoader = false
    },
    // 选择管理分类
    async handleCategoryChange(val) {
      const res = await getCategoryInfo(val[val.length - 1])
      const detail = res.data.data
      this.cacheCreateDetail = detail
      this.getGoodsParams(detail.goods_params, [])
      this.skuData.itemSpecList = detail.goods_spec
      if (!this.skuData.nospec) {
        this.getGoodsSkus(detail.goods_spec, [])
      }
      // const goodsSpec = JSON.parse(JSON.stringify(detail.goods_spec))
      // const imgSpec = goodsSpec.reverse().find(item => item.is_image == 'true')
      // if(imgSpec) {
      //   this.skuData.specImages = imgSpec.attribute_values.list.map(item => {
      //     return {
      //       spec_custom_value_name: item.attribute_value,
      //       // spec_image_url: item.image_url,
      //       spec_value_id: item.attribute_value_id,
      //       spec_value_name: item.attribute_value,
      //       item_image_url: [ item.image_url]
      //     }
      //   })
      // }
      this.skuData.specImages = []
      this.loading = false
    },
    specOnChange() {
      this.getGoodsSkus(this.cacheCreateDetail.goods_spec, [])
    },
    clearSku(index) {
      this.$confirm(this.$t('7504d59b.3dd6cf'), this.$t('7504d59b.02d981'), {
        confirmButtonText: this.$t('7504d59b.38cf16'),
        cancelButtonText: this.$t('7504d59b.625fb2'),
        type: 'warning'
      }).then(() => {
        console.log(this.specItems)
        this.$set(this.specItems, index, {
          ...this.specItems[index],
          approve_status: '',
          store: '',
          item_bn: '',
          weight: '',
          volume: '',
          price: '',
          cost_price: '',
          market_price: '',
          barcode: '',
          point_num: ''
        })
      })
    },
    handleCancel() {
      this.$router.go(-1)
    },
    // ===== 预售设置（ECX-10653）=====
    loadPresaleConfig(detail, isNew) {
      this.memberLevelOptions = []
      this.presaleEndStatus = null
      this.pendingPresaleSkus = null
      if (!detail) {
        this.presaleData = createPresaleData()
        return
      }
      const cfg = parsePresaleFromItemDetail(detail)
      this.presaleData = cfg.presale
      this.presaleEndStatus = isNew ? null : cfg.end_status
      this.memberLevelOptions = cfg.member_level_options
      this.pendingPresaleSkus = cfg.skus
    },
    flushPendingPresaleSkus() {
      if (!this.pendingPresaleSkus?.length) return
      applyPresaleSkuStocks(this.pendingPresaleSkus, {
        isSpecs: !this.skuData.nospec,
        specParams: this.skuData.specData,
        specItems: this.skuData.specItems || [],
        presaleData: this.presaleData
      })
      this.pendingPresaleSkus = null
    },
    // 开启预售时为空的 SKU 预售库存补默认值
    handlePresaleToggle(enabled) {
      if (!enabled) return
      if (this.skuData.nospec) {
        if (this.presaleData.presale_stock === '' || this.presaleData.presale_stock == null) {
          this.$set(this.presaleData, 'presale_stock', PRESALE_STOCK_DEFAULT)
        }
        return
      }
      ;(this.skuData.specItems || []).forEach((item) => {
        if (!item.approve_status) return
        if (item.presale_stock === '' || item.presale_stock == null) {
          this.$set(item, 'presale_stock', PRESALE_STOCK_DEFAULT)
        }
      })
    },
    // SKU 预售库存校验：0~999999 整数
    validatePresaleStock() {
      if (!this.presaleData.enabled) return { valid: true }
      // PRD：预售库存默认 100，先为未填写的 SKU 补默认值
      this.handlePresaleToggle(true)
      const list = this.skuData.nospec
        ? [{ presale_stock: this.presaleData.presale_stock }]
        : (this.skuData.specItems || []).filter((item) => !!item.approve_status)
      for (let i = 0; i < list.length; i++) {
        const raw = list[i].presale_stock
        const stock = Number(raw)
        if (
          raw === '' ||
          raw == null ||
          isNaN(stock) ||
          !Number.isInteger(stock) ||
          stock < STOCK_MIN ||
          stock > STOCK_MAX
        ) {
          return { valid: false, message: this.$t('presale.errSkuStock') }
        }
      }
      return { valid: true }
    },
    // 预售提交参数：关闭时只传 enabled=false，不提交其他配置
    buildPresaleParams() {
      const form = this.$refs.presaleForm
      if (form && typeof form.buildParams === 'function') {
        return form.buildParams()
      }
      return { enabled: !!this.presaleData.enabled }
    },
    // 关闭预售时不提交 SKU 预售库存
    stripPresaleStock(item) {
      const out = { ...item }
      if (!this.presaleData.enabled) {
        delete out.presale_stock
      }
      return out
    },
    async handleSave() {
      this.submitLoading = true

      if (isPresaleGiftConflict(this.presaleData.enabled, this.baseData.isGift)) {
        this.$message.error(this.$t('presale.errGiftConflictSave'))
        this.submitLoading = false
        return
      }

      // 预售：前端即时校验（服务端仍会强校验并拒绝保存）
      if (this.presaleData.enabled) {
        const presaleCheck = this.$refs.presaleForm
          ? this.$refs.presaleForm.validate()
          : { valid: true }
        if (!presaleCheck.valid) {
          this.$message({ type: 'error', message: presaleCheck.message })
          this.submitLoading = false
          return
        }
        const stockCheck = this.validatePresaleStock()
        if (!stockCheck.valid) {
          this.$message({ type: 'error', message: stockCheck.message })
          this.submitLoading = false
          return
        }
      }
      const {
        item_id,
        itemName,
        itemCategory,
        sort,
        taxRate,
        brief,
        templatesId,
        brandId,
        itemUnit,
        regionsId,
        isProfit,
        isPackageItems,
        isGift,
        pics,
        pics_create_qrcode,
        itemVideo,
        item_type,
        special_type,
        item_source,
        item_main_cat_id,
        distributor_id
      } = this.baseData
      const { nospec, isShowSpecimg } = this.skuData
      const { is_new } = this.$route.query
      let params = {
        item_type: item_type,
        special_type: special_type,
        item_source: item_source,
        item_category: itemCategory,
        item_name: itemName,
        sort,
        tax_rate: taxRate,
        brief,
        templates_id: templatesId,
        brand_id: brandId,
        item_unit: itemUnit,
        regions_id: regionsId,
        is_profit: isProfit,
        is_package_items: isPackageItems,
        is_gift: isGift,
        pics: pics,
        pics_create_qrcode: pics_create_qrcode,
        videos: itemVideo.media_id,
        videos_url: itemVideo.url,
        distributor_id: distributor_id,
        nospec,
        is_show_specimg: isShowSpecimg,
        item_params: this.paramsData.map((item) => {
          return {
            attribute_id: item.value,
            attribute_value_id: item.attribute_value_id,
            attribute_value_name: item.attribute_value_name
          }
        }),
        tdk_content: JSON.stringify(this.tdk_info),
        item_main_cat_id: item_id
          ? item_main_cat_id
          : this.selectedMainCategory[this.selectedMainCategory.length - 1]
      }

      // 多规格
      if (!nospec) {
        const specImages = this.skuData.specImages.map((item) => {
          return {
            spec_value_id: item.spec_value_id,
            item_spec: item.spec_custom_value_name || item.spec_value_name,
            item_image_url: item.item_image_url
          }
        })
        // debugger
        params = {
          ...params,
          spec_images: JSON.stringify(specImages)
        }
        // 编辑
        if (item_id) {
          params['spec_items'] = JSON.stringify(
            this.skuData.specItems
              .filter((item) => !!item.approve_status)
              .map((item) => this.stripPresaleStock(item))
          )
        } else {
          const specItems = this.skuData.specItems.map((item, index) => {
            const skuIds = item.sku_id.split('_')
            const itemSpec = []
            // this.skuData.skus.forEach((m, n) => {
            //   const t = m.sku_value.find((k) => k.attribute_value_id == skuIds[n])
            //   itemSpec.push({
            //     spec_id: m.sku_id,
            //     spec_value_id: skuIds[n],
            //     spec_value_name: t.attribute_value,
            //     spec_custom_value_name: t.custom_attribute_value
            //   })
            // })
            skuIds.forEach((outer_m) => {
              let m, t
              this.skuData.skus.forEach((sub_m) => {
                let sub_t = sub_m.sku_value.find((k) => k.attribute_value_id == outer_m)
                if (sub_t) {
                  t = sub_t
                  m = sub_m
                }
              })
              itemSpec.push({
                spec_id: m.sku_id,
                spec_value_id: outer_m,
                spec_value_name: t.attribute_value,
                spec_custom_value_name: t.custom_attribute_value
              })
            })
            return {
              is_default: index == 0,
              sku_id: item.sku_id,
              item_spec: itemSpec,
              approve_status: item.approve_status,
              store: item.store,
              item_bn: item.item_bn,
              weight: item.weight,
              volume: item.volume,
              price: item.price,
              cost_price: item.cost_price,
              market_price: item.market_price,
              barcode: item.barcode,
              presale_stock: item.presale_stock,
              point_num: item.point_num
            }
          })
          params['spec_items'] = JSON.stringify(
            specItems.map((item) => this.stripPresaleStock(item))
          )
        }
      } else {
        params = {
          ...params,
          approve_status: this.skuData.specData.approve_status,
          store: this.skuData.specData.store,
          item_bn: this.skuData.specData.item_bn,
          weight: this.skuData.specData.weight,
          volume: this.skuData.specData.volume,
          price: this.skuData.specData.price,
          cost_price: this.skuData.specData.cost_price,
          market_price: this.skuData.specData.market_price,
          barcode: this.skuData.specData.barcode,
          point_num: this.skuData.specData.point_num
        }
      }

      params.presale = this.buildPresaleParams()

      if (this.mode === 'component') {
        params['intro'] = JSON.stringify(this.content)
      } else {
        params['intro'] = this.intro
      }
      if (Number(params.store) < 0) {
        this.$message({ type: 'error', message: this.$t('7504d59b.9a4078') })
        this.submitLoading = false
        return
      }
      if (item_id && !is_new) {
        try {
          params = {
            ...params,
            item_id: item_id
          }
          await updateItems(item_id, params)
          this.$message({
            message: this.$t('7504d59b.55aa63'),
            type: 'success',
            duration: 2 * 1000,
            onClose: () => {
              this.submitLoading = false
              this.refresh()
              this.isLeave = true
              this.$router.go(-1)
            }
          })
        } catch (e) {
          if (isPresaleGiftConflictError(e)) {
            this.$message.error(this.$t('presale.errGiftConflictSave'))
          }
          this.submitLoading = false
        }
      } else {
        try {
          await createItems(params)
          this.$message({
            message: this.$t('7504d59b.3fdaea'),
            type: 'success',
            duration: 2 * 1000,
            onClose: () => {
              this.submitLoading = false
              this.refresh()
              this.isLeave = true
              this.$router.go(-1)
            }
          })
        } catch (e) {
          if (isPresaleGiftConflictError(e)) {
            this.$message.error(this.$t('presale.errGiftConflictSave'))
          }
          this.submitLoading = false
        }
      }
    },
    // 详情中的上传图片
    addImgPreview: function () {
      this.thumbDialog = true
      this.isGetThumb = true
    },
    pickThumb: function (arr) {
      if (arr.length != 0) {
        arr.forEach((data) => {
          if (data && data.url !== '') {
            this.thumbDialog = false
            var index = this.$refs.editor.$el.id
            var loc = this.$refs.editor
            var img = new Image()
            img.src = this.wximageurl + data.url
            if (loc.range) {
              loc.range.insertNode(img)
              var referenceNode = loc.range.endContainer
              if (referenceNode.className !== 'content') {
                loc.range.setStartAfter(referenceNode)
              } else {
                loc.range.setStart(loc.range.endContainer, loc.range.endOffset)
              }
            } else {
              loc.$refs.content.appendChild(img)
              loc.focus()
              loc.restoreSelection()
            }
            this.intro = loc.$refs.content.innerHTML
          }
        })
      }
    },
    closeThumbDialog: function () {
      this.thumbDialog = false
    }
  }
}
</script>
