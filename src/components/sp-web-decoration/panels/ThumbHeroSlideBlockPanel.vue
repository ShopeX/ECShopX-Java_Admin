<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.e3c4e7') }}</div>
      <el-select
        class="w-full"
        :value="settings.group_id || ''"
        size="small"
        clearable
        @change="updateField('group_id', $event || '')"
      >
        <el-option :label="$t('00cd6974.6bf48c')" value="" />
        <el-option
          v-for="group in groupOptions"
          :key="group.id"
          :label="plainText(group.label) || group.id"
          :value="group.id"
        />
      </el-select>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.eb5fce') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.pc_image" @input="updateField('pc_image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.d654bf') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.mobile_image" @input="updateField('mobile_image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.0f088d') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.thumb_image" @input="updateField('thumb_image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm text-muted-foreground">{{ $t('00cd6974.26d0d9') }}</span>
        <div class="flex items-center gap-2">
          <el-color-picker
            :value="settings.overlay_color || undefined"
            size="small"
            @change="updateField('overlay_color', $event || '')"
          />
          <el-button
            v-if="settings.overlay_color"
            type="text"
            size="mini"
            @click="updateField('overlay_color', '')"
          >
            ×
          </el-button>
        </div>
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.60e228') }}</div>
      <el-radio-group
        :value="settings.content_layout"
        size="small"
        @input="updateField('content_layout', $event)"
      >
        <el-radio-button label="left">{{ $t('00cd6974.316a63') }}</el-radio-button>
        <el-radio-button label="center">{{ $t('00cd6974.0bbc2e') }}</el-radio-button>
        <el-radio-button label="right">{{ $t('00cd6974.e2aaec') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.39f31e') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('00cd6974.916e59')"
        @input="updateField('title', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.829d18') }}</div>
      <SpRichTextEditor
        :value="settings.tag"
        :placeholder="$t('00cd6974.e928c9')"
        @input="updateField('tag', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.e45688') }}</div>
      <SpRichTextEditor
        :value="settings.quote"
        :placeholder="$t('00cd6974.5cae49')"
        @input="updateField('quote', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.24bdc7') }}</div>
      <SpRichTextEditor
        :value="settings.button_text"
        :placeholder="$t('00cd6974.aaf798')"
        @input="updateField('button_text', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.0fec18') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <CompPickerLink
          :value="settings.link || {}"
          platform="web"
          :show-tracking-params="false"
          @change="updateLink"
        />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.d2b160') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.logo_image" @input="updateField('logo_image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('00cd6974.87a004') }}</div>
      <SpRichTextEditor
        :value="settings.active_caption"
        :placeholder="$t('00cd6974.ef1706')"
        @input="updateField('active_caption', $event)"
      />
    </section>
  </div>
</template>

<script>
import { cloneDeep } from 'lodash'
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import CompPickerLink from '@/view/decorate/comps/comp-pickerLink.vue'
import {
  normalizeTypedBlockSettings,
  normalizeTypedSectionSettings
} from '../utils/panelState.js'

function normalizeLink(link = {}) {
  const next = cloneDeep(link)
  delete next.trackingParams
  return next
}

function plainText(value) {
  if (!value) return ''
  return String(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export default {
  name: 'ThumbHeroSlideBlockPanel',
  components: {
    SpImagePicker,
    SpRichTextEditor,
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
      return normalizeTypedBlockSettings('thumb-hero-slide', this.value)
    },
    groupOptions() {
      const sectionSettings = normalizeTypedSectionSettings(
        'thumb-hero-carousel',
        this.section?.settings || {}
      )
      return Array.isArray(sectionSettings.groups) ? sectionSettings.groups : []
    }
  },
  methods: {
    plainText,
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
