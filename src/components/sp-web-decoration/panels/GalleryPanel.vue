<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('8c3e480b.39f31e') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('8c3e480b.916e59')"
        @input="updateField('title', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('8c3e480b.72cf37') }}</div>
      <SpRichTextEditor
        :value="settings.subtitle"
        :placeholder="$t('8c3e480b.031313')"
        @input="updateField('subtitle', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('d8872c7d.eb22d4') }}</div>
      <el-radio-group
        :value="settings.header_alignment"
        size="small"
        @input="updateField('header_alignment', $event)"
      >
        <el-radio-button label="left">{{ $t('d8872c7d.413f48') }}</el-radio-button>
        <el-radio-button label="center">{{ $t('d8872c7d.0bbc2e') }}</el-radio-button>
        <el-radio-button label="right">{{ $t('d8872c7d.fd8e95') }}</el-radio-button>
      </el-radio-group>
    </section>


    <SectionAppearancePanel :value="settings" @change="updateField" />
  </div>
</template>

<script>
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import SectionAppearancePanel from './SectionAppearancePanel.vue'
import { normalizeTypedSectionSettings } from '../utils/panelState.js'

export default {
  name: 'GalleryPanel',
  components: { SpRichTextEditor, SectionAppearancePanel },
  props: {
    value: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    settings() {
      return normalizeTypedSectionSettings('gallery', this.value)
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    }
  }
}
</script>
