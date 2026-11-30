<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('52296cac.39f31e') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('52296cac.916e59')"
        @input="updateField('title', $event)"
      />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('52296cac.72cf37') }}</div>
      <SpRichTextEditor
        :value="settings.subtitle"
        :placeholder="$t('52296cac.031313')"
        @input="updateField('subtitle', $event)"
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
  name: 'BenefitCardsPanel',
  components: { SpRichTextEditor, SectionAppearancePanel },
  props: {
    value: { type: Object, default: () => ({}) }
  },
  computed: {
    settings() {
      return normalizeTypedSectionSettings('benefit-cards', this.value)
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    }
  }
}
</script>
