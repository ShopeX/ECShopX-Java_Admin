<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<style lang="scss" scoped>
.comp-presale {
  :deep(.presale-sku-stock-input) {
    width: 150px;
  }
  :deep(.presale-ship-date-radio .el-radio__label),
  :deep(.presale-tail-days-radio .el-radio__label),
  :deep(.presale-deposit-ratio-radio .el-radio__label),
  :deep(.presale-deposit-amount-radio .el-radio__label) {
    padding-left: 8px;
  }
  :deep(.presale-deposit-ratio-select) {
    width: 100px;
  }
  :deep(.presale-deposit-amount-input) {
    width: 100px;
    vertical-align: middle;
  }
  :deep(.presale-ship-date-picker) {
    width: 200px;
  }
  :deep(.presale-ship-date-picker.el-input) {
    width: 200px;
  }
  :deep(.presale-ship-days-input) {
    width: 72px;
    vertical-align: middle;
  }
  :deep(.presale-form .el-form-item) {
    margin-bottom: 18px;
  }
  :deep(.presale-quota-item .el-form-item__content) {
    position: relative;
    z-index: 2;
  }
}
</style>

<template>
  <div class="w-full comp-presale">
    <div v-if="!hideSectionHead" class="sp-form">
      <div class="sp-form-group flex items-center justify-between">
        <span>{{ $t('presale.sectionTitle') }}</span>
        <span class="ml-4 shrink-0 text-sm font-normal leading-snug text-[#909399]">
          {{ $t('presale.sectionHint') }}
        </span>
      </div>
    </div>

    <div>
      <div
        :class="[
          plainPanel
            ? 'mt-0 border-0 bg-transparent p-0'
            : 'mt-4 rounded border border-[#ddd5ff] bg-[#fbfaff] p-5',
          hideSectionHead && !plainPanel ? '!mt-0' : ''
        ]"
      >
        <!-- 开关行 -->
        <div class="flex w-full items-center justify-between">
          <div class="flex-1">
            <div class="mb-1 text-sm font-bold text-[#283342]">{{ $t('presale.switchTitle') }}</div>
            <div class="mb-5 text-sm leading-relaxed text-[#8390a5]">{{ $t('presale.switchDesc') }}</div>
          </div>
          <div class="flex shrink-0 items-center text-sm text-[#606266]">
            <span>{{ $t('presale.off') }}</span>
            <el-switch
              v-model="value.enabled"
              class="mx-2"
              :disabled="disabled"
              active-color="#7047ff"
              inactive-color="#dcdfe6"
              @change="handleEnabledChange"
            />
            <span>{{ $t('presale.on') }}</span>
          </div>
        </div>

        <!-- 未开启 -->
        <div v-if="!value.enabled" class="text-sm leading-relaxed text-[#8390a5]">
          {{ $t('presale.offTip') }}
          <div v-if="giftEnabled" class="mt-2 text-[#E6A23C]">
            {{ $t('presale.hintGiftBlocksPresale') }}
          </div>
        </div>

        <!-- 已开启 -->
        <el-form
          v-else
          class="presale-form"
          :disabled="disabled"
          :label-width="plainPanel ? '120px' : '110px'"
        >
          <!-- 预售方式 -->
          <el-form-item :label="$t('presale.mode')" required>
            <el-radio-group v-model="value.presale_type">
              <el-radio label="full">{{ $t('presale.modeFull') }}</el-radio>
              <el-radio label="deposit">{{ $t('presale.modeDeposit') }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 全款：支付时间 -->
          <el-form-item v-if="!isDeposit" :label="$t('presale.payTime')" required>
            <el-date-picker
              v-model="fullRange"
              type="datetimerange"
              value-format="yyyy-MM-dd HH:mm:ss"
              :default-time="['00:00:00', '23:59:59']"
              :start-placeholder="$t('presale.startTime')"
              :end-placeholder="$t('presale.endTime')"
              :picker-options="pickerOptions"
            />
          </el-form-item>

          <!-- 定金：收取方式 -->
          <template v-if="isDeposit">
            <el-form-item :label="$t('presale.depositType')">
              <el-radio-group v-model="value.deposit_mode" class="presale-deposit-mode-group">
                <el-radio label="ratio" class="presale-deposit-ratio-radio">
                  <span class="inline-flex flex-wrap items-center">
                    {{ $t('presale.byRatio') }}
                    <template v-if="value.deposit_mode === 'ratio'">
                      <el-select
                        v-model="value.deposit_ratio"
                        class="presale-deposit-ratio-select mx-2"
                        :placeholder="$t('presale.ratioPlaceholder')"
                        @click.native.stop
                        @mousedown.native.stop
                      >
                        <el-option v-for="r in ratioOptions" :key="r" :label="r + '%'" :value="r" />
                      </el-select>
                      <span class="text-[#606266]">{{ $t('presale.ratioUnit') }}</span>
                    </template>
                  </span>
                </el-radio>
                <el-radio label="amount" class="presale-deposit-amount-radio">
                  <span class="inline-flex flex-wrap items-center">
                    {{ $t('presale.byAmount') }}
                    <template v-if="value.deposit_mode === 'amount'">
                      <el-input
                        v-model="depositAmountYuan"
                        type="number"
                        min="0"
                        class="presale-deposit-amount-input mx-2 !w-[100px]"
                        style="width: 100px"
                        :placeholder="$t('presale.amountPlaceholder')"
                        @click.native.stop
                        @mousedown.native.stop
                      />
                      <span class="text-[#606266]">{{ $t('presale.amountUnit') }}</span>
                    </template>
                  </span>
                </el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="value.deposit_mode === 'amount'" label=" ">
              <div class="text-sm leading-relaxed text-[#909399]">{{ $t('presale.amountHint') }}</div>
            </el-form-item>

            <!-- 定金是否可退 -->
            <el-form-item :label="$t('presale.refundable')">
              <el-radio-group v-model="value.deposit_refundable">
                <el-radio :label="true">{{ $t('presale.refundableYes') }}</el-radio>
                <el-radio :label="false">{{ $t('presale.refundableNo') }}</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="!value.deposit_refundable" label=" ">
              <div class="text-sm leading-relaxed text-[#909399]">{{ $t('presale.refundableNoHint') }}</div>
            </el-form-item>

            <!-- 定金支付时间 -->
            <el-form-item :label="$t('presale.depositPayTime')" required>
              <el-date-picker
                v-model="depositRange"
                type="datetimerange"
                value-format="yyyy-MM-dd HH:mm:ss"
                :default-time="['00:00:00', '23:59:59']"
                :start-placeholder="$t('presale.startTime')"
                :end-placeholder="$t('presale.endTime')"
                :picker-options="pickerOptions"
              />
            </el-form-item>

            <!-- 尾款支付时间 -->
            <el-form-item :label="$t('presale.balancePayTime')" required>
              <el-date-picker
                v-model="balanceRange"
                type="datetimerange"
                value-format="yyyy-MM-dd HH:mm:ss"
                :default-time="['00:00:00', '23:59:59']"
                :start-placeholder="$t('presale.startTime')"
                :end-placeholder="$t('presale.endTime')"
                :picker-options="pickerOptions"
              />
            </el-form-item>
          </template>

          <!-- 发货时间 -->
          <el-form-item :label="$t('presale.shipTime')" required>
            <el-radio-group v-model="value.ship_rule" class="presale-ship-rule-group">
              <el-radio label="specified_date" class="presale-ship-date-radio">
                <span class="inline-flex flex-wrap items-center">
                  {{ $t('presale.shipByDate') }}
                  <el-date-picker
                    v-if="value.ship_rule === 'specified_date'"
                    v-model="shipDatePicker"
                    type="date"
                    value-format="yyyy-MM-dd"
                    :placeholder="$t('presale.shipDatePlaceholder')"
                    :picker-options="shipDatePickerOptions"
                    class="presale-ship-date-picker ml-2"
                    @click.native.stop
                    @mousedown.native.stop
                  />
                </span>
              </el-radio>
              <el-radio v-if="isDeposit" label="tail_days" class="presale-tail-days-radio">
                <span class="inline-flex flex-wrap items-center">
                  {{ $t('presale.balancePrefix') }}
                  <template v-if="value.ship_rule === 'tail_days'">
                    <el-input
                      v-model="value.ship_days"
                      type="number"
                      min="1"
                      max="90"
                      class="presale-ship-days-input mx-1 !w-[72px]"
                      style="width: 72px"
                      @click.native.stop
                      @mousedown.native.stop
                    />
                    {{ $t('presale.shipDaysUnit') }}
                  </template>
                </span>
              </el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 预售结束后 -->
          <el-form-item :label="$t('presale.endAction')">
            <el-radio-group v-model="value.end_action">
              <el-radio label="normal_sale">{{ $t('presale.endOnSale') }}</el-radio>
              <el-radio label="offline">{{ $t('presale.endOffShelf') }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- 限购 -->
          <el-form-item :label="$t('presale.quota')" class="presale-quota-item">
            <div class="relative z-[2]">
              <div>
                <el-checkbox v-model="quotaEnabled">
                  {{ $t('presale.quotaLimit') }}
                </el-checkbox>
                <el-input
                  v-if="quotaEnabled"
                  v-model="value.limit_num"
                  type="number"
                  min="1"
                  max="9999"
                  class="ml-2 !w-[160px]"
                  :placeholder="$t('presale.quotaPlaceholder')"
                />
              </div>
              <div class="relative z-[3] mt-2">
                <el-checkbox v-model="memberEnabled">
                  {{ $t('presale.memberLimit') }}
                </el-checkbox>
              </div>
              <div v-if="memberEnabled" class="mt-2">
                <el-checkbox-group v-model="value.grade_ids">
                  <el-checkbox
                    v-for="grade in memberGradeList"
                    :key="grade.uid"
                    :label="grade.value"
                    class="mr-4 leading-8"
                  >
                    {{ grade.label }}
                  </el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </el-form-item>

          <el-form-item v-if="showSkuStock" :label="$t('presale.skuStock')" required>
            <div class="flex flex-wrap items-center gap-2">
              <el-input
                :value="value.presale_stock"
                type="number"
                step="1"
                min="0"
                max="999999"
                class="presale-sku-stock-input shrink-0 !w-[120px]"
                style="width: 150px"
                :placeholder="$t('presale.skuStockPlaceholder')"
                @input="onPresaleStockInput"
              />
              <span class="text-sm leading-relaxed text-[#909399]">{{ $t('presale.skuStockHint') }}</span>
            </div>
          </el-form-item>
        </el-form>

        <!-- 底部说明（放在 el-form 外，避免与表单项叠层抢点击） -->
        <template v-if="value.enabled">
          <div class="mt-3 text-sm leading-relaxed text-[#909399]">{{ $t('presale.footerTip1') }}</div>
          <div class="mt-2 text-sm leading-relaxed text-[#909399]">
            {{ $t('presale.footerTip2') }}
            <span class="cursor-default select-none text-[#7047ff] active:opacity-75">
              {{ $t('presale.footerLink') }}
            </span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import { getGradeList } from '@/api/membercard'
import { listVipGrade } from '@/api/cardticket'
import {
  DEPOSIT_RATIO_OPTIONS,
  PRESALE_MAX_DAYS,
  QUOTA_MAX,
  presaleUnixToPicker,
  presalePickerToUnix,
  presaleUnixToDatePicker,
  presaleDateToUnix,
  presaleDayjs,
  normalizePresaleStockInput,
  STOCK_MIN,
  STOCK_MAX
} from '../presale'

export default {
  name: 'CmPresaleForm',
  model: {
    prop: 'value',
    event: 'input'
  },
  props: {
    value: {
      type: Object,
      required: true
    },
    // 当前商品所有 SKU 的销售价，用于校验定金金额
    skuPriceList: {
      type: Array,
      default: () => []
    },
    disabled: {
      type: Boolean,
      default: false
    },
    /** 为 true 时隐藏组件内章节标题（由外层 SpForm group 等提供标题） */
    hideSectionHead: {
      type: Boolean,
      default: false
    },
    /** 无紫底边框，与 SpForm 区块风格一致 */
    plainPanel: {
      type: Boolean,
      default: false
    },
    /** 回显接口 memberLevelOptions，有值时优先展示 */
    memberLevelOptions: {
      type: Array,
      default: () => []
    },
    /** 单规格：在预售区块内展示 SKU 预售库存 */
    showSkuStock: {
      type: Boolean,
      default: false
    },
    /** 赠品已开启时禁止再开预售（F-210） */
    giftEnabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      ratioOptions: DEPOSIT_RATIO_OPTIONS,
      gradeList: [],
      vipGradeList: [],
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < dayjs().startOf('day').valueOf()
        }
      }
    }
  },
  computed: {
    isDeposit() {
      return this.value.presale_type === 'deposit'
    },
    depositAmountYuan: {
      get() {
        const c = this.value.deposit_amount
        if (c == null || c === '') return ''
        return Number(c) / 100
      },
      set(val) {
        if (val === '' || val == null) {
          this.$set(this.value, 'deposit_amount', null)
          return
        }
        const n = Number(val)
        this.$set(this.value, 'deposit_amount', Number.isNaN(n) ? null : Math.round(n * 100))
      }
    },
    shipDatePicker: {
      get() {
        return presaleUnixToDatePicker(this.value.ship_date)
      },
      set(val) {
        this.$set(this.value, 'ship_date', presaleDateToUnix(val))
      }
    },
    memberGradeList() {
      const opts = this.memberLevelOptions
      if (Array.isArray(opts) && opts.length) {
        return opts.map((item, index) => ({
          uid: `opt-${item.grade_id}-${index}`,
          value: Number(item.grade_id),
          label: item.grade_name
        }))
      }
      const grades = Array.isArray(this.gradeList) ? this.gradeList : []
      const vipGrades = Array.isArray(this.vipGradeList) ? this.vipGradeList : []
      const seen = new Set()
      const result = []

      const pushUnique = (entry) => {
        if (seen.has(entry.value)) return
        seen.add(entry.value)
        result.push(entry)
      }

      grades.forEach((item) => {
        pushUnique({
          uid: `grade-${item.grade_id}`,
          value: Number(item.grade_id),
          label: item.grade_name
        })
      })

      vipGrades.forEach((item, index) => {
        const vipId = item.vip_grade_id
        if (vipId == null) return
        pushUnique({
          uid: `vip-${vipId}-${index}`,
          value: Number(vipId),
          label: this.$t('presale.vipPrefix') + item.grade_name
        })
      })

      return result
    },
    shipDatePickerOptions() {
      return {
        disabledDate(time) {
          const max = dayjs().add(PRESALE_MAX_DAYS, 'day').endOf('day').valueOf()
          return time.getTime() < dayjs().startOf('day').valueOf() || time.getTime() > max
        }
      }
    },
    fullRange: {
      get() {
        return this.value.full_start && this.value.full_end
          ? [presaleUnixToPicker(this.value.full_start), presaleUnixToPicker(this.value.full_end)]
          : []
      },
      set(val) {
        const [start, end] = val || []
        this.$set(this.value, 'full_start', presalePickerToUnix(start))
        this.$set(this.value, 'full_end', presalePickerToUnix(end))
      }
    },
    depositRange: {
      get() {
        return this.value.deposit_start && this.value.deposit_end
          ? [
              presaleUnixToPicker(this.value.deposit_start),
              presaleUnixToPicker(this.value.deposit_end)
            ]
          : []
      },
      set(val) {
        const [start, end] = val || []
        this.$set(this.value, 'deposit_start', presalePickerToUnix(start))
        this.$set(this.value, 'deposit_end', presalePickerToUnix(end))
      }
    },
    balanceRange: {
      get() {
        return this.value.tail_start && this.value.tail_end
          ? [presaleUnixToPicker(this.value.tail_start), presaleUnixToPicker(this.value.tail_end)]
          : []
      },
      set(val) {
        const [start, end] = val || []
        this.$set(this.value, 'tail_start', presalePickerToUnix(start))
        this.$set(this.value, 'tail_end', presalePickerToUnix(end))
      }
    },
    quotaEnabled: {
      get() {
        return !!this.value.limit_enabled
      },
      set(val) {
        this.$set(this.value, 'limit_enabled', val)
        if (!val) {
          this.$set(this.value, 'limit_num', null)
        }
      }
    },
    memberEnabled: {
      get() {
        return !!this.value.special_user_only
      },
      set(val) {
        this.$set(this.value, 'special_user_only', val)
        if (!val) {
          this.$set(this.value, 'grade_ids', [])
        }
      }
    }
  },
  watch: {
    'value.presale_type'(type) {
      if (type === 'full') {
        this.$set(this.value, 'ship_rule', 'specified_date')
        this.$set(this.value, 'ship_days', null)
      }
    },
  },
  created() {
    if (!this.memberLevelOptions.length) {
      this.fetchGradeList()
    }
  },
  methods: {
    pickGradeArray(res) {
      if (!res) return []
      const payload = res.data?.data ?? res.data ?? res
      if (Array.isArray(payload)) return payload
      if (payload && Array.isArray(payload.list)) return payload.list
      return []
    },
    async fetchGradeList() {
      try {
        const [gradeRes, vipRes] = await Promise.all([getGradeList(), listVipGrade()])
        this.gradeList = this.pickGradeArray(gradeRes)
        this.vipGradeList = this.pickGradeArray(vipRes)
      } catch (e) {
        this.gradeList = []
        this.vipGradeList = []
      }
    },
    handleEnabledChange(enabled) {
      if (enabled && this.giftEnabled) {
        this.$set(this.value, 'enabled', false)
        this.$message.error(this.$t('presale.errGiftBlocksPresale'))
        this.syncPresaleValue()
        return
      }
      if (enabled) {
        if (!this.value.presale_type) this.$set(this.value, 'presale_type', 'full')
        if (!this.value.ship_rule) this.$set(this.value, 'ship_rule', 'specified_date')
        if (!this.value.end_action) this.$set(this.value, 'end_action', 'normal_sale')
      }
      this.$emit('toggle', enabled)
      this.syncPresaleValue()
    },
    syncPresaleValue() {
      this.$emit('input', this.value)
    },
    onPresaleStockInput(val) {
      this.$set(this.value, 'presale_stock', normalizePresaleStockInput(val))
      this.syncPresaleValue()
    },
    minSkuPrice() {
      const prices = (this.skuPriceList || [])
        .map((p) => Number(p))
        .filter((p) => !isNaN(p) && p > 0)
      return prices.length ? Math.min(...prices) : 0
    },
    /**
     * 前端即时校验，返回 { valid, message }
     * 服务端仍会做一次强校验（命中直接拒绝保存）
     */
    validate() {
      if (!this.value.enabled) return { valid: true }

      const v = this.value
      const fail = (message) => ({ valid: false, message })

      if (!v.presale_type) return fail(this.$t('presale.errMode'))

      if (v.presale_type === 'full') {
        if (v.full_start == null || v.full_end == null) return fail(this.$t('presale.errFullTime'))
        const fs = presaleDayjs(v.full_start)
        const fe = presaleDayjs(v.full_end)
        if (fs && fe && fs.isAfter(fe)) return fail(this.$t('presale.errTimeOrder'))
      }

      if (v.presale_type === 'deposit') {
        if (v.deposit_mode === 'ratio') {
          if (!DEPOSIT_RATIO_OPTIONS.includes(Number(v.deposit_ratio))) {
            return fail(this.$t('presale.errRatio'))
          }
        } else {
          const amountYuan = Number(v.deposit_amount) / 100
          if (!(amountYuan > 0)) return fail(this.$t('presale.errDepositAmount'))
          const minPrice = this.minSkuPrice()
          if (minPrice && amountYuan >= minPrice) return fail(this.$t('presale.errDepositAmount'))
        }

        if (v.deposit_start == null || v.deposit_end == null) {
          return fail(this.$t('presale.errDepositTime'))
        }
        const ds = presaleDayjs(v.deposit_start)
        const de = presaleDayjs(v.deposit_end)
        if (ds && de && ds.isAfter(de)) return fail(this.$t('presale.errTimeOrder'))
        if (v.tail_start == null || v.tail_end == null) return fail(this.$t('presale.errBalanceTime'))
        const ts = presaleDayjs(v.tail_start)
        const te = presaleDayjs(v.tail_end)
        if (ts && te && ts.isAfter(te)) return fail(this.$t('presale.errTimeOrder'))
        if (ts && de && ts.isBefore(de)) return fail(this.$t('presale.errBalanceAfterDeposit'))
        if (v.ship_rule === 'tail_days') {
          const days = Number(v.ship_days)
          if (!(days >= 1 && days <= PRESALE_MAX_DAYS) || !Number.isInteger(days)) {
            return fail(this.$t('presale.errShipDays'))
          }
        }
      }

      if (v.ship_rule === 'specified_date') {
        if (v.ship_date == null) return fail(this.$t('presale.errShipDate'))
        const sd = presaleDayjs(v.ship_date)
        const max = dayjs().add(PRESALE_MAX_DAYS, 'day').endOf('day')
        if (sd && sd.isAfter(max)) return fail(this.$t('presale.errShipDateMax'))
      }

      if (v.limit_enabled) {
        const quota = Number(v.limit_num)
        if (
          v.limit_num === '' ||
          v.limit_num == null ||
          !(quota >= 1 && quota <= QUOTA_MAX) ||
          !Number.isInteger(quota)
        ) {
          return fail(this.$t('presale.errQuota'))
        }
      }

      if (v.special_user_only && (!v.grade_ids || v.grade_ids.length === 0)) {
        return fail(this.$t('presale.errMember'))
      }

      if (this.showSkuStock) {
        const raw = v.presale_stock
        const stock = Number(raw)
        if (
          raw === '' ||
          raw == null ||
          Number.isNaN(stock) ||
          !Number.isInteger(stock) ||
          stock < STOCK_MIN ||
          stock > STOCK_MAX
        ) {
          return { valid: false, message: this.$t('presale.errSkuStock') }
        }
      }

      return { valid: true }
    },
    /**
     * 生成提交参数：
     * - 关闭预售时只提交 enabled=false，其余字段不下发（PRD：保留数据但不提交）
     * - 按预售方式裁剪无关字段
     */
    buildParams() {
      const v = this.value
      if (!v.enabled) return { enabled: false }

      const common = {
        enabled: true,
        presale_type: v.presale_type,
        ship_rule: v.ship_rule,
        ship_date: v.ship_rule === 'specified_date' ? v.ship_date : null,
        ship_days: v.ship_rule === 'tail_days' ? Number(v.ship_days) : null,
        limit_enabled: !!v.limit_enabled,
        limit_num: v.limit_enabled ? Number(v.limit_num) : null,
        special_user_only: !!v.special_user_only,
        grade_ids: v.special_user_only ? (v.grade_ids || []).map((id) => Number(id)) : [],
        end_action: v.end_action || 'normal_sale',
        confirm_remove_from_limit_activities: !!v.confirm_remove_from_limit_activities
      }

      let payload
      if (v.presale_type === 'full') {
        payload = {
          ...common,
          full_start: v.full_start,
          full_end: v.full_end
        }
      } else {
        payload = {
          ...common,
          deposit_mode: v.deposit_mode,
          deposit_ratio: v.deposit_mode === 'ratio' ? Number(v.deposit_ratio) : null,
          deposit_amount: v.deposit_mode === 'amount' ? Number(v.deposit_amount) : null,
          deposit_refundable: !!v.deposit_refundable,
          deposit_start: v.deposit_start,
          deposit_end: v.deposit_end,
          tail_start: v.tail_start,
          tail_end: v.tail_end
        }
      }
      if (this.showSkuStock) {
        payload.presale_stock = Number(v.presale_stock)
      }
      return payload
    }
  }
}
</script>
