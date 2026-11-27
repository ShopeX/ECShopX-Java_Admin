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
      <div class="text-sm text-muted-foreground">{{ $t('8c3e480b.b372fc') }}</div>
      <div class="flex items-center gap-3">
        <el-input-number
          class="!w-[88px]"
          :value="settings.image_height"
          :min="24"
          :max="640"
          size="small"
          controls-position="right"
          @change="updateField('image_height', $event)"
        />
        <span class="text-xs text-muted-foreground">px</span>
        <el-slider
          class="min-w-0 flex-1 pl-1"
          :value="settings.image_height"
          :min="24"
          :max="640"
          :step="1"
          :show-tooltip="false"
          @input="updateField('image_height', $event)"
        />
      </div>
    </section>

    <section class="space-y-3">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm text-muted-foreground">{{ $t('8c3e480b.97cc99') }}</span>
        <el-switch
          :value="settings.enable_auto_play"
          @input="updateField('enable_auto_play', $event)"
        />
      </div>
    </section>

    <section v-if="settings.enable_auto_play" class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('8c3e480b.38eb00') }}</div>
      <el-radio-group
        :value="settings.scroll_animation"
        size="small"
        @input="updateField('scroll_animation', $event)"
      >
        <el-radio-button label="left">{{ $t('8c3e480b.44631b') }}</el-radio-button>
        <el-radio-button label="right">{{ $t('8c3e480b.428030') }}</el-radio-button>
        <el-radio-button label="alternate">{{ $t('8c3e480b.eea803') }}</el-radio-button>
        <el-radio-button label="double">{{ $t('8c3e480b.0ac4a4') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section v-if="settings.enable_auto_play" class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('8c3e480b.f74e45') }}</div>
      <div class="flex items-center gap-3">
        <el-input-number
          class="!w-[88px]"
          :value="settings.scroll_speed"
          :min="10"
          :max="60"
          size="small"
          controls-position="right"
          @change="updateField('scroll_speed', $event)"
        />
        <span class="text-xs text-muted-foreground">{{ $t('8c3e480b.dc754e') }}</span>
        <el-slider
          class="min-w-0 flex-1 pl-1"
          :value="settings.scroll_speed"
          :min="10"
          :max="60"
          :step="1"
          :show-tooltip="false"
          @input="updateField('scroll_speed', $event)"
        />
      </div>
    </section>

    <SectionAppearancePanel :value="settings" @change="updateField" />
  </div>
</template>

<script>
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import SectionAppearancePanel from './SectionAppearancePanel.vue'
import { normalizeTypedSectionSettings } from '../utils/panelState.js'

export default {
  name: 'LogoMarqueePanel',
  components: { SpRichTextEditor, SectionAppearancePanel },
  props: {
    value: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    settings() {
      return normalizeTypedSectionSettings('logo-marquee', this.value)
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    }
  }
}
</script>
