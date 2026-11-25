/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 *
 * ECX-11182 库存规则 API 预留（path 待 ECX-11183 / 11185 确认，见 ECX-11182-inventory-source-rules.md）
 * 标准版 B2C 使用；BBC 不接。页面侧直接用 VERSION_STANDARD() 判断即可。
 */
import { fetch } from './request'

/** ECX-11183 全局规则 */
export function getGlobalInventorySourceRule(query) {
  return fetch({
    url: '/inventory/source-rules/global',
    method: 'get',
    params: query,
    showError: false
  })
}

export function saveGlobalInventorySourceRule(params) {
  return fetch({
    url: '/inventory/source-rules/global',
    method: 'put',
    params,
    showError: false
  })
}

/** ECX-11185 门店+商品覆盖（path/方法待定） */
export function saveInventorySourceOverrideRule(params) {
  return fetch({
    url: '/inventory/source-rules/overrides',
    method: 'post',
    params,
    showError: false
  })
}

export function restoreInventorySourceOverrideRule(params) {
  return fetch({
    url: '/inventory/source-rules/overrides/restore',
    method: 'post',
    params,
    showError: false
  })
}

export function listInventorySourceOverrideRules(query) {
  return fetch({
    url: '/inventory/source-rules/overrides',
    method: 'get',
    params: query,
    showError: false
  })
}

export function deleteInventorySourceOverrideRule(ruleId, params) {
  return fetch({
    url: `/inventory/source-rules/overrides/${ruleId}`,
    method: 'delete',
    params,
    showError: false
  })
}