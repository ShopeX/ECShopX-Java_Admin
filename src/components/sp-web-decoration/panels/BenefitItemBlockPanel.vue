<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('fa1040ad.20def7') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.image" @input="updateField('image', $event)" />
      </div>
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('fa1040ad.32c65d') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('fa1040ad.96641a')"
        @input="updateField('title', $event)"
      />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('fa1040ad.3bdd08') }}</div>
      <SpRichTextEditor
        :value="settings.desc"
        :placeholder="$t('fa1040ad.11956a')"
        @input="updateField('desc', $event)"
      />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('fa1040ad.24bdc7') }}</div>
      <SpRichTextEditor
        :value="settings.button_text"
        :placeholder="$t('fa1040ad.aaf798')"
        @input="updateField('button_text', $event)"
      />
    </section>
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('fa1040ad.0fec18') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <CompPickerLink
          :value="settings.link || {}"
          platform="web"
          :show-tracking-params="false"
          @change="updateLink"
        />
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

function normalizeLink(link = {}) {
  const next = cloneDeep(link)
  delete next.trackingParams
  return next
}

export default {
  name: 'BenefitItemBlockPanel',
  components: { SpImagePicker, SpRichTextEditor, CompPickerLink },
  props: {
    value: { type: Object, default: () => ({}) }
  },
  computed: {
    settings() {
      return normalizeTypedBlockSettings('benefit-item', this.value)
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    },
    updateLink(value) {
      this.updateField('link', normalizeLink(value))
    }
  }
}
</script>
