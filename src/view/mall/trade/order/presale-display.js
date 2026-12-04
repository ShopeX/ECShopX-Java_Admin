/**
 * 订单 presaleDetail — 按接口枚举值映射展示文案（i18n）
 */

import moment from 'moment'
import { ORDER_STATUS_MAP } from '@/consts'

const PRESALE_TYPE_I18N = {
  deposit: 'presale.modeDeposit',
  full: 'presale.modeFull'
}

const PRESALE_PROGRESS_I18N = {
  deposit: 'presale.progressNodeDeposit',
  tail: 'presale.progressNodeTail',
  full: 'presale.progressNodeFull',
  wait_deposit: 'presale.progressNodeWaitDeposit',
  wait_tail: 'presale.progressNodeWaitTail',
  wait_full: 'presale.progressNodeWaitFull',
  delivery_or_ziti: 'presale.progressNodeDeliveryOrZiti'
}

const NODE_TYPE_I18N = {
  deposit: 'presale.orderPayPhaseDeposit',
  tail: 'presale.orderPayPhaseTail',
  full: 'presale.orderPayPhaseFull'
}

function mapEnum(value, map, t) {
  if (value == null || value === '') return ''
  const code = String(value).toLowerCase()
  const key = map[code]
  if (key && t) return t(key)
  return String(value)
}

export function presaleTypeLabel(presaleType, t) {
  return mapEnum(presaleType, PRESALE_TYPE_I18N, t)
}

export function presaleProgressLabel(current, t) {
  return mapEnum(current, PRESALE_PROGRESS_I18N, t)
}

export function presaleNodePayStatusLabel(payStatus) {
  if (payStatus == null || payStatus === '') return '-'
  const code = String(payStatus).toUpperCase()
  return ORDER_STATUS_MAP[code]?.label || payStatus
}

export function presaleOrderStatusText(row) {
  return row?.order_status_msg || ''
}

export function presaleTypeMsg(row, t) {
  const pd = row?.presaleDetail
  if (!pd || pd.is_presale !== true) return ''
  return presaleTypeLabel(pd.presale_type, t)
}

export function isPresaleOrder(row) {
  return row?.presaleDetail?.is_presale === true
}

export function formatPresalePaySection(presaleDetail, feeSymbol = '¥', t) {
  if (!presaleDetail || presaleDetail.is_presale !== true) return null
  const nodes = (presaleDetail.nodes || []).map((node) => {
    const amountFen = node.cash_payable ?? node.amount
    const amountText =
      amountFen != null && amountFen !== ''
        ? `${feeSymbol}${(Number(amountFen) / 100).toFixed(2)}`
        : '-'
    return {
      phaseText: mapEnum(node.node_type, NODE_TYPE_I18N, t) || node.node_type || '-',
      amountText,
      payStatusText: presaleNodePayStatusLabel(node.pay_status)
    }
  })
  const shipTs = presaleDetail.shipping?.estimated_ship_at
  const shipDateText =
    shipTs != null && shipTs !== '' ? moment.unix(Number(shipTs)).format('YYYY-MM-DD HH:mm:ss') : ''
  return { nodes, shipDateText, presale_type: presaleDetail.presale_type }
}