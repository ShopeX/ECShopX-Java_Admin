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

/** 商品列表预售标签（Tailwind） */
export const PRESALE_LIST_TAG_CLASS = 'ml-1 cursor-default'

/** 列表行：is_presale + presale_flag（presale | deposit_presale） */
export function presaleListTagKey(row) {
  if (!row?.is_presale) return null
  return row.presale_flag === 'deposit_presale'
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

export function presaleDayjs(unix) {
  if (unix == null || unix === '') return null
  const n = Number(unix)
  return Number.isNaN(n) ? null : dayjs.unix(n)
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

/** Java GET /goods/items/:id/presale：配置与 skus 同级平铺在 data */
function mapGetPresaleConfig(data) {
  if (!data || typeof data !== 'object') return {}
  const out = {
    enabled: data.enabled,
    presale_type: data.presale_type,
    deposit_mode: data.deposit_mode,
    deposit_ratio: data.deposit_ratio,
    deposit_amount: data.deposit_amount,
    deposit_refundable: data.deposit_refundable,
    deposit_start: data.deposit_start,
    deposit_end: data.deposit_end,
    tail_start: data.tail_start,
    tail_end: data.tail_end,
    full_start: data.presale_type === 'full' ? data.window_start : data.full_start,
    full_end: data.presale_type === 'full' ? data.window_end : data.full_end,
    ship_rule: data.ship_rule,
    ship_date: data.ship_date,
    ship_days: data.ship_days,
    limit_enabled: data.limit_enabled,
    limit_num: data.limit_num,
    special_user_only: data.special_user_only,
    grade_ids: parseGradeIds(data.grade_ids),
    end_action: data.end_action,
    confirm_remove_from_limit_activities: data.confirm_remove_from_limit_activities
  }
  return out
}

/** 商品详情里的 presale（仅存配置时用；字段 snake_case） */
export function normalizePresaleConfig(source) {
  let presale = source ?? {}
  if (typeof presale === 'string') {
    presale = JSON.parse(presale)
  }
  return createPresaleData({
    ...presale,
    enabled: !!presale.enabled,
    deposit_refundable: !!presale.deposit_refundable,
    limit_enabled: !!presale.limit_enabled,
    special_user_only: !!presale.special_user_only,
    confirm_remove_from_limit_activities: !!presale.confirm_remove_from_limit_activities,
    grade_ids: parseGradeIds(presale.grade_ids)
  })
}

/** GET /goods/items/:id/presale（$api 已解包为 data 本体；直调 fetch 为 axios res） */
export function parsePresaleConfigResponse(raw) {
  const payload = raw?.data?.data ?? raw?.data ?? raw ?? {}
  return {
    presale: normalizePresaleConfig(mapGetPresaleConfig(payload)),
    end_status: payload.presale_status === 'ended' ? 'ended' : null,
    skus: payload.skus || [],
    member_level_options: payload.member_level_options || []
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
