import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'news-cards',
  scope: 'template',
  name: i18nValue('8b74daf6.142c6b', '资讯卡片'),
  defaultSettings: {
    title: i18nValue('8b74daf6.e67f1e', '品牌资讯'),
    subtitle: i18nValue('8b74daf6.92658e', '了解最新动态与活动'),
    full_width: false,
    color_mode: 'light',
    color_scheme: 'scheme-1',
    padding_top: 'm',
    padding_bottom: 'm'
  },
  defaultBlocks: [
    { type: 'news-item' },
    { type: 'news-item' }
  ],
  blocks: {
    allowed: ['news-item'],
    addable: true,
    sortable: true,
    removable: true
  }
}
