import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'product-lineup',
  scope: 'template',
  name: i18nValue('28c1f0db.81af76', '产品系列'),
  defaultSettings: {
    title: '',
    full_width: false,
    color_mode: 'light',
    color_scheme: 'scheme-1',
    padding_top: 'm',
    padding_bottom: 'm'
  },
  defaultBlocks: [
    { type: 'product-lineup-item' },
    { type: 'product-lineup-item' },
    { type: 'product-lineup-item' }
  ],
  blocks: {
    allowed: ['product-lineup-item'],
    addable: true,
    sortable: true,
    removable: true
  }
}
