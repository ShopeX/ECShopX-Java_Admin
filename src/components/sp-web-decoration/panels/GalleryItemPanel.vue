<template>
  <div class="space-y-4 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.e6fcce') }}</div>
      <el-radio-group
        :value="settings.media_type"
        size="small"
        @input="updateField('media_type', $event)"
      >
        <el-radio-button label="image">{{ $t('f4de69dd.20def7') }}</el-radio-button>
        <el-radio-button label="video">{{ $t('f4de69dd.7fcf42') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.8d968e') }}</div>
      <el-radio-group
        :value="settings.media_side"
        size="small"
        @input="updateField('media_side', $event)"
      >
        <el-radio-button label="left">{{ $t('f4de69dd.39a2cb') }}</el-radio-button>
        <el-radio-button label="right">{{ $t('f4de69dd.de2a77') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.e6c2ed') }}</div>
      <el-radio-group
        :value="settings.content_alignment"
        size="small"
        @input="updateField('content_alignment', $event)"
      >
        <el-radio-button label="left">{{ $t('d8872c7d.413f48') }}</el-radio-button>
        <el-radio-button label="center">{{ $t('d8872c7d.0bbc2e') }}</el-radio-button>
        <el-radio-button label="right">{{ $t('d8872c7d.fd8e95') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section v-if="settings.media_type !== 'video'" class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.20def7') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.image" @input="updateField('image', $event)" />
      </div>
    </section>

    <template v-else>
      <section class="space-y-2">
        <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.32651e') }}</div>
        <div class="rounded-xl border border-border bg-card p-3">
          <VideoPicker :value="settings.video_url" @input="updateField('video_url', $event)" />
        </div>
      </section>

      <section class="space-y-2">
        <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.641cfa') }}</div>
        <div class="rounded-xl border border-border bg-card p-3">
          <SpImagePicker :value="settings.poster_url" @input="updateField('poster_url', $event)" />
        </div>
      </section>
    </template>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.4804b6') }}</div>
      <SpRichTextEditor
        :value="settings.tag"
        :placeholder="$t('f4de69dd.4804b6')"
        @input="updateField('tag', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.32c65d') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('f4de69dd.32c65d')"
        @input="updateField('title', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f4de69dd.58378f') }}</div>
      <SpRichTextEditor
        :value="settings.description"
        :placeholder="$t('f4de69dd.58378f')"
        @input="updateField('description', $event)"
      />
    </section>
  </div>
</template>

<script>
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import VideoPicker from '@/components/sp-picker-plus/VideoPicker.vue'
import { normalizeTypedBlockSettings } from '../utils/panelState.js'

export default {
  name: 'GalleryItemPanel',
  components: {
    SpImagePicker,
    SpRichTextEditor,
    VideoPicker
  },
  props: {
    value: {
      type: Object,
      default: () => ({})
    }
  },
  computed: {
    settings() {
      return normalizeTypedBlockSettings('gallery-item', this.value)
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
