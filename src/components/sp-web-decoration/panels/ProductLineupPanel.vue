<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('9685d6ed.39f31e') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('9685d6ed.96641a')"
        @input="updateField('title', $event)"
      />
    </section>

    <SectionAppearancePanel :value="settings" @change="updateField" />
  </div>
</template>

<script>
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import SectionAppearancePanel from './SectionAppearancePanel.vue'
import { normalizeTypedSectionSettings } from '../utils/panelState.js'

export default {
  name: 'ProductLineupPanel',
  components: { SpRichTextEditor, SectionAppearancePanel },
  props: {
    value: { type: Object, default: () => ({}) }
  },
  computed: {
    settings() {
      return normalizeTypedSectionSettings('product-lineup', this.value)
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    }
  }
}
</script>
