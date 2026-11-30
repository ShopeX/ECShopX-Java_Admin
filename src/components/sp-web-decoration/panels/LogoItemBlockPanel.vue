<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('7f50112f.20def7') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.image" @input="updateField('image', $event)" />
      </div>
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('7f50112f.0fec18') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <CompPickerLink :value="settings.link || {}" platform="web" :show-tracking-params="false" @change="updateLink" />
      </div>
    </section>
  </div>
</template>
<script>
import { cloneDeep } from 'lodash'
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import CompPickerLink from '@/view/decorate/comps/comp-pickerLink.vue'
import { normalizeTypedBlockSettings } from '../utils/panelState.js'
export default {
  name: 'LogoItemBlockPanel',
  components: { SpImagePicker, CompPickerLink },
  props: { value: { type: Object, default: () => ({}) } },
  computed: { settings() { return normalizeTypedBlockSettings('logo-item', this.value) } },
  methods: {
    updateField(field, fieldValue) { this.$emit('change', { [field]: fieldValue }) },
    updateLink(value) { const next = cloneDeep(value); delete next.trackingParams; this.updateField('link', next) }
  }
}
</script>
