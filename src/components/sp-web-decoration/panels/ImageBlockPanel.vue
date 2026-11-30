<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('94f92572.61e5e3') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.pc_image" @input="updateField('pc_image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('94f92572.a761f4') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.mobile_image" @input="updateField('mobile_image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">跳转路径</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <CompPickerLink
          :value="settings.link || {}"
          platform="web"
          :show-tracking-params="false"
          @change="updateLink"
        />
      </div>
    </section>

    <template v-if="syncHeaderTheme">
      <section class="space-y-2">
        <div class="flex items-center justify-between gap-3">
          <span class="text-sm text-muted-foreground">{{ $t('94f92572.ff6e6b') }}</span>
          <el-color-picker
            :value="settings.header_background_color || undefined"
            size="small"
            @change="updateField('header_background_color', $event || '')"
          />
        </div>
      </section>
      <section class="space-y-2">
        <div class="flex items-center justify-between gap-3">
          <span class="text-sm text-muted-foreground">{{ $t('94f92572.268b37') }}</span>
          <el-color-picker
            :value="settings.header_text_color || undefined"
            size="small"
            @change="updateField('header_text_color', $event || '')"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import CompPickerLink from '@/view/decorate/comps/comp-pickerLink.vue'
import { normalizeTypedBlockSettings, normalizeTypedSectionSettings } from '../utils/panelState.js'

function normalizeLink(link = {}) {
  const next = cloneDeep(link)
  delete next.trackingParams
  return next
}

export default {
  name: 'ImageBlockPanel',
  components: {
    SpImagePicker,
    CompPickerLink
  },
  props: {
    section: {
      type: Object,
      default: null
    },
    value: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    settings() {
      return normalizeTypedBlockSettings('image', this.value)
    },
    syncHeaderTheme() {
      if (!this.section || (this.section.type !== 'main-carousel' && this.section.type !== 'carousel')) {
        return false
      }
      const sectionSettings = normalizeTypedSectionSettings(
        'main-carousel',
        this.section.settings || {}
      )
      return sectionSettings.sync_header_theme === true
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', {
        [field]: fieldValue
      })
    },
    updateLink(value) {
      this.updateField('link', normalizeLink(value))
    }
  }
}
</script>
