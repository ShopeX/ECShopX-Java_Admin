/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 *
 * Admin MCP 设置：GET/POST /api/v1/setting/mcp
 */
import { fetch } from './request'

export function getMcpSetting(query) {
  return fetch({
    url: '/setting/mcp',
    method: 'get',
    params: query,
    showError: false
  })
}

export function saveMcpSetting(params) {
  return fetch({
    url: '/setting/mcp',
    method: 'post',
    params
  })
}
