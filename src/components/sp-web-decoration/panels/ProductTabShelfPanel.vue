<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('936301c9.39f31e') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('936301c9.96641a')"
        @input="updateField('title', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('936301c9.39c567') }}</div>
      <el-radio-group
        :value="settings.header_layout"
        size="small"
        @input="updateField('header_layout', $event)"
      >
        <el-radio-button label="stack">{{ $t('936301c9.e62b6f') }}</el-radio-button>
        <el-radio-button label="stack-center">{{ $t('936301c9.906936') }}</el-radio-button>
        <el-radio-button label="split">{{ $t('936301c9.e86ddf') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section v-if="settings.header_layout === 'stack'" class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('936301c9.d5bc35') }}</div>
      <el-radio-group
        :value="settings.alignment"
        size="small"
        @input="updateField('alignment', $event)"
      >
        <el-radio-button label="left">{{ $t('936301c9.d2aff1') }}</el-radio-button>
        <el-radio-button label="center">{{ $t('936301c9.aed1df') }}</el-radio-button>
        <el-radio-button label="right">{{ $t('936301c9.4d9c32') }}</el-radio-button>
      </el-radio-group>
    </section>

    <SectionAppearancePanel :value="settings" @change="updateField" />
  </div>
</template>

<script>
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import SectionAppearancePanel from './SectionAppearancePanel.vue'
import { normalizeProductTabShelfSettings } from '../utils/panelState.js'

export default {
  name: 'ProductTabShelfPanel',
  components: { SpRichTextEditor, SectionAppearancePanel },
  props: {
    value: { type: Object, default: () => ({}) }
  },
  computed: {
    settings() {
      return normalizeProductTabShelfSettings(this.value)
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    }
  }
}
</script>
