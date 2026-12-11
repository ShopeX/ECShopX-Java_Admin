<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<template>
  <div>
    <span>{{ content }}</span>
    <i
      v-if="enable"
      class="el-icon-document-copy ml-1"
      style="cursor: pointer"
      @click="handleCopy"
    />
  </div>
</template>

<script>
import { copyTextToClipboard } from '@/utils/copyText'

export default {
  name: 'SpClipboard',
  props: {
    content: {
      type: String,
      default: ''
    },
    enable: {
      type: Boolean,
      default: true
    }
  },
  methods: {
    handleCopy() {
      copyTextToClipboard(this.content)
        .then(() => {
          this.$message.success(this.$t('4d44c3e4.20a495'))
        })
        .catch(() => {
          this.$message.error(this.$t('4d1aec94.5154ae'))
        })
    }
  }
}
</script>

<style lang="scss" scoped></style>