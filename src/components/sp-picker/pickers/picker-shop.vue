<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<style lang="scss">
.picker-shop {
  .sp-filter-form {
    padding: 8px 8px 0px 8px;
  }
  .sp-finder-hd {
    display: none;
  }
  .disableheadselection {
    > .cell .el-checkbox__inner {
      display: none;
    }
  }
  .el-pagination {
    margin: 0;
    padding: 10px;
  }
}
</style>
<template>
  <div class="picker-shop">
    <SpFilterForm :model="formData" @onSearch="onSearch" @onReset="onSearch">
      <SpFilterFormItem prop="region">
        <el-cascader
          ref="region"
          v-model="formData.region"
          filterable
          clearable
          :placeholder="$t('3a1ca73b.d525df')"
          :options="district"
        />
      </SpFilterFormItem>
      <SpFilterFormItem prop="keywords">
        <el-input v-model="formData.keywords" :placeholder="$t('3a1ca73b.867738')" />
      </SpFilterFormItem>
      <SpFilterFormItem prop="shop_code">
        <el-input v-model="formData.shop_code" :placeholder="$t('3a1ca73b.68f04a')" />
      </SpFilterFormItem>
      <SpFilterFormItem prop="distributor_category_id">
        <el-select
          v-model="formData.distributor_category_id"
          clearable
          :placeholder="$t('3a1ca73b.459c3e')"
        >
          <el-option
            v-for="item in categoryList"
            :key="item.category_id"
            :label="item.category_name"
            :value="item.category_id"
          />
        </el-select>
      </SpFilterFormItem>
      <SpFilterFormItem v-if="!isValidFixed" prop="is_valid">
        <el-select v-model="formData.is_valid" clearable :placeholder="$t('a523b3a5.e1c965')">
          <el-option value="true" :label="$t('3a1ca73b.7854b5')" />
          <el-option value="false" :label="$t('3a1ca73b.710ad0')" />
          <el-option value="closed" :label="$t('3a1ca73b.621f97')" />
          <el-option value="delete" :label="$t('3a1ca73b.0044f6')" />
        </el-select>
      </SpFilterFormItem>
    </SpFilterForm>
    <SpFinder
      ref="finder"
      :class="['shop-finder', { 'no-multiple': !multiple }]"
      reserve-selection
      :other-config="{
        'max-height': 460,
        'header-cell-class-name': cellClass
      }"
      url="/distributors"
      :fixed-row-action="true"
      :setting="setting"
      :hooks="{
        beforeSearch: beforeSearch,
        afterSearch: afterSearch
      }"
      row-key="distributor_id"
      @select="onSelect"
      @select-all="handleSelectAll"
    />
  </div>
</template>

<script>
import districtOptions from '@/mixins/districtOptions'
import { createSetting } from '@shopex-ui/finder'
import { i18n } from '@/i18n'
import BasePicker from './base'
import PageMixin from '../mixins/page'
export default {
  name: 'PickerShop',
  extends: BasePicker,
  mixins: [PageMixin, districtOptions],
  config: {
    title: i18n.t('3a1ca73b.afa2e6')
  },
  props: ['value'],
  data() {
    return {
      formData: {
        region: [],
        keywords: '',
        shop_code: '',
        distributor_category_id: '',
        is_valid: ''
      },
      district: [],
      categoryList: [],
      regionArea: [],
      loading: false,
      multiple: this.value?.multiple ?? true,
      localSelection: [],
      restoringSelection: false
    }
  },
  computed: {
    // 调用方固定 is_valid 为 true/false/closed/delete 时不展示；cloud_all 为默认范围，仍允许按状态筛选
    isValidFixed() {
      const fixed = this.value?.queryParams?.is_valid
      if (fixed === undefined || fixed === '' || fixed === 'cloud_all') {
        return false
      }
      return true
    },
    setting() {
      const t = this.$t.bind(this)
      const columns = [
        { name: t('3a1ca73b.0d4934'), key: 'name' },
        { name: t('3a1ca73b.2419d0'), key: 'distributor_category_name', width: 120 },
        {
          name: t('3a1ca73b.1dbb0d'),
          key: 'distribution_type',
          width: 100,
          formatter: (value, row, col) => {
            if (value == '1') {
              return t('3a1ca73b.059670')
            } else if (value == '0') {
              return t('3a1ca73b.491c0c')
            }
          },
          visible: this.VERSION_PLATFORM()
        },
        { name: t('3a1ca73b.f6d738'), key: 'shop_code' },
        {
          name: t('3a1ca73b.3fea7c'),
          key: 'is_valid',
          width: 100,
          formatter: (value, row, col) => {
            return value == 'true'
              ? t('3a1ca73b.7854b5')
              : value == 'false'
              ? t('3a1ca73b.710ad0')
              : value == 'closed'
              ? t('3a1ca73b.621f97')
              : value == 'delete'
              ? t('3a1ca73b.0044f6')
              : ''
          }
        },
        { name: t('3a1ca73b.9198af'), key: 'store_address' }
      ]
      return createSetting({
        columns: columns.filter(({ visible }) => visible !== false)
      })
    }
  },
  created() {
    this.$options.config.title = this.$t('3a1ca73b.afa2e6')
    const raw = this.value?.data
    const list = Array.isArray(raw) ? raw : raw != null && raw !== '' ? [raw] : []
    this.localSelection = list
      .map((item) => {
        if (item == null || item === '') return null
        if (typeof item === 'string' || typeof item === 'number') return { distributor_id: item }
        return item
      })
      .filter((item) => item && item.distributor_id != null && item.distributor_id !== '')
    this.updateVal(this.localSelection)
    this.getCategoryList()
  },
  methods: {
    beforeSearch(params) {
      const queryParams = this.value?.queryParams || {}
      const regionLabels = []
      const getRegionLabel = (district, i) => {
        if (this.formData.region[i]) {
          const fd = district.find((item) => item.value == this.formData.region[i])
          regionLabels.push(fd.label)
          if (fd.children) {
            getRegionLabel(fd.children, ++i)
          }
        }
      }
      if (this.formData.region.length > 0) {
        getRegionLabel(this.district, 0)
      }
      const [province = '', city = '', area = ''] = regionLabels
      const isValid =
        this.formData.is_valid !== '' && this.formData.is_valid != null
          ? this.formData.is_valid
          : queryParams.is_valid || undefined
      params = {
        ...params,
        name: this.formData.keywords,
        shop_code: this.formData.shop_code,
        distributor_category_id: this.formData.distributor_category_id,
        province: province,
        city: city,
        area: area,
        distribution_type: this.value?.distribution_type,
        ...queryParams,
        is_valid: isValid
      }
      return params
    },
    afterSearch(response) {
      const { list } = response.data.data
      if (!this.localSelection.length) return
      const ids = this.localSelection.map((item) => String(item.distributor_id))
      const selectRows = list.filter((item) => ids.includes(String(item.distributor_id)))
      if (!selectRows.length) return
      // refresh() 会在查询结束后清空表格勾选，回显必须排到清空之后
      this.restoringSelection = true
      setTimeout(() => {
        const finderTable = this.$refs.finder?.$refs?.finderTable?.$refs?.finderTable
        if (finderTable) finderTable.setSelection(selectRows)
        this.restoringSelection = false
      })
    },
    onSearch() {
      this.$refs.finder.refresh(true)
    },
    onSelect(selection, row) {
      if (this.restoringSelection) return
      if (!this.multiple) {
        const { finderTable } = this.$refs.finder.$refs
        finderTable.clearSelection()
        this.localSelection = selection.length > 0 ? [row] : []
        this.updateVal(this.localSelection)
        setTimeout(() => {
          finderTable.$refs.finderTable.setSelection(this.localSelection)
        })
        return
      }
      const rowId = String(row.distributor_id)
      const idx = this.localSelection.findIndex((item) => String(item.distributor_id) === rowId)
      if (selection.includes(row) && idx === -1) {
        this.localSelection.push(row)
      } else if (!selection.includes(row) && idx !== -1) {
        this.localSelection.splice(idx, 1)
      }
      this.updateVal(this.localSelection)
    },
    handleSelectAll(list) {
      if (this.restoringSelection || !this.multiple) return
      const finderTable = this.$refs.finder.$refs.finderTable.$refs.finderTable
      const currentPageData = finderTable.list || []
      const currentPageIds = currentPageData.map((item) => String(item.distributor_id))
      const currentPageSelectList = (list || []).filter((item) =>
        currentPageIds.includes(String(item.distributor_id))
      )
      this.localSelection = this.localSelection.filter(
        (item) => !currentPageIds.includes(String(item.distributor_id))
      )
      if (currentPageSelectList.length) {
        this.localSelection.push(...currentPageSelectList)
      }
      this.updateVal(this.localSelection)
      this.restoringSelection = true
      this.$nextTick(() => {
        if (currentPageSelectList.length) finderTable.setSelection(currentPageSelectList)
        else finderTable.clearSelection()
        this.$nextTick(() => {
          this.restoringSelection = false
        })
      })
    },
    async getCategoryList() {
      try {
        const res = await this.$api.store.getStoreCategoryList({
          page: 1,
          pageSize: 1000
        })
        this.categoryList = res.list || []
      } catch (error) {
        console.error('获取门店分类列表失败:', error)
      }
    }
  }
}
</script>
