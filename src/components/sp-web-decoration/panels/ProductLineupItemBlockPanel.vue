<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm font-semibold text-foreground">{{ $t('0e7aca9f.538e6a') }}</div>
      <div class="rounded-lg border border-border bg-background p-3">
        <div class="flex items-center gap-3">
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted text-muted-foreground"
          >
            <img
              v-if="productImage"
              :src="productImage"
              class="h-full w-full object-cover"
              alt=""
            />
            <ImageIcon v-else :size="16" :stroke-width="1.8" />
          </div>
          <div class="min-w-0 flex-1 truncate text-sm text-foreground">
            {{ productLabel }}
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="h-8 flex-1 rounded-lg border-0 bg-muted px-3 text-sm font-medium text-foreground hover:bg-muted/80"
          @click="openProductPicker"
        >
          {{ settings.product_id ? $t('0e7aca9f.e83745') : $t('0e7aca9f.43d1e2') }}
        </button>
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('0e7aca9f.b5e06f') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.image" @input="updateField('image', $event)" />
      </div>
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('0e7aca9f.325445') }}</div>
      <SpRichTextEditor
        :value="settings.title"
        :placeholder="$t('0e7aca9f.69e969')"
        @input="updateField('title', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('0e7aca9f.d8a8ac') }}</div>
      <div class="text-xs text-muted-foreground">{{ $t('0e7aca9f.1eb3c1') }}</div>
      <div class="rounded-xl border border-border bg-card p-3">
        <SpImagePicker :value="settings.icon" @input="updateField('icon', $event)" />
      </div>
    </section>
  </div>
</template>

<script>
import { Image as ImageIcon } from 'lucide-vue'
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import { GoodsPicker } from '@/components/sp-picker-plus'
import { normalizeTypedBlockSettings } from '../utils/panelState.js'
import { fetchProductTabProducts } from '../utils/productTabProducts.js'

function normalizeProductSnapshot(product = {}) {
  return {
    item_id: product.item_id || product.itemId || '',
    item_name: product.item_name || product.itemName || '',
    pics: product.pics || [],
    price: product.price
  }
}

export default {
  name: 'ProductLineupItemBlockPanel',
  components: { SpImagePicker, SpRichTextEditor, ImageIcon },
  props: {
    value: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      remoteProduct: null,
      productRefreshSeq: 0
    }
  },
  watch: {
    'settings.product_id': {
      immediate: true,
      handler(productId) {
        this.refreshProduct(productId)
      }
    }
  },
  computed: {
    settings() {
      return normalizeTypedBlockSettings('product-lineup-item', this.value)
    },
    resolvedProduct() {
      if (this.remoteProduct?.item_id) return this.remoteProduct
      const snapshot = this.settings.product_snapshot
      if (snapshot?.item_id) return normalizeProductSnapshot(snapshot)
      if (this.settings.product_id) {
        return { item_id: this.settings.product_id, item_name: this.settings.product_id, pics: [] }
      }
      return null
    },
    productLabel() {
      if (!this.resolvedProduct) return this.$t('0e7aca9f.1c652d')
      return this.resolvedProduct.item_name || this.resolvedProduct.item_id
    },
    productImage() {
      const pics = this.resolvedProduct?.pics
      if (Array.isArray(pics)) return pics[0] || ''
      return pics || ''
    }
  },
  methods: {
    updateField(field, fieldValue) {
      this.$emit('change', { [field]: fieldValue })
    },
    async refreshProduct(productId) {
      const refreshSeq = ++this.productRefreshSeq
      if (!productId) {
        this.remoteProduct = null
        return
      }
      try {
        const list = await fetchProductTabProducts([productId])
        if (refreshSeq !== this.productRefreshSeq) return
        this.remoteProduct = list[0] || null
      } catch (error) {
        if (refreshSeq === this.productRefreshSeq) this.remoteProduct = null
      }
    },
    async openProductPicker() {
      const result = await this.$dialog.open(GoodsPicker, {
        parent: this,
        title: this.$t('0e7aca9f.43d1e2'),
        props: {
          multiple: false,
          initialSelected: this.resolvedProduct
        }
      })
      if (!result) return
      const snapshot = normalizeProductSnapshot(result)
      this.remoteProduct = snapshot
      this.$emit('change', {
        product_id: snapshot.item_id ? String(snapshot.item_id) : '',
        product_snapshot: snapshot.item_id ? snapshot : null
      })
    }
  }
}
</script>
