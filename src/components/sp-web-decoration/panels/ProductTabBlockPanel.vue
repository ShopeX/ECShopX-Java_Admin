<template>
  <div class="space-y-5 text-foreground">
    <section class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ $t('f504c8cf.32c65d') }}</div>
      <SpRichTextEditor
        :value="settings.tab_label"
        :placeholder="$t('f504c8cf.96641a')"
        @input="updateField('tab_label', $event)"
      />
    </section>

    <section class="space-y-2">
      <div class="text-sm font-semibold text-foreground">{{ $t('f504c8cf.81af76') }}</div>
      <div class="rounded-lg border border-border bg-background p-3">
        <draggable
          v-if="selectedProductItems.length"
          :value="selectedProductItems"
          class="space-y-3"
          handle="[data-product-drag-handle]"
          ghost-class="opacity-60"
          @input="updateProducts"
        >
          <div
            v-for="product in selectedProductItems"
            :key="product.item_id"
            class="rounded-md border border-border/70 bg-muted/30"
          >
            <div class="flex items-center gap-3 px-2 py-2">
              <button
                type="button"
                data-product-drag-handle
                class="flex h-7 w-4 shrink-0 cursor-grab items-center justify-center border-0 bg-transparent text-muted-foreground active:cursor-grabbing"
              >
                <GripVertical :size="14" :stroke-width="1.8" />
              </button>
              <div
                class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted text-muted-foreground"
              >
                <img
                  v-if="getCardPreview(product)"
                  :src="getCardPreview(product)"
                  class="h-full w-full object-cover"
                  alt=""
                />
                <ImageIcon v-else :size="16" :stroke-width="1.8" />
              </div>
              <div class="min-w-0 flex-1 truncate text-sm text-foreground">
                {{ product.item_name || product.item_id }}
              </div>
              <button
                type="button"
                class="h-7 shrink-0 rounded-md border-0 bg-transparent px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                @click="toggleExpand(product.item_id)"
              >
                {{
                  expandedId === String(product.item_id)
                    ? $t('f504c8cf.def9e9')
                    : $t('f504c8cf.0d130a')
                }}
              </button>
              <button
                type="button"
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-destructive"
                @click="removeProduct(product.item_id)"
              >
                <Trash2 :size="14" :stroke-width="1.8" />
              </button>
            </div>

            <div
              v-if="expandedId === String(product.item_id)"
              class="space-y-3 border-t border-border/60 px-3 py-3"
            >
              <div class="space-y-1.5">
                <div class="text-xs text-muted-foreground">{{ $t('f504c8cf.b5e06f') }}</div>
                <div class="rounded-lg border border-border bg-card p-2">
                  <SpImagePicker
                    :value="product.image || ''"
                    @input="updateCardField(product.item_id, 'image', $event)"
                  />
                </div>
              </div>
              <div class="space-y-1.5">
                <div class="text-xs text-muted-foreground">{{ $t('f504c8cf.d8a8ac') }}</div>
                <div class="rounded-lg border border-border bg-card p-2">
                  <SpImagePicker
                    :value="product.icon || ''"
                    @input="updateCardField(product.item_id, 'icon', $event)"
                  />
                </div>
              </div>
              <div class="space-y-1.5">
                <div class="text-xs text-muted-foreground">{{ $t('f504c8cf.3944f2') }}</div>
                <SpRichTextEditor
                  :value="product.title || ''"
                  :placeholder="product.item_name || $t('f504c8cf.96641a')"
                  @input="updateCardField(product.item_id, 'title', $event)"
                />
              </div>
              <div class="space-y-1.5">
                <div class="text-xs text-muted-foreground">{{ $t('f504c8cf.3edbe2') }}</div>
                <SpRichTextEditor
                  :value="product.desc || ''"
                  @input="updateCardField(product.item_id, 'desc', $event)"
                />
              </div>
              <div class="space-y-1.5">
                <div class="text-xs text-muted-foreground">{{ $t('f504c8cf.108db1') }}</div>
                <el-input
                  :value="product.rating || ''"
                  size="small"
                  placeholder="4.9"
                  @input="updateCardField(product.item_id, 'rating', $event)"
                />
              </div>
            </div>
          </div>
        </draggable>
        <div v-else class="flex items-center gap-3">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground"
          >
            <ImageIcon :size="16" :stroke-width="1.8" />
          </div>
          <div class="min-w-0 flex-1 truncate text-sm text-foreground">
            {{ $t('f504c8cf.ce1f19') }}
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="h-8 flex-1 rounded-lg border-0 bg-muted px-3 text-sm font-medium text-foreground hover:bg-muted/80"
          @click="openProductPicker"
        >
          {{ selectedProductItems.length ? $t('f504c8cf.47a049') : $t('f504c8cf.fa3aee') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script>
import draggable from 'vuedraggable'
import { GripVertical, Image as ImageIcon, Trash2 } from 'lucide-vue'
import SpImagePicker from '@/components/sp-image-picker/index.vue'
import SpRichTextEditor from '@/components/sp-rich-text-editor/index.vue'
import { GoodsPicker } from '@/components/sp-picker-plus'
import { normalizeProductTabBlockSettings } from '../utils/panelState.js'
import { fetchProductTabProducts, mergeProductTabProducts } from '../utils/productTabProducts.js'

function firstPic(pics) {
  if (Array.isArray(pics)) return pics[0] || ''
  return pics || ''
}

function normalizeProductSnapshot(product = {}, previous = {}) {
  return {
    item_id: product.item_id || product.itemId || previous.item_id,
    item_name: product.item_name || product.itemName || previous.item_name || '',
    pics: product.pics || previous.pics || [],
    price: product.price != null ? product.price : previous.price,
    image: product.image != null ? product.image : previous.image || '',
    icon: product.icon != null ? product.icon : previous.icon || '',
    title: product.title != null ? product.title : previous.title || '',
    desc: product.desc != null ? product.desc : previous.desc || '',
    rating: product.rating != null ? product.rating : previous.rating || '4.9'
  }
}

export default {
  name: 'ProductTabBlockPanel',
  components: { draggable, GripVertical, ImageIcon, Trash2, SpImagePicker, SpRichTextEditor },
  props: {
    section: { type: Object, default: null },
    block: { type: Object, default: null },
    value: { type: Object, default: () => ({}) }
  },
  data() {
    return {
      remoteProductItems: [],
      productRefreshSeq: 0,
      expandedId: ''
    }
  },
  watch: {
    selectedProductKey: {
      immediate: true,
      handler() {
        this.refreshProductItems()
      }
    }
  },
  computed: {
    settings() {
      return normalizeProductTabBlockSettings(this.value)
    },
    selectedProducts() {
      return Array.isArray(this.settings.product_ids) ? this.settings.product_ids : []
    },
    selectedProductKey() {
      return this.selectedProducts.join(',')
    },
    selectedProductItems() {
      const merged = mergeProductTabProducts(
        this.selectedProducts,
        this.remoteProductItems,
        this.settings.product_snapshots || []
      )
      const snapshotMap = new Map(
        (this.settings.product_snapshots || []).map((item) => [String(item.item_id), item])
      )
      return merged.map((product) =>
        normalizeProductSnapshot(product, snapshotMap.get(String(product.item_id)) || {})
      )
    }
  },
  methods: {
    updateField(field, value) {
      this.$emit('change', { [field]: value })
    },
    updateProducts(products) {
      const previousMap = new Map(
        (this.settings.product_snapshots || []).map((item) => [String(item.item_id), item])
      )
      const snapshots = products
        .map((product) =>
          normalizeProductSnapshot(product, previousMap.get(String(product.item_id || product.itemId)) || {})
        )
        .filter((product) => product.item_id)
      this.remoteProductItems = snapshots
      this.$emit('change', {
        product_ids: snapshots.map((product) => product.item_id),
        product_snapshots: snapshots
      })
    },
    updateCardField(productId, field, value) {
      const next = this.selectedProductItems.map((product) => {
        if (String(product.item_id) !== String(productId)) return product
        return { ...product, [field]: value }
      })
      this.updateProducts(next)
    },
    toggleExpand(productId) {
      const id = String(productId)
      this.expandedId = this.expandedId === id ? '' : id
    },
    async refreshProductItems() {
      const productIds = this.selectedProducts.slice()
      const refreshSeq = ++this.productRefreshSeq
      if (!productIds.length) {
        this.remoteProductItems = []
        return
      }
      try {
        const latestProducts = await fetchProductTabProducts(productIds)
        if (refreshSeq !== this.productRefreshSeq) return
        this.remoteProductItems = latestProducts
      } catch (error) {
        if (refreshSeq === this.productRefreshSeq) this.remoteProductItems = []
      }
    },
    removeProduct(productId) {
      const next = this.selectedProductItems.filter(
        (product) => String(product.item_id) !== String(productId)
      )
      this.updateProducts(next)
      if (this.expandedId === String(productId)) this.expandedId = ''
    },
    getCardPreview(product) {
      return product.image || product.icon || firstPic(product.pics)
    },
    async openProductPicker() {
      const result = await this.$dialog.open(GoodsPicker, {
        parent: this,
        title: this.$t('f504c8cf.43d1e2'),
        props: {
          multiple: true,
          initialSelected: this.selectedProductItems
        }
      })
      if (!result) return
      this.updateProducts(result)
    }
  }
}
</script>
