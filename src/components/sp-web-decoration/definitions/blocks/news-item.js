import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'news-item',
  name: i18nValue('8c7d9a92.c20a04', '资讯项'),
  defaultSettings: {
    tag: '',
    title: '',
    image: '',
    link: {
      linkType: 0,
      linkUrl: '',
      linkPage: '',
      id: '',
      title: ''
    }
  }
}
