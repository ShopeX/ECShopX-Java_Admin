<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('bf762991.20def7') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.image" @input="updateField('image', $event)" />
      </div>
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('bf762991.bc0d27') }}</div>
      <SpRichTextEditor :value="settings.quote" :placeholder="$t('bf762991.9eefaa')" @input="updateField('quote', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('bf762991.9a56bb') }}</div>
      <SpRichTextEditor :value="settings.author" :placeholder="$t('bf762991.a0417a')" @input="updateField('author', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('bf762991.108db1') }}</div>
      <el-input :value="settings.rating" size="small" :placeholder="$t('bf762991.eab4a3')" @input="updateField('rating', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('bf762991.62cdc2') }}</div>
      <SpRichTextEditor :value="settings.product_name" :placeholder="$t('bf762991.cf2112')" @input="updateField('product_name', $event)" />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('bf762991.0fec18') }}</div>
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
  name: 'ReviewItemBlockPanel',
  components: { SpImagePicker, SpRichTextEditor, CompPickerLink },
  props: { value: { type: Object, default: () => ({}) } },
  computed: { settings() { return normalizeTypedBlockSettings('review-item', this.value) } },
  methods: {
    updateField(field, fieldValue) { this.$emit('change', { [field]: fieldValue }) },
    updateLink(value) { const next = cloneDeep(value); delete next.trackingParams; this.updateField('link', next) }
  }
}
</script>
