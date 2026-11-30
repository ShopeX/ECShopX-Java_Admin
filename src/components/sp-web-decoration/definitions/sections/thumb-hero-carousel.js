import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'thumb-hero-carousel',
  scope: 'template',
  name: i18nValue('152e1267.e81201', '缩略图轮播'),
  defaultSettings: {
    height: 'large',
    enable_auto_play: true,
    interval: 5,
    active_color: '',
    groups: [],
    full_width: true,
    color_mode: 'dark',
    color_scheme: 'scheme-1',
    padding_top: 'none',
    padding_bottom: 'none'
  },
  defaultBlocks: [
    { type: 'thumb-hero-slide', settings: {} },
    { type: 'thumb-hero-slide', settings: {} },
    { type: 'thumb-hero-slide', settings: {} }
  ],
  blocks: {
    allowed: ['thumb-hero-slide'],
    addable: true,
    sortable: true,
    removable: true
  }
}
