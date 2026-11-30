<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('3ae8a56a.641cfa') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.image" @input="updateField('image', $event)" />
      </div>
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('3ae8a56a.14d342') }}</div>
      <SpRichTextEditor :value="settings.tag" :placeholder="$t('3ae8a56a.9a2739')" @input="updateField('tag', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('3ae8a56a.32c65d') }}</div>
      <SpRichTextEditor :value="settings.title" :placeholder="$t('3ae8a56a.96641a')" @input="updateField('title', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('3ae8a56a.0fec18') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <CompPickerLink :value="settings.link || {}" platform="web" :show-tracking-params="false" @change="updateLink" />
      </div>
    </section>
  </div>
</template>
<script>
import { cloneDeep } from 'lodash'
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import CompPickerLink from '@/view/decorate/comps/comp-pickerLink.vue'
import { normalizeTypedBlockSettings } from '../utils/panelState.js'
export default {
  name: 'NewsItemBlockPanel',
  components: { SpImagePicker, SpRichTextEditor, CompPickerLink },
  props: { value: { type: Object, default: () => ({}) } },
  computed: { settings() { return normalizeTypedBlockSettings('news-item', this.value) } },
  methods: {
    updateField(field, fieldValue) { this.$emit('change', { [field]: fieldValue }) },
    updateLink(value) { const next = cloneDeep(value); delete next.trackingParams; this.updateField('link', next) }
  }
}
</script>
