import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'logo-marquee',
  scope: 'template',
  name: i18nValue('1abcb769.230165', '图片滚动'),
  defaultSettings: {
    title: i18nValue('1abcb769.6fd821', '合作与奖项'),
    subtitle: i18nValue('1abcb769.4605cd', '展示品牌合作与荣誉'),
    image_height: 80,
    enable_auto_play: true,
    scroll_animation: 'left',
    scroll_speed: 28,
    full_width: false,
    color_mode: 'light',
    color_scheme: 'scheme-1',
    padding_top: 'm',
    padding_bottom: 'm'
  },
  defaultBlocks: [
    { type: 'logo-item' },
    { type: 'logo-item' },
    { type: 'logo-item' },
    { type: 'logo-item' }
  ],
  blocks: {
    allowed: ['logo-item'],
    addable: true,
    sortable: true,
    removable: true
  }
}
