import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'benefit-cards',
  scope: 'template',
  name: i18nValue('b5afa6b1.61e45a', '权益卡片'),
  defaultSettings: {
    title: i18nValue('b5afa6b1.0e0f43', '官方商城权益'),
    subtitle: i18nValue('b5afa6b1.81ea5b', '在这里展示会员与服务权益'),
    full_width: false,
    color_mode: 'light',
    color_scheme: 'scheme-1',
    padding_top: 'm',
    padding_bottom: 'm'
  },
  defaultBlocks: [
    { type: 'benefit-item' },
    { type: 'benefit-item' },
    { type: 'benefit-item' }
  ],
  blocks: {
    allowed: ['benefit-item'],
    addable: true,
    sortable: true,
    removable: true
  }
}
