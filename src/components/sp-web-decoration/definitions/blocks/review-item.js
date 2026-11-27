import { i18nValue } from '../../utils/i18n.js'

export default {
  type: 'review-item',
  name: i18nValue('4a618f30.e409b2', '评价项'),
  defaultSettings: {
    image: '',
    quote: '',
    author: '',
    rating: '4.9',
    product_name: '',
    link: {
      linkType: 0,
      linkUrl: '',
      linkPage: '',
      id: '',
      title: ''
    }
  }
}
