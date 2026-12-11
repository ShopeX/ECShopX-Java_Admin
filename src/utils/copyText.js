/**
 * Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
 * See LICENSE file for license details.
 */

function toCopyString(text) {
  if (text == null || text === '') {
    return ''
  }
  return String(text)
}

export function fallbackCopyTextToClipboard(text) {
  const str = toCopyString(text)
  if (!str) {
    return Promise.reject(new Error('empty'))
  }
  return new Promise((resolve, reject) => {
    const textArea = document.createElement('textarea')
    textArea.value = str
    textArea.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()
    try {
      if (document.execCommand('copy')) {
        resolve()
      } else {
        reject(new Error('copy failed'))
      }
    } catch (e) {
      reject(e)
    } finally {
      document.body.removeChild(textArea)
    }
  })
}

/** @param {*} text 写入剪贴板的内容（会先转为字符串） */
export function copyTextToClipboard(text) {
  const str = toCopyString(text)
  if (!str) {
    return Promise.reject(new Error('empty'))
  }
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(str).catch(() => fallbackCopyTextToClipboard(str))
  }
  return fallbackCopyTextToClipboard(str)
}