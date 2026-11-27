<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('ab6232d1.7fcf42') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <VideoPicker :value="settings.videoUrl" @input="updateField('videoUrl', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('ab6232d1.39b75e') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.posterUrl" @input="updateField('posterUrl', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('ab6232d1.bba058') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <VideoPicker
          :value="settings.mobileVideoUrl"
          @input="updateField('mobileVideoUrl', $event)"
        />
      </div>
    </section>

    <template v-if="syncHeaderTheme">
      <section class="space-y-2">
        <div class="flex items-center justify-between gap-3">
          <span class="text-sm text-muted-foreground">{{ $t('ab6232d1.ff6e6b') }}</span>
          <el-color-picker
            :value="settings.header_background_color || undefined"
            size="small"
            @change="updateField('header_background_color', $event || '')"
          />
        </div>
      </section>
      <section class="space-y-2">
        <div class="flex items-center justify-between gap-3">
          <span class="text-sm text-muted-foreground">{{ $t('ab6232d1.268b37') }}</span>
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
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import VideoPicker from '@/components/sp-picker-plus/VideoPicker.vue'
import { normalizeTypedBlockSettings, normalizeTypedSectionSettings } from '../utils/panelState.js'

export default {
  name: 'VideoBlockPanel',
  components: {
    SpImagePicker,
    VideoPicker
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
      return normalizeTypedBlockSettings('video', this.value)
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
    }
  }
}
</script>
