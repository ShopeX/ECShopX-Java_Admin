/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 */
import { fetch } from './request'

export function listHotwords(params) {
  return fetch({ url: '/goods/hotwords', method: 'get', params })
}

export function getHotwordDetail(id) {
  return fetch({ url: `/goods/hotwords/${id}`, method: 'get' })
}

export function saveHotword(data) {
  return fetch({ url: '/goods/hotwords', method: 'post', data })
}

export function removeHotword(id) {
  return fetch({ url: `/goods/hotwords/${id}`, method: 'delete' })
}

export function uploadHotwordImage(file) {
  return fetch({
    url: '/goods/hotwords/image',
    method: 'post',
    data: {
      file,
      isUploadFile: true
    }
  })
}