/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 *
 * 库存规则 Admin（Apifox ECX-JAVA /api/v1/goods/inventory-rule/*）
 * 目录 100457582 全局；100457583 门店+商品覆盖
 */
import { fetch } from './request'

/** 100457582 — 店铺全局库存规则读取 */
export function getGlobalInventorySourceRule(query) {
  return fetch({
    url: '/goods/inventory-rule/global',
    method: 'get',
    params: query,
    showError: false
  })
}

/** 100457582 — 店铺全局库存规则保存 */
export function saveGlobalInventorySourceRule(params) {
  return fetch({
    url: '/goods/inventory-rule/global',
    method: 'post',
    params,
    showError: false
  })
}

/** 100457583 — 门店商品库存规则列表 */
export function listInventorySourceOverrideRules(query) {
  return fetch({
    url: '/goods/inventory-rule/override/list',
    method: 'get',
    params: query,
    showError: false
  })
}

/** 100457583 — 门店商品库存规则详情 */
export function getInventoryRuleOverrideDetail(query) {
  return fetch({
    url: '/goods/inventory-rule/override/detail',
    method: 'get',
    params: query,
    showError: false
  })
}

/** 100457583 — 门店商品库存规则保存（新建/编辑） */
export function saveInventorySourceOverrideRule(params) {
  return fetch({
    url: '/goods/inventory-rule/override/save',
    method: 'post',
    params,
    showError: false
  })
}

/** 100457583 — 删除门店商品库存规则 */
export function deleteInventorySourceOverrideRule(ruleId, params) {
  return fetch({
    url: `/goods/inventory-rule/override/${ruleId}`,
    method: 'delete',
    params,
    showError: false
  })
}

/** 100457583 — 门店商品生效库存规则（联调/调试） */
export function getEffectiveInventoryRule(query) {
  return fetch({
    url: '/goods/inventory-rule/override/effective',
    method: 'get',
    params: query,
    showError: false
  })
}

/** 100457583 — 查看弹窗：参与门店分页 */
export function listInventoryRuleOverrideDistributors(query) {
  return fetch({
    url: '/goods/inventory-rule/override/distributors',
    method: 'get',
    params: query,
    showError: false
  })
}

/** 100457583 — 查看弹窗：适用产品分页（SPU） */
export function listInventoryRuleOverrideGoods(query) {
  return fetch({
    url: '/goods/inventory-rule/override/items',
    method: 'get',
    params: query,
    showError: false
  })
}

/** 100457583 — 批量移出门店（至少保留 1 家，需 config_version） */
export function batchRemoveInventoryRuleDistributors(params) {
  return fetch({
    url: '/goods/inventory-rule/override/distributors/remove',
    method: 'post',
    params,
    showError: false
  })
}

/** 100457583 — 批量移出产品（SPU，全商品规则不可用，至少保留 1 个） */
export function batchRemoveInventoryRuleGoods(params) {
  return fetch({
    url: '/goods/inventory-rule/override/goods/remove',
    method: 'post',
    params,
    showError: false
  })
}