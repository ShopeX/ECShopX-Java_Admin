<template>
  <div class="space-y-5 text-foreground">
    <div class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('9eb4229d.4ccbdc') }}</div>

      <div class="rounded-lg border border-border bg-background p-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground"
          >
            <MenuIcon :size="16" :stroke-width="1.8" />
          </div>
          <div class="min-w-0 flex-1 truncate text-sm text-foreground">
            {{ currentMenuLabel }}
          </div>
          <button
            v-if="hasSelectedMenu"
            type="button"
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-destructive"
            @click="clearMenu"
          >
            <Trash2 :size="14" :stroke-width="1.8" />
          </button>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="h-8 flex-1 rounded-lg border-0 bg-muted px-3 text-sm font-medium text-foreground hover:bg-muted/80"
          @click="openMenuPicker"
        >
          {{ $t('9eb4229d.fe3cd2') }}
        </button>
      </div>
    </div>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('9eb4229d.fc33a0') }}</div>
      <el-radio-group
        :value="settings.logo_position"
        size="small"
        @input="updateSetting('logo_position', $event)"
      >
        <el-radio-button label="left">{{ $t('9eb4229d.316a63') }}</el-radio-button>
        <el-radio-button label="center">{{ $t('9eb4229d.0bbc2e') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('9eb4229d.6ba91e') }}</div>
      <el-radio-group
        :value="settings.menu_type_desktop"
        size="small"
        @input="updateSetting('menu_type_desktop', $event)"
      >
        <el-radio-button label="drawer">{{ $t('9eb4229d.2a2924') }}</el-radio-button>
        <el-radio-button label="dropdown">{{ $t('9eb4229d.78f395') }}</el-radio-button>
        <el-radio-button label="mega">{{ $t('9eb4229d.7ddd9d') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('9eb4229d.ba2765') }}</div>
      <el-radio-group
        :value="settings.sticky_header_type"
        size="small"
        @input="updateSetting('sticky_header_type', $event)"
      >
        <el-radio-button label="none">{{ $t('9eb4229d.0c1d6f') }}</el-radio-button>
        <el-radio-button label="always">{{ $t('9eb4229d.2ea76e') }}</el-radio-button>
      </el-radio-group>
    </section>

    <section class="space-y-2">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm text-muted-foreground">{{ $t('9eb4229d.4573a7') }}</span>
        <el-color-picker
          :value="settings.background_color || undefined"
          size="small"
          @change="updateSetting('background_color', $event || '#ffffff')"
        />
      </div>
    </section>

    <section class="space-y-2">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm text-muted-foreground">{{ $t('9eb4229d.7ec907') }}</span>
        <el-color-picker
          :value="settings.text_color || undefined"
          size="small"
          @change="updateSetting('text_color', $event || '#191A1D')"
        />
      </div>
    </section>

    <SectionAppearancePanel :value="settings" :show-color-scheme="false" @change="updateSetting" />
  </div>
</template>

<script>
import { Menu as MenuIcon, Trash2 } from 'lucide-vue'
import WebNavPicker from '@/components/sp-picker-plus/WebNavPicker.vue'
import SectionAppearancePanel from './SectionAppearancePanel.vue'
import { normalizeTypedSectionSettings } from '../utils/panelState.js'
import { normalizeSelectedMenu, pickMenuValue } from '../utils/menuSelection.js'

export default {
  name: 'HeaderPanel',
  components: {
    MenuIcon,
    Trash2,
    SectionAppearancePanel
  },
  props: {
    value: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      menuNameCache: ''
    }
  },
  computed: {
    settings() {
      return normalizeTypedSectionSettings('header', this.value)
    },
    currentMenu() {
      return normalizeSelectedMenu(pickMenuValue(this.settings))
    },
    currentMenuLabel() {
      return this.currentMenu?.name || this.menuNameCache || this.$t('9eb4229d.013608')
    },
    hasSelectedMenu() {
      return Boolean(this.currentMenu || this.menuNameCache)
    }
  },
  watch: {
    currentMenu: {
      immediate: true,
      handler(menu) {
        if (menu?.name) {
          this.menuNameCache = menu.name
          return
        }
        this.resolveMenuName(menu)
      }
    }
  },
  methods: {
    updateSetting(field, value) {
      this.$emit('change', {
        [field]: value
      })
    },
    clearMenu() {
      this.menuNameCache = ''
      this.updateSetting('menu', '')
    },
    async resolveMenuName(menu) {
      const menuId = String(menu?.id || menu?.key || '').trim()
      if (!menuId) {
        this.menuNameCache = ''
        return
      }
      try {
        const detail = await this.$api.decoration.getMenuDetail(menuId)
        this.menuNameCache = detail?.name || ''
      } catch (error) {
        this.menuNameCache = ''
      }
    },
    async openMenuPicker() {
      const selected = await this.$dialog.open(WebNavPicker, {
        title: this.$t('9eb4229d.ccf820'),
        props: {
          initialSelected: this.currentMenu
        }
      })
      if (!selected) return
      this.menuNameCache = selected?.name || ''
      this.updateSetting('menu', selected)
    }
  }
}
</script>
