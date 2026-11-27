import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'review-showcase',
  scope: 'template',
  name: i18nValue('442b8596.0f072e', '口碑展示'),
  defaultSettings: {
    title: i18nValue('442b8596.a00244', '使用后评'),
    subtitle: i18nValue('442b8596.b48e83', '看看真实用户怎么说'),
    full_width: false,
    color_mode: 'light',
    color_scheme: 'scheme-1',
    padding_top: 'm',
    padding_bottom: 'm'
  },
  defaultBlocks: [
    { type: 'review-item' },
    { type: 'review-item' },
    { type: 'review-item' }
  ],
  blocks: {
    allowed: ['review-item'],
    addable: true,
    sortable: true,
    removable: true
  }
}
