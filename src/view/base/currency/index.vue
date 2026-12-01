<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<template>
  <div>
    <el-row :gutter="20">
      <el-col :span="12">
        <el-button type="primary" icon="plus" @click="addCurrency">
          {{ $t('7c0967bc.e4507b') }}
        </el-button>
      </el-col>
      <el-col :span="12">
        <el-input v-model="params.currency" :placeholder="$t('7c0967bc.2d2c55')">
          <el-button slot="append" icon="el-icon-search" @click="dataSearch" />
        </el-input>
      </el-col>
    </el-row>
    <el-table v-loading="loading" :data="currencyList" :height="wheight - 160">
      <el-table-column prop="title" :label="$t('7c0967bc.dfeeea')" />
      <el-table-column prop="currency" :label="$t('7c0967bc.64bc57')" />
      <el-table-column prop="symbol" :label="$t('7c0967bc.61134f')" />
      <!-- <el-table-column prop="rate" :label="$t('7c0967bc.f8d735')" /> -->
      <el-table-column prop="is_default" :label="$t('7c0967bc.69c562')">
        <template slot-scope="scope">
          <el-switch
            v-model="scope.row.is_default"
            :disabled="scope.row.is_default ? true : false"
            @change="setDefault(scope.row)"
          />
        </template>
      </el-table-column>
      <el-table-column :label="$t('7c0967bc.2b6bc0')">
        <template slot-scope="scope">
          <el-button
            v-if="!scope.row.is_default"
            size="mini"
            @click="deleteAction(scope.$index, scope.row)"
          >
            {{ $t('7c0967bc.2f4aad') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="total_count > params.pageSize" class="content-center content-top-padded">
      <el-pagination
        layout="prev, pager, next"
        :current-page.sync="params.page"
        :total="total_count"
        :page-size="params.pageSize"
        @current-change="handleCurrentChange"
      />
    </div>
    <!-- 添加货币-开始 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" :before-close="handleCancel">
      <template>
        <el-form ref="form" :model="form" :rules="rules" class="demo-ruleForm" label-width="220px">
          <el-form-item :label="$t('7c0967bc.928964')" prop="currency">
            <el-col :span="10">
              <el-select
                :value="form.currency"
                :placeholder="$t('7c0967bc.a6f01c')"
                class="w-full"
                filterable
                allow-create
                default-first-option
                @change="onCurrencyChange"
              >
                <el-option
                  v-for="item in currencyOptions"
                  :key="item.currency"
                  :label="`${item.currency} ${item.label}`"
                  :value="item.currency"
                />
              </el-select>
            </el-col>
          </el-form-item>
          <el-form-item :label="$t('7c0967bc.7e9638')" prop="title">
            <el-col :span="10">
              <el-input
                v-model="form.title"
                :placeholder="$t('7c0967bc.f5e90b')"
                maxlength="20"
                show-word-limit
              />
            </el-col>
          </el-form-item>
          <el-form-item :label="$t('7c0967bc.61134f')" prop="symbol">
            <el-col :span="10">
              <el-input v-model="form.symbol" :placeholder="$t('7c0967bc.b7a12d')" maxlength="5" />
            </el-col>
          </el-form-item>
        </el-form>
      </template>
      <div slot="footer" class="dialog-footer">
        <el-button @click.native="handleCancel">{{ $t('7c0967bc.625fb2') }}</el-button>
        <el-button type="primary" @click="submitAction">{{ $t('7c0967bc.be5fbb') }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import {
  createCurrencyInfo,
  getCurrencytLists,
  deleteCurrencyInfo,
  setDefaultCurrency,
  getCurrencyOptions
} from '../../../api/company'

export default {
  data() {
    return {
      dynamicShopName: [],
      dynamicStoreName: [],
      inputVisible: false,
      inputStoreVisible: false,
      inputValue: '',
      dialogVisible: false,
      dialogTitle: '',
      form: {
        title: '',
        symbol: '',
        currency: '',
        rate: 1,
        is_default: false,
        use_platform: 'normal'
      },
      activeName: 'first',
      currencyList: [],
      currencyOptions: [],
      currencyMeta: {},
      detailData: {},
      loading: false,
      total_count: 0,
      params: {
        page: 1,
        pageSize: 20,
        currency: ''
      },
      rules: {
        title: [{ required: true, whitespace: true, message: this.$t('7c0967bc.d1a5c7'), trigger: 'blur' }],
        currency: [
          { required: true, message: this.$t('7c0967bc.d2b6d8'), trigger: 'blur' },
          { pattern: /^[A-Z]{2,5}$/, message: this.$t('7c0967bc.e4d8fa'), trigger: 'blur' }
        ],
        symbol: [{ required: true, whitespace: true, message: this.$t('7c0967bc.d3c7e9'), trigger: 'blur' }]
      }
    }
  },
  computed: {
    ...mapGetters(['wheight'])
  },
  mounted() {
    this.loadCurrencyOptions()
    this.getCurrencytListData()
  },
  methods: {
    loadCurrencyOptions() {
      getCurrencyOptions()
        .then((response) => {
          const list = (response.data && response.data.data && response.data.data.list) || []
          this.currencyOptions = list
          this.currencyMeta = list.reduce((acc, item) => {
            acc[item.currency] = item
            return acc
          }, {})
        })
        .catch(() => {
          // 字典获取失败不影响手工录入，仅失去候选提示
          this.currencyOptions = []
          this.currencyMeta = {}
        })
    },
    /** 币种代码“可选可输”：选字典项时自动带出全称与符号，自由输入时保留手填 */
    onCurrencyChange(value) {
      const code = String(value || '')
        .replace(/[^a-zA-Z]/g, '')
        .toUpperCase()
      this.form.currency = code
      const meta = this.currencyMeta[code]
      if (!meta) return
      // 命中字典：全称与符号以字典为准（选中后再手改仍可覆盖）
      this.form.title = meta.title
      this.form.symbol = meta.symbol
    },
    handleCancel() {
      this.dialogVisible = false
      this.form.title = ''
      this.form.symbol = ''
      this.form.currency = ''
      this.form.rate = 1
      this.form.is_default = false
      if (this.$refs.form) {
        this.$refs.form.clearValidate()
      }
    },
    handleCurrentChange(page_num) {
      this.params.page = page_num
      this.getCurrencytListData()
    },
    addCurrency() {
      this.dialogTitle = this.$t('7c0967bc.55f870')
      this.dialogVisible = true
      this.form.title = ''
      this.form.symbol = ''
      this.form.currency = ''
      this.form.rate = 1
      this.form.is_default = false
    },
    submitAction() {
      this.$refs.form.validate((valid) => {
        if (!valid) return

        const currency = this.form.currency.trim().toUpperCase()
        const exists = this.currencyList.some((item) => item.currency === currency)
        if (exists) {
          this.$message({
            type: 'error',
            message: this.$t('7c0967bc.a7d1c8')
          })
          return
        }

        const payload = {
          currency,
          title: this.form.title.trim(),
          symbol: this.form.symbol.trim(),
          rate: 1,
          is_default: this.form.is_default,
          use_platform: this.form.use_platform
        }

        createCurrencyInfo(payload).then(() => {
          this.dialogVisible = false
          this.getCurrencytListData()
          this.handleCancel()
        })
      })
    },
    dataSearch() {
      this.params.page = 1
      this.getCurrencytListData()
    },
    getCurrencytListData() {
      this.loading = true
      getCurrencytLists(this.params).then((response) => {
        this.currencyList = response.data.data.list
        this.total_count = response.data.data.total_count
        this.loading = false
      })
    },
    deleteAction(index, row) {
      this.$confirm(this.$t('7c0967bc.80ae2a'), this.$t('7c0967bc.02d981'), {
        confirmButtonText: this.$t('7c0967bc.38cf16'),
        cancelButtonText: this.$t('7c0967bc.625fb2'),
        type: 'warning'
      })
        .then(() => {
          deleteCurrencyInfo(row.id).then((response) => {
            this.currencyList.splice(index, 1)
            this.$message({
              message: this.$t('7c0967bc.0007d1'),
              type: 'success',
              duration: 5 * 1000
            })
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: this.$t('7c0967bc.2111cc')
          })
        })
    },
    setDefault(row) {
      setDefaultCurrency(row.id).then((response) => {
        this.getCurrencytListData()
      })
    }
  }
}
</script>
<style scoped lang="scss">
.el-tag + .el-tag {
  margin-left: 5px;
}
.new-tag {
  height: 40px;
  line-height: 40px;
  padding-top: 0;
  padding-bottom: 0;
}
.button-new-tag {
  height: 40px;
  line-height: 40px;
  padding-top: 0;
  padding-bottom: 0;
}
.input-new-tag {
  height: 40px;
  line-height: 40px;
  width: 138px;
  vertical-align: bottom;
}

.el-row {
  margin-bottom: 20px;
  &:last-child {
    margin-bottom: 0;
  }
}
.el-col {
  border-radius: 4px;
}
.bg-purple-dark {
  background: #99a9bf;
}
.bg-purple {
  background: #d3dce6;
}
.grid-content {
  border-radius: 4px;
  min-height: 10px;
}
.row-bg {
  padding: 10px 0;
  background-color: #f9fafc;
}
</style>
