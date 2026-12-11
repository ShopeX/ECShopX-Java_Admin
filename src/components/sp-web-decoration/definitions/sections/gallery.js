import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'gallery',
  scope: 'template',
  name: i18nValue('b8901bb9.9c4bf0', '图文展示'),
  defaultSettings: {
    title: '',
    subtitle: '',
    header_alignment: 'left',
    full_width: false,
    color_mode: 'light',
    color_scheme: 'scheme-1',
    padding_top: 'm',
    padding_bottom: 'm'
  },
  defaultBlocks: [{ type: 'gallery-item' }],
  blocks: {
    allowed: ['gallery-item'],
    addable: true,
    sortable: true,
    removable: true
  }
}
