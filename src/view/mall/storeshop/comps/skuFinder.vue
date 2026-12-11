<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<style lang="scss"></style>
<template>
  <SpFinder
    ref="skuFinder"
    no-selection
    fixed-row-action
    url="/distributor/items"
    :hooks="{
      beforeSearch: beforeSearch,
      afterSearch: afterSearch
    }"
    :setting="setting"
  />
</template>

<script>
import { createSetting } from '@shopex-ui/finder'
export default {
  name: '',
  props: {
    itemId: String,
    distributorId: String,
    isSuplier: Boolean
  },
  data() {
    return {
      setting: createSetting({
        columns: [
          {
            name: this.$t('9d6614b0.f9d8b1'),
            key: 'item_bn',
            width: 160
          },
          {
            name: this.$t('9d6614b0.ea887b'),
            key: 'item_spec_desc'
          },
          {
            name: this.$t('9d6614b0.0eac88'),
            key: 'store',
            width: 120,
            ...(this.isSuplier
              ? {
                  render: (h, { row }) => h('span', {}, this.displayCell(row.store))
                }
              : {
                  showType: 'editable',
                  componentProps: {
                    class: 'flex items-center whitespace-nowrap',
                    change: async (v, row) => {
                      await this.$api.marketing.updateDistributorItem({
                        distributor_id: this.distributorId,
                        item_id: row.item_id,
                        store: v
                      })
                      this.$refs.skuFinder.refresh()
                    }
                  }
                })
          },
          {
            name: this.$t('9d6614b0.platformStore'),
            key: 'platform_store',
            width: 100,
            render: (h, { row }) => h('span', {}, this.displayCell(row.platform_store))
          },
          {
            name: this.$t('9d6614b0.cf187a'),
            key: 'price',
            width: 150,
            ...(this.isSuplier
              ? {
                  render: (h, { row }) => h('span', {}, this.displayCell(row.price))
                }
              : {
                  showType: 'editable',
                  componentProps: {
                    class: 'flex items-center whitespace-nowrap',
                    change: async (v, row) => {
                      await this.$api.marketing.updateDistributorItem({
                        distributor_id: this.distributorId,
                        item_id: row.item_id,
                        price: v * 100
                      })
                      this.$refs.skuFinder.refresh()
                    }
                  }
                })
          },
          {
            name: this.$t('9d6614b0.platformPrice'),
            key: 'platform_price',
            width: 140,
            render: (h, { row }) => h('span', {}, this.displayCell(row.platform_price))
          },
          {
            name: this.$t('9d6614b0.19ff9d'),
            key: 'is_can_sale',
            width: 120,
            render: (h, { row }) =>
              h(
                'span',
                {},
                row.is_can_sale ? this.$t('9d6614b0.076778') : this.$t('9d6614b0.ae83a3')
              )
          },
          {
            name: this.$t('9d6614b0.platformSaleStatus'),
            key: 'approve_status',
            width: 120,
            render: (h, { row }) => h('span', {}, this.displayApproveStatus(row.approve_status))
          },
          {
            name: this.$t('9d6614b0.c1e70a'),
            render: (h, { row }) =>
              h('el-switch', {
                props: {
                  value: row.is_can_sale,
                  'active-value': true,
                  'inactive-value': false,
                  'disabled': this.IS_ADMIN() && this.VERSION_STANDARD() && this.isSuplier
                },
                on: {
                  change: async (e) => {
                    await this.$api.marketing.updateDistributorItem({
                      distributor_id: this.distributorId,
                      item_id: row.item_id,
                      is_can_sale: e
                    })
                    row.is_can_sale = e
                  }
                }
              })
          }
        ]
      })
    }
  },
  created() {},
  methods: {
    beforeSearch(params) {
      params = {
        ...params,
        is_sku: true,
        item_id: this.itemId,
        distributor_id: this.distributorId
      }
      return params
    },
    afterSearch(response) {
      const { list } = response.data.data

      list.forEach((item) => {
        item.price = item.price / 100
        if (item.platform_price !== null && item.platform_price !== undefined && item.platform_price !== '') {
          item.platform_price = item.platform_price / 100
        }
      })
      return list
    },
    displayCell(value) {
      if (value === 0 || value === '0') return value
      if (value === null || value === undefined || value === '') return '—'
      return value
    },
    displayApproveStatus(status) {
      const approveStatus = {
        onsale: this.$t('8c556aa3.9b7481'),
        offline_sale: this.$t('8c556aa3.2c50a0'),
        only_show: this.$t('8c556aa3.acf86b'),
        instock: this.$t('8c556aa3.ae83a3'),
        rejected: this.$t('8c556aa3.a77aa8'),
        processing: this.$t('8c556aa3.f6324c')
      }
      if (!status) return '—'
      return approveStatus[status] || status
    }
  }
}
</script>
