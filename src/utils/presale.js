/**
 * 商品预售：列表展示与列表/选品查询筛选（ECX-11139 等）
 */

/** 商品列表预售标签（Tailwind）；标签已单独成行，勿加左侧外边距 */
export const PRESALE_LIST_TAG_CLASS = 'cursor-default'

/** 列表行：is_presale + presale_type（full | deposit） */
export function presaleListTagKey(row) {
  if (!row?.is_presale) return null
  return row.presale_type === 'deposit'
    ? 'presale.listTagDeposit'
    : 'presale.listTagPresale'
}

/** 是否预售筛选：全部 = null（不发送参数）、是 = 1、否 = 0 */
export const PRESALE_FILTER_YES = 1
export const PRESALE_FILTER_NO = 0

/** 把下拉/入参取值归一为 1、0 或 null（全部） */
export function normalizePresaleFilter(value) {
  if (value === 1 || value === '1' || value === true) return PRESALE_FILTER_YES
  if (value === 0 || value === '0' || value === false) return PRESALE_FILTER_NO
  return null
}

/** 生成查询参数：全部时移除 is_presale 键，其余保持原样（不修改入参） */
export function buildPresaleQuery(params = {}) {
  const next = { ...params }
  const normalized = normalizePresaleFilter(params.is_presale)
  if (normalized === null) {
    delete next.is_presale
  } else {
    next.is_presale = normalized
  }
  return next
}

/**
 * 选品弹窗的初始取值。
 * locked 为 true 表示该业务入口只允许非预售商品，固定传 0。
 */
export function pickerPresaleQuery(locked) {
  return locked ? PRESALE_FILTER_NO : null
}