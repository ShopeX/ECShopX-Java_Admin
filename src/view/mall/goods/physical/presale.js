/**
 * 商品级预售（ECX-10653）— 与 GoodsPresaleConfigSaveRequest 字段对齐（snake_case）
 */

import dayjs from 'dayjs'

export const PRESALE_MAX_DAYS = 90
export const QUOTA_MAX = 9999
export const STOCK_MIN = 0
export const STOCK_MAX = 999999
export const PRESALE_STOCK_DEFAULT = 100
export const DEPOSIT_RATIO_OPTIONS = [10, 20, 30, 40, 50]

/** F-210 / ECX-10836：预售与赠品不可同时开启 */
export const PRESALE_GIFT_CONFLICT_CODE = 'PRESALE_GIFT_CONFLICT'

export function isGiftEnabled(val) {
  return val === true || val === 1 || val === '1'
}

export function isPresaleGiftConflict(presaleEnabled, isGift) {
  return !!presaleEnabled && isGiftEnabled(isGift)
}

export function isPresaleGiftConflictError(err) {
  const payload = err?.data ?? err?.response?.data ?? err
  const code = payload?.status_code ?? payload?.error_code ?? payload?.code
  return code === PRESALE_GIFT_CONFLICT_CODE
}

/** 商品列表预售标签（Tailwind）；标签已单独成行，勿加左侧外边距 */
export const PRESALE_LIST_TAG_CLASS = 'cursor-default'

/** 列表行：is_presale + presale_type（full | deposit） */
export function presaleListTagKey(row) {
  if (!row?.is_presale) return null
  return row.presale_type === 'deposit'
    ? 'presale.listTagDeposit'
    : 'presale.listTagPresale'
}

/** SKU 预售库存：仅允许 0~999999 整数 */
export function normalizePresaleStockInput(val) {
  if (val === '' || val === null || val === undefined) return ''
  const n = Number(val)
  if (Number.isNaN(n)) return ''
  const intVal = Math.trunc(n)
  if (intVal < STOCK_MIN) return STOCK_MIN
  if (intVal > STOCK_MAX) return STOCK_MAX
  return intVal
}

export function createPresaleData(overrides = {}) {
  return {
    enabled: false,
    presale_type: 'full',
    deposit_mode: 'ratio',
    deposit_ratio: 10,
    deposit_amount: null,
    deposit_refundable: false,
    deposit_start: null,
    deposit_end: null,
    tail_start: null,
    tail_end: null,
    full_start: null,
    full_end: null,
    ship_rule: 'specified_date',
    ship_date: null,
    ship_days: null,
    limit_enabled: false,
    limit_num: null,
    special_user_only: false,
    grade_ids: [],
    end_action: 'normal_sale',
    confirm_remove_from_limit_activities: false,
    /** 单规格预售库存（提交在 presale.presale_stock；多规格仍在 spec_items） */
    presale_stock: '',
    ...overrides
  }
}

export function presaleUnixToPicker(unix) {
  if (unix === '' || unix == null) return ''
  const n = Number(unix)
  if (Number.isNaN(n) || n <= 0) return ''
  return dayjs.unix(n).format('YYYY-MM-DD HH:mm:ss')
}

export function presalePickerToUnix(str) {
  if (!str) return null
  const t = dayjs(str)
  return t.isValid() ? t.unix() : null
}

/** 指定发货日：仅年月日，存 unix（当日 23:59:59） */
export function presaleUnixToDatePicker(unix) {
  if (unix === '' || unix == null) return ''
  const n = Number(unix)
  if (Number.isNaN(n) || n <= 0) return ''
  return dayjs.unix(n).format('YYYY-MM-DD')
}

export function presaleDateToUnix(dateStr) {
  if (!dateStr) return null
  const t = dayjs(dateStr).endOf('day')
  return t.isValid() ? t.unix() : null
}

export function presaleDayjs(unix) {
  if (unix == null || unix === '') return null
  const n = Number(unix)
  return Number.isNaN(n) ? null : dayjs.unix(n)
}

function parsePresaleEnabled(val) {
  return val === true || val === 1 || val === '1' || val === 'true'
}

/** 后端 grade_ids 现网为 JSON 字符串，如 "[17,28]" */
function parseGradeIds(raw) {
  if (Array.isArray(raw)) {
    return raw.map((id) => Number(id)).filter((id) => !Number.isNaN(id))
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((id) => Number(id)).filter((id) => !Number.isNaN(id))
  }
  return []
}

/** 商品详情 presale 对象（与保存 presale 字段一致，snake_case） */
export function normalizePresaleConfig(source) {
  let presale = source ?? {}
  if (typeof presale === 'string') {
    presale = JSON.parse(presale)
  }
  const { presale_stock: _stock, skus: _skus, member_level_options: _ml, ...config } = presale
  return createPresaleData({
    ...config,
    enabled: parsePresaleEnabled(config.enabled),
    deposit_refundable: !!config.deposit_refundable,
    limit_enabled: !!config.limit_enabled,
    special_user_only: !!config.special_user_only,
    confirm_remove_from_limit_activities: !!config.confirm_remove_from_limit_activities,
    grade_ids: parseGradeIds(config.grade_ids),
    presale_stock:
      _stock != null && _stock !== ''
        ? _stock
        : config.presale_stock != null && config.presale_stock !== ''
          ? config.presale_stock
          : ''
  })
}

function presaleSkusFromDetail(detail) {
  if (detail.presale_skus?.length) return detail.presale_skus
  if (detail.presale?.skus?.length) return detail.presale.skus
  if (!Array.isArray(detail.spec_items)) return []
  return detail.spec_items
  .filter((row) => row.item_id != null && row.presale_stock != null && row.presale_stock !== '')
  .map((row) => ({ item_id: row.item_id, presale_stock: row.presale_stock }))
}

/** 商品详情 GET /goods/items/:id 回显预售（不再单独请求 presale 接口） */
export function parsePresaleFromItemDetail(detail) {
  if (!detail || typeof detail !== 'object') {
    return {
      presale: createPresaleData(),
      end_status: null,
      skus: [],
      member_level_options: []
    }
  }
  const presaleRaw = detail.presale ?? {}
  const presale = normalizePresaleConfig(presaleRaw)
  const topStock = detail.presale_stock
  if ((presale.presale_stock === '' || presale.presale_stock == null) && topStock != null && topStock !== '') {
    presale.presale_stock = topStock
  }
  const status = detail.presale_status ?? presaleRaw.presale_status
  return {
    presale,
    end_status: status === 'ended' ? 'ended' : null,
    skus: presaleSkusFromDetail(detail),
    member_level_options:
      detail.member_level_options || presaleRaw.member_level_options || []
  }
}

/** 将回显 skus 的 presale_stock 写入规格行 */
export function applyPresaleSkuStocks(skus, { isSpecs, specParams, specItems, presaleData }) {
  if (!Array.isArray(skus) || !skus.length) return
  const map = new Map()
  skus.forEach((s) => {
    const id = s.item_id
    if (id != null && s.presale_stock != null) {
      map.set(Number(id), s.presale_stock)
    }
  })
  if (!isSpecs) {
    if (specParams?.item_id != null) {
      const stock = map.get(Number(specParams.item_id))
      if (stock != null && presaleData) presaleData.presale_stock = stock
    } else if (presaleData && skus.length === 1) {
      presaleData.presale_stock = skus[0].presale_stock
    }
    return
  }
  ;(specItems || []).forEach((row) => {
    const id = row.item_id
    if (id == null) return
    const stock = map.get(Number(id))
    if (stock != null) row.presale_stock = stock
  })
}
