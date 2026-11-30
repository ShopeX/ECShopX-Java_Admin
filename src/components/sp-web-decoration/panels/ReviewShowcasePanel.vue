<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('ddbbef09.39f31e') }}</div>
      <SpRichTextEditor :value="settings.title" :placeholder="$t('ddbbef09.916e59')" @input="updateField('title', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('ddbbef09.72cf37') }}</div>
      <SpRichTextEditor :value="settings.subtitle" :placeholder="$t('ddbbef09.031313')" @input="updateField('subtitle', $event)" />
    </section>
    
    <SectionAppearancePanel :value="settings" @change="updateField" />
  </div>
</template>
<script>
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import SectionAppearancePanel from './SectionAppearancePanel.vue'
import { normalizeTypedSectionSettings } from '../utils/panelState.js'
export default {
  name: 'ReviewShowcasePanel',
  components: { SpRichTextEditor, SectionAppearancePanel },
  props: { value: { type: Object, default: () => ({}) } },
  computed: {
    settings() { return normalizeTypedSectionSettings('review-showcase', this.value) }
  },
  methods: {
    updateField(field, fieldValue) { this.$emit('change', { [field]: fieldValue }) }
  }
}
</script>
