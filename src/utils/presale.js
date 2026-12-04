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
/**
 * 后管行/详情是否带某个后端下发的操作按钮（app_info.buttons）。
 * 返回 true / false；app_info 缺失时返回 null，由调用方回退到旧规则。
 */
export function hasAppButton(row, type) {
  const appInfo = row?.app_info
  if (!appInfo || !Array.isArray(appInfo.buttons)) return null
  return appInfo.buttons.some((btn) => btn && String(btn.type ?? btn.key ?? '') === type)
}

/**
 * 取消订单弹窗的预售退款说明 key（ECX-11636）；非定金预售返回 null。
 *
 * @param {object} presaleDetail 订单 presaleDetail
 * @param {number} nowSeconds 当前时间（秒），便于测试注入
 */
export function presaleCancelTipKey(presaleDetail, nowSeconds = Math.floor(Date.now() / 1000)) {
  if (!presaleDetail || presaleDetail.is_presale !== true) return null
  if (String(presaleDetail.presale_type) === 'full') return null

  const current = presaleDetail?.progress?.current || ''
  const refundable = presaleDetail.deposit_refundable === true

  if (current === 'delivery_or_ziti') {
    return refundable ? 'presale.cancelTipFullRefund' : 'presale.cancelTipTailOnly'
  }
  if (current === 'tail') {
    const tailStart = Number(presaleDetail?.tail_window?.tail_start || 0)
    // 未进尾款期：按退款矩阵后管一律退定金
    if (tailStart > 0 && nowSeconds < tailStart) return 'presale.cancelTipRefundDeposit'
    return refundable ? 'presale.cancelTipRefundDeposit' : 'presale.cancelTipNoDeposit'
  }
  return null
}
