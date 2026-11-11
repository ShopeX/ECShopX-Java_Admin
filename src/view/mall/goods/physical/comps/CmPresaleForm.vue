<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<style lang="scss" scoped>
.comp-presale {
  width: 100%;
  .form-block-head {
    border-bottom: 1px solid #efefef;
    &::after {
      display: block;
      content: '';
      clear: both;
    }
    .block-head-hd {
      font-weight: bold;
      color: #333;
      height: 40px;
      line-height: 40px;
      float: left;
    }
    .block-head-ft {
      height: 40px;
      line-height: 40px;
      float: right;
      color: #909399;
      font-size: 12px;
    }
  }
  .form-block-body--no-head .presale-panel {
    margin-top: 0;
  }
  .presale-panel {
    background: #fbfaff;
    border: 1px solid #ddd5ff;
    border-radius: 4px;
    padding: 20px;
    margin-top: 16px;

    &--plain {
      background: transparent;
      border: none;
      border-radius: 0;
      padding: 0;
      margin-top: 0;
    }
  }
  .panel-title {
    font-size: 14px;
    font-weight: bold;
    color: #283342;
    margin-bottom: 4px;
  }
  .panel-desc {
    font-size: 12px;
    color: #8390a5;
    margin-bottom: 20px;
  }
  .panel-off-tip {
    font-size: 13px;
    color: #8390a5;
  }
  .switch-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }
  .switch-row-left {
    flex: 1;
  }
  .switch-row-right {
    display: flex;
    align-items: center;
    font-size: 13px;
    color: #606266;
    .el-switch {
      margin: 0 8px;
    }
  }
  .range-sep {
    margin: 0 8px;
    color: #606266;
  }
  .field-hint {
    font-size: 12px;
    color: #909399;
    line-height: 20px;
  }
  .field-error {
    font-size: 12px;
    color: #f56c6c;
    line-height: 20px;
  }
  .panel-footer-tip {
    font-size: 12px;
    color: #909399;
    line-height: 22px;
    margin-top: 8px;
  }
  .presale-link {
    color: #7047ff;
    cursor: default;
    user-select: none;
    &:active {
      opacity: 0.75;
    }
  }
  .member-level {
    margin-right: 16px;
    line-height: 32px;
  }
  .inline-block {
    display: inline-block;
  }
  .el-form-item {
    margin-bottom: 18px;
  }
  .presale-quota-item {
    .el-form-item__content {
      position: relative;
      z-index: 2;
    }
  }
  .presale-quota-block {
    position: relative;
    z-index: 2;
  }
  .presale-member-row {
    margin-top: 8px;
    position: relative;
    z-index: 3;
  }
  .presale-member-levels {
    margin-top: 8px;
  }
}
</style>

<template>
  <div class="comp-presale">
    <div v-if="!hideSectionHead" class="form-block-head clearfix">
      <div class="block-head-hd">{{ $t('presale.sectionTitle') }}</div>
      <div class="block-head-ft">{{ $t('presale.sectionHint') }}</div>
    </div>

    <div class="form-block-body" :class="{ 'form-block-body--no-head': hideSectionHead }">
      <div class="presale-panel" :class="{ 'presale-panel--plain': plainPanel }">
        <!-- 开关行 -->
        <div class="switch-row">
          <div class="switch-row-left">
            <div class="panel-title">{{ $t('presale.switchTitle') }}</div>
            <div class="panel-desc">{{ $t('presale.switchDesc') }}</div>
          </div>
          <div class="switch-row-right">
            <span>{{ $t('presale.off') }}</span>
            <el-switch
              v-model="value.enabled"
              :disabled="disabled"
              active-color="#7047ff"
              inactive-color="#dcdfe6"
              @change="handleEnabledChange"
            />
            <span>{{ $t('presale.on') }}</span>
          </div>
        </div>

        <!-- 未开启 -->
        <div v-if="!value.enabled" class="panel-off-tip">
          {{ $t('presale.offTip') }}
        </div>

        <!-- 已开启 -->
        <el-form v-else :disabled="disabled" :label-width="plainPanel ? '120px' : '110px'">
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
              <el-radio-group v-model="value.deposit_mode">
                <el-radio label="ratio">{{ $t('presale.byRatio') }}</el-radio>
                <el-radio label="amount">{{ $t('presale.byAmount') }}</el-radio>
              </el-radio-group>

              <span
                v-if="value.deposit_mode === 'ratio'"
                class="inline-block"
                style="margin-left: 12px"
              >
                <el-select
                  v-model="value.deposit_ratio"
                  :placeholder="$t('presale.ratioPlaceholder')"
                  style="width: 140px"
                >
                  <el-option v-for="r in ratioOptions" :key="r" :label="r + '%'" :value="r" />
                </el-select>
                <span class="range-sep">{{ $t('presale.ratioUnit') }}</span>
              </span>

              <span
                v-if="value.deposit_mode === 'amount'"
                class="inline-block"
                style="margin-left: 12px"
              >
                <el-input
                  v-model="depositAmountYuan"
                  type="number"
                  min="0"
                  style="width: 160px"
                  :placeholder="$t('presale.amountPlaceholder')"
                />
                <span class="range-sep">{{ $t('presale.amountUnit') }}</span>
              </span>
            </el-form-item>

            <el-form-item v-if="value.deposit_mode === 'amount'" label=" ">
              <div class="field-hint">{{ $t('presale.amountHint') }}</div>
            </el-form-item>

            <!-- 定金是否可退 -->
            <el-form-item :label="$t('presale.refundable')">
              <el-radio-group v-model="value.deposit_refundable">
                <el-radio :label="true">{{ $t('presale.refundableYes') }}</el-radio>
                <el-radio :label="false">{{ $t('presale.refundableNo') }}</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item v-if="!value.deposit_refundable" label=" ">
              <div class="field-hint">{{ $t('presale.refundableNoHint') }}</div>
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
            <el-radio-group v-model="value.ship_rule">
              <el-radio label="specified_date">{{ $t('presale.shipByDate') }}</el-radio>
              <el-radio v-if="isDeposit" label="tail_days">{{ $t('presale.balancePrefix') }}</el-radio>
            </el-radio-group>
            <span v-if="value.ship_rule === 'specified_date'" class="inline-block" style="margin-left: 8px">
              <el-date-picker
                v-model="shipDatePicker"
                type="datetime"
                value-format="yyyy-MM-dd HH:mm:ss"
                :default-time="'23:59:59'"
                :placeholder="$t('presale.shipDatePlaceholder')"
                :picker-options="shipDatePickerOptions"
              />
            </span>
            <span v-if="isDeposit && value.ship_rule === 'tail_days'" class="inline-block" style="margin-left: 8px">
              <el-input
                v-model="value.ship_days"
                type="number"
                min="1"
                max="90"
                style="width: 120px; margin: 0 8px"
              />
              <span>{{ $t('presale.shipDaysUnit') }}</span>
            </span>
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
            <div class="presale-quota-block">
              <div class="presale-quota-row">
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
              <div class="presale-member-row">
                <el-checkbox v-model="memberEnabled">
                  {{ $t('presale.memberLimit') }}
                </el-checkbox>
              </div>
              <div v-if="memberEnabled" class="presale-member-levels">
                <el-checkbox-group v-model="value.grade_ids">
                  <el-checkbox
                    v-for="grade in memberGradeList"
                    :key="grade.uid"
                    :label="grade.value"
                    class="member-level"
                  >
                    {{ grade.label }}
                  </el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </el-form-item>

          <el-form-item v-if="showSkuStock" :label="$t('presale.skuStock')" required>
            <el-input
              :value="value.presale_stock"
              type="number"
              step="1"
              min="0"
              max="999999"
              style="width: 200px"
              :placeholder="$t('presale.skuStockPlaceholder')"
              @input="onPresaleStockInput"
            />
          </el-form-item>
        </el-form>

        <!-- 底部说明（放在 el-form 外，避免与表单项叠层抢点击） -->
        <template v-if="value.enabled">
          <div class="panel-footer-tip">{{ $t('presale.footerTip1') }}</div>
          <div class="panel-footer-tip">
            {{ $t('presale.footerTip2') }}
            <span class="presale-link">{{ $t('presale.footerLink') }}</span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import { getGradeList } from '@/api/membercard'
import { listVipGrade } from '@/api/member'
import {
  DEPOSIT_RATIO_OPTIONS,
  PRESALE_MAX_DAYS,
  QUOTA_MAX,
  presaleUnixToPicker,
  presalePickerToUnix,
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
        return presaleUnixToPicker(this.value.ship_date)
      },
      set(val) {
        this.$set(this.value, 'ship_date', presalePickerToUnix(val))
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
