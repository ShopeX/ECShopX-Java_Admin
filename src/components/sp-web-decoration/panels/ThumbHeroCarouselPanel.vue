<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('946947a3.3c59d8') }}</div>
      <el-radio-group :value="settings.height" size="small" @input="updateField('height', $event)">
        <el-radio-button label="small">{{ $t('946947a3.391b8f') }}</el-radio-button>
        <el-radio-button label="medium">{{ $t('946947a3.aed1df') }}</el-radio-button>
        <el-radio-button label="large">{{ $t('946947a3.ab18e3') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-3">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm text-muted-foreground">{{ $t('946947a3.97cc99') }}</span>
        <el-switch
          :value="settings.enable_auto_play"
          @input="updateField('enable_auto_play', $event)"
        />
      </div>
    </section>

    <section v-if="settings.enable_auto_play" class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('946947a3.71b67b') }}</div>
      <div class="flex items-center gap-3">
        <el-input-number
          class="!w-[88px]"
          :value="settings.interval"
          :min="3"
          :max="9"
          size="small"
          controls-position="right"
          @change="updateField('interval', $event)"
        />
        <span class="text-xs text-muted-foreground">{{ $t('946947a3.0c1fec') }}</span>
        <el-slider
          class="min-w-0 flex-1 pl-1"
          :value="settings.interval"
          :min="3"
          :max="9"
          :step="1"
          :show-tooltip="false"
          @input="updateField('interval', $event)"
        />
      </div>
    </section>

    <section class="space-y-2">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm text-muted-foreground">{{ $t('946947a3.2be7ee') }}</span>
        <div class="flex items-center gap-2">
          <el-color-picker
            :value="settings.active_color || undefined"
            size="small"
            @change="updateField('active_color', $event || '')"
          />
          <el-button
            v-if="settings.active_color"
            type="text"
            size="mini"
            @click="updateField('active_color', '')"
          >
            ×
          </el-button>
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <div class="text-sm text-muted-foreground">{{ $t('946947a3.0dbd6b') }}</div>
        <el-button type="text" size="mini" @click="addGroup">{{ $t('946947a3.ddceab') }}</el-button>
      </div>
      <div
        v-for="(group, index) in settings.groups"
        :key="group.id"
        class="rounded-xl border border-border bg-card p-3 space-y-2"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs text-muted-foreground">{{ $t('946947a3.1014b3') }}</span>
          <el-button type="text" size="mini" @click="removeGroup(index)">
            {{ $t('946947a3.febf19') }}
          </el-button>
        </div>
        <SpRichTextEditor
          :value="group.label"
          :placeholder="$t('946947a3.0c6416')"
          @input="updateGroupLabel(index, $event)"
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

function createGroupId() {
  return `group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export default {
  name: 'ThumbHeroCarouselPanel',
  components: {
    SpRichTextEditor,
    SectionAppearancePanel
  },
  props: {
    value: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    settings() {
      const next = normalizeTypedSectionSettings('thumb-hero-carousel', this.value)
      if (!Array.isArray(next.groups)) {
        next.groups = []
      }
      return next
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', {
        [field]: fieldValue
      })
    },
    updateGroups(groups) {
      this.updateField('groups', groups)
    },
    updateGroupLabel(index, label) {
      const groups = this.settings.groups.map((group, i) =>
        i === index ? { ...group, label } : { ...group }
      )
      this.updateGroups(groups)
    },
    addGroup() {
      this.updateGroups([
        ...this.settings.groups.map((group) => ({ ...group })),
        { id: createGroupId(), label: '' }
      ])
    },
    removeGroup(index) {
      const groups = this.settings.groups
        .filter((_, i) => i !== index)
        .map((group) => ({ ...group }))
      this.updateGroups(groups)
    }
  }
}
</script>
