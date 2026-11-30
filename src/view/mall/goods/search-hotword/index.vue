<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<template>
  <SpPage>
    <SpFormPlus
      v-model="filters"
      form-type="searchForm"
      label-width="auto"
      :default-cell-width="280"
      class="mb-4"
      :form-items="searchFormItems"
      @submit="onSearch"
      @reset="onReset"
    />

    <div class="action-container mb-3">
      <el-button type="primary" icon="el-icon-plus" @click="openDialog()">
        {{ $t('deac84b6.b66807') }}
      </el-button>
    </div>

    <SpTable
      ref="table"
      url="/goods/hotwords"
      row-key="id"
      :columns="tableColumns"
      :params="tableParams"
      :page-size="10"
      :page-sizes="[10, 20, 50]"
    />

    <SpDialogPlus
      class="search-hotword-dialog"
      :is-show="dialogVisible"
      :value="{ title: dialogTitle }"
      :close-on-click-modal="false"
      width="600px"
      :button-cancel="{ text: $t('d6ce3fc7.625fb2') }"
      :button-confirm="{ text: $t('deac84b6.be5fbb') }"
      @close="closeDialog"
      @confirm="onDialogConfirm"
    >
      <template slot="body">
        <el-form
          ref="formRef"
          class="hotword-dialog-form"
          :model="form"
          :rules="rules"
          label-width="100px"
        >
          <el-form-item :label="$t('deac84b6.bf1734')" prop="content">
            <el-input
              v-model="form.content"
              class="field-control"
              :placeholder="$t('deac84b6.f7a5ae')"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>

          <el-form-item :label="$t('deac84b6.58c568')" prop="type">
            <el-radio-group v-model="form.type">
              <el-radio label="text">{{ $t('deac84b6.f4b06b') }}</el-radio>
              <el-radio label="image">{{ $t('deac84b6.20def7') }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <template v-if="form.type === 'text'">
            <el-form-item :label="$t('deac84b6.467411')" prop="text_color" class="color-form-item">
              <el-color-picker v-model="form.text_color" size="small" />
            </el-form-item>
            <el-form-item :label="$t('deac84b6.4573a7')" prop="background_color" class="color-form-item">
              <el-color-picker v-model="form.background_color" size="small" />
            </el-form-item>
            <el-form-item :label="$t('deac84b6.5ef69f')">
              <div class="upload-row">
                <el-image
                  v-if="form.icon_url"
                  class="thumb"
                  :src="form.icon_url"
                  fit="contain"
                />
                <el-upload
                  action=""
                  :show-file-list="false"
                  accept=".gif,.png,.jpg,.jpeg"
                  :http-request="(opt) => onUpload(opt, 'icon_url')"
                >
                  <el-button size="small" type="primary" plain>{{ $t('deac84b6.d825ba') }}</el-button>
                </el-upload>
                <el-button v-if="form.icon_url" type="text" @click="form.icon_url = ''">
                  {{ $t('deac84b6.4403fc') }}
                </el-button>
              </div>
              <p class="field-tip">{{ $t('deac84b6.a88baa') }}</p>
            </el-form-item>
          </template>

          <el-form-item v-else :label="$t('deac84b6.b0a4a0')" prop="image_url">
            <div class="upload-row">
              <el-image
                v-if="form.image_url"
                class="thumb"
                :src="form.image_url"
                fit="contain"
              />
              <el-upload
                action=""
                :show-file-list="false"
                accept=".gif,.png,.jpg,.jpeg"
                :http-request="(opt) => onUpload(opt, 'image_url')"
              >
                <el-button size="small" type="primary">{{ $t('deac84b6.ce6855') }}</el-button>
              </el-upload>
            </div>
            <p class="field-tip">{{ $t('deac84b6.ed550e') }}</p>
          </el-form-item>

          <el-form-item :label="$t('deac84b6.c360e9')" prop="sort">
            <el-input-number v-model="form.sort" :min="0" :max="999999" />
            <span class="field-tip ml-2">{{ $t('deac84b6.c9846f') }}</span>
          </el-form-item>

          <el-form-item :label="$t('deac84b6.438907')" prop="timeRange">
            <el-date-picker
              v-model="form.timeRange"
              type="datetimerange"
              value-format="yyyy-MM-dd HH:mm:ss"
              :start-placeholder="$t('deac84b6.592c59')"
              :end-placeholder="$t('deac84b6.f78277')"
              :default-time="['00:00:00', '23:59:59']"
              class="field-datetime-range"
            />
          </el-form-item>

          <el-form-item :label="$t('deac84b6.faf914')" prop="channel" class="channel-form-item">
            <el-radio-group v-model="form.channel" class="channel-radio-group" @change="onChannelChange">
              <el-radio label="mobile">{{ $t('deac84b6.40f82e') }}</el-radio>
              <el-radio label="pc">{{ $t('deac84b6.3d02cc') }}</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item :label="$t('deac84b6.dec2eb')" class="link-form-item">
            <div class="field-path">
              <SpPathSelector
                v-model="form.linkSelector"
                :platform="pathSelectorPlatform"
              />
            </div>
            <p class="field-tip">{{ $t('deac84b6.81313d') }}</p>
          </el-form-item>
        </el-form>
      </template>
    </SpDialogPlus>
  </SpPage>
</template>

<script>
import SpFormPlus from '@/components/sp-form-plus'
import SpTable from '@/components/sp-table'
import SpDialogPlus from '@/components/sp-dialog-plus/main.vue'
import SpPathSelector from '@/components/sp-path-selector/index.vue'
import {
  getHotwordDetail,
  removeHotword,
  saveHotword,
  uploadHotwordImage
} from '@/api/searchHotword'
import { decodeMemberTaskPath, encodeMemberTaskPath } from '@/view/marketing/member-task/path-value'

function jumpPageToLinkSelector(jump_page) {
  if (jump_page == null || jump_page === '') return null
  const d =
    typeof jump_page === 'string'
      ? decodeMemberTaskPath(jump_page)
      : jump_page
  if (!d.linkPage) return null
  return {
    linkPage: d.linkPage,
    id: d.id,
    title: d.title,
    webId: d.webId
  }
}

function defaultForm() {
  return {
    id: null,
    content: '',
    type: 'text',
    text_color: '#000000',
    background_color: '#FFFFFF',
    icon_url: '',
    image_url: '',
    sort: 0,
    timeRange: [],
    channel: 'mobile',
    linkSelector: null
  }
}

export default {
  name: 'SearchHotword',
  components: { SpFormPlus, SpTable, SpDialogPlus, SpPathSelector },
  data() {
    return {
      filters: {
        content: '',
        channel: '',
        status: '',
        timeRange: []
      },
      appliedFilter: {},
      dialogVisible: false,
      dialogTitle: '',
      form: defaultForm()
    }
  },
  computed: {
    rules() {
      const validateImage = (rule, value, callback) => {
        if (this.form.type === 'image' && !(value || '').trim()) {
          callback(new Error(this.$t('deac84b6.e73fd5')))
        } else {
          callback()
        }
      }
      return {
        content: [{ required: true, message: this.$t('deac84b6.39fcdf'), trigger: 'blur' }],
        type: [{ required: true, message: this.$t('deac84b6.7ca066'), trigger: 'change' }],
        timeRange: [{ required: true, message: this.$t('deac84b6.dde02e'), trigger: 'change', type: 'array' }],
        channel: [{ required: true, message: this.$t('deac84b6.20f81a'), trigger: 'change' }],
        image_url: [{ validator: validateImage, trigger: 'change' }]
      }
    },
    channelFilterOptions() {
      return [
        { label: this.$t('deac84b6.40f82e'), value: 'mobile' },
        { label: this.$t('deac84b6.3d02cc'), value: 'pc' }
      ]
    },
    statusFilterOptions() {
      return [
        { label: this.$t('deac84b6.dd4e55'), value: 0 },
        { label: this.$t('deac84b6.c062e3'), value: 1 },
        { label: this.$t('deac84b6.047fab'), value: 2 }
      ]
    },
    searchFormItems() {
      return [
        {
          fieldName: 'content',
          label: this.$t('deac84b6.d9f14d'),
          component: 'input',
          componentProps: { clearable: true, placeholder: this.$t('deac84b6.ffa923') }
        },
        {
          fieldName: 'channel',
          label: this.$t('deac84b6.ebee05'),
          component: 'select',
          componentProps: {
            clearable: true,
            placeholder: this.$t('deac84b6.a8b0c2'),
            options: this.channelFilterOptions
          }
        },
        {
          fieldName: 'status',
          label: this.$t('deac84b6.3fea7c'),
          component: 'select',
          componentProps: {
            clearable: true,
            placeholder: this.$t('deac84b6.a8b0c2'),
            options: this.statusFilterOptions
          }
        },
        {
          fieldName: 'timeRange',
          label: this.$t('deac84b6.438907'),
          cellWidth: 2,
          component: 'datetimepicker',
          componentProps: {
            type: 'datetimerange',
            valueFormat: 'yyyy-MM-dd HH:mm:ss',
            startPlaceholder: this.$t('deac84b6.592c59'),
            endPlaceholder: this.$t('deac84b6.f78277'),
            defaultTime: ['00:00:00', '23:59:59']
          }
        }
      ]
    },
    tableParams() {
      return { ...this.appliedFilter }
    },
    tableColumns() {
      const vm = this
      return [
        { key: 'content', label: vm.$t('deac84b6.d9f14d'), minWidth: 140, showOverflowTooltip: true },
        {
          key: 'type',
          label: vm.$t('deac84b6.9652b8'),
          width: 80,
          formatter: (value) => {
            if (value === 'text') return vm.$t('deac84b6.f4b06b')
            if (value === 'image') return vm.$t('deac84b6.20def7')
            return value
          }
        },
        {
          key: 'channel',
          label: vm.$t('deac84b6.ebee05'),
          width: 110,
          formatter: (value) => vm.formatChannelText(value)
        },
        { key: 'sort', label: vm.$t('deac84b6.c360e9'), width: 80 },
        { key: 'start_time_text', label: vm.$t('deac84b6.065473'), minWidth: 160 },
        { key: 'end_time_text', label: vm.$t('deac84b6.9c0b58'), minWidth: 160 },
        { key: 'status_name', label: vm.$t('deac84b6.3fea7c'), width: 90 },
        {
          key: 'actions',
          label: vm.$t('deac84b6.2b6bc0'),
          width: 140,
          fixed: 'right',
          render: {
            functional: true,
            render(h, context) {
              const row = context.props.row
              return h('div', [
                h(
                  'el-button',
                  {
                    props: { type: 'text' },
                    on: { click: () => vm.openDialog(row) }
                  },
                  vm.$t('deac84b6.95b351')
                ),
                h(
                  'el-button',
                  {
                    props: { type: 'text' },
                    class: 'text-danger',
                    on: { click: () => vm.confirmDelete(row) }
                  },
                  vm.$t('deac84b6.2f4aad')
                )
              ])
            }
          }
        }
      ]
    },
    pathSelectorPlatform() {
      return this.form.channel === 'pc' ? 'web' : ''
    }
  },
  methods: {
    formatChannelText(value) {
      const map = {
        mobile: this.$t('deac84b6.40f82e'),
        pc: this.$t('deac84b6.3d02cc')
      }
      return map[value] || value
    },
    onSearch() {
      const params = {}
      if (this.filters.content) params.content = this.filters.content
      if (this.filters.channel) params.channel = this.filters.channel
      if (this.filters.status !== '' && this.filters.status !== null && this.filters.status !== undefined) {
        params.status = this.filters.status
      }
      const [begin, end] = this.filters.timeRange || []
      if (begin) params.start_time_begin = begin
      if (end) params.start_time_end = end
      this.appliedFilter = params
      this.$nextTick(() => this.$refs.table && this.$refs.table.refresh(true))
    },
    onReset() {
      this.filters = { content: '', channel: '', status: '', timeRange: [] }
      this.onSearch()
    },
    openDialog(row) {
      if (row && row.id) {
        this.dialogTitle = this.$t('deac84b6.897e70')
        getHotwordDetail(row.id)
          .then((res) => {
            this.fillForm(res.data.data)
            this.dialogVisible = true
          })
      } else {
        this.dialogTitle = this.$t('deac84b6.b66807')
        this.form = defaultForm()
        this.dialogVisible = true
        this.$nextTick(() => this.$refs.formRef && this.$refs.formRef.clearValidate())
      }
    },
    fillForm(detail) {
      this.form = {
        id: detail.id,
        content: detail.content,
        type: detail.type,
        text_color: detail.text_color,
        background_color: detail.background_color,
        icon_url: detail.icon_url,
        image_url: detail.image_url,
        sort: detail.sort,
        timeRange: [detail.start_time_text, detail.end_time_text],
        channel: detail.channel,
        linkSelector: jumpPageToLinkSelector(detail.jump_page)
      }
      this.$nextTick(() => this.$refs.formRef && this.$refs.formRef.clearValidate())
    },
    closeDialog() {
      this.dialogVisible = false
      this.form = defaultForm()
    },
    onChannelChange() {
      this.form.linkSelector = null
    },
    onDialogConfirm(done) {
      this.$refs.formRef.validate((valid) => {
        if (!valid) {
          done()
          return
        }
        const jump_page = this.buildJumpPagePayload()
        const payload = {
          content: this.form.content,
          type: this.form.type,
          text_color: this.form.text_color,
          background_color: this.form.background_color,
          icon_url: this.form.icon_url,
          image_url: this.form.image_url,
          sort: this.form.sort,
          start_time: this.form.timeRange[0],
          end_time: this.form.timeRange[1],
          channel: this.form.channel,
          jump_page
        }
        if (this.form.id) payload.id = this.form.id
        saveHotword(payload)
          .then(() => {
            this.$message.success(this.$t('deac84b6.3b1083'))
            this.dialogVisible = false
            this.form = defaultForm()
            this.$refs.table && this.$refs.table.refresh(!!payload.id)
          })
          .finally(() => done())
      })
    },
    confirmDelete(row) {
      this.$confirm(this.$t('deac84b6.b8c9ac', { content: row.content }), this.$t('deac84b6.02d981'), {
        type: 'warning'
      })
        .then(() => removeHotword(row.id))
        .then(() => {
          this.$message.success(this.$t('deac84b6.0007d1'))
          this.$refs.table.refresh(false)
        })
        .catch(() => {})
    },
    buildJumpPagePayload() {
      const selector = this.form.linkSelector
      if (!selector || !selector.linkPage) return null
      const extra = selector.extra ? { ...selector.extra } : {}
      if (selector.title) extra.title = selector.title
      if (selector.webId) extra.webId = selector.webId
      return encodeMemberTaskPath(selector.linkPage, selector.id, extra) || null
    },
    async onUpload({ file }, field) {
      if (!file) return
      const sizeMb = file.size / 1024 / 1024
      if (sizeMb >= 5) {
        this.$message.warning(this.$t('deac84b6.98822f'))
        return
      }
      try {
        const res = await uploadHotwordImage(file)
        const url = res.data?.data?.url
        if (!url) {
          this.$message.error(this.$t('deac84b6.54e5de'))
          return
        }
        this.form[field] = url
        if (field === 'image_url') {
          this.$refs.formRef && this.$refs.formRef.validateField('image_url')
        }
        this.$message.success(this.$t('deac84b6.a7699b'))
      } catch (e) {
        /* request 拦截 */
      }
    }
  }
}
</script>

<style scoped lang="scss">
.action-container {
  display: flex;
  gap: 8px;
}
.field-tip {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
  margin: 4px 0 0;
}
.ml-2 {
  margin-left: 8px;
}
.search-hotword-dialog ::v-deep .el-dialog__body {
  overflow: visible;
  padding-bottom: 16px;
}
.search-hotword-dialog ::v-deep .sp-dialog-plus__body {
  overflow: visible;
}
.hotword-dialog-form {
  width: 100%;
  padding-right: 4px;
}
.hotword-dialog-form ::v-deep .el-form-item__content {
  line-height: 32px;
}
.hotword-dialog-form ::v-deep .field-control {
  width: 100%;
  max-width: 460px;
}
.hotword-dialog-form ::v-deep .field-datetime-range {
  width: 100%;
  max-width: 460px;
}
.hotword-dialog-form ::v-deep .field-datetime-range.el-date-editor--datetimerange {
  .el-range-input {
    flex: 1;
    min-width: 0;
  }
  .el-range-separator {
    flex-shrink: 0;
    padding: 0 4px;
    line-height: 24px;
  }
}
.hotword-dialog-form ::v-deep .el-input-number {
  width: 140px;
}
.hotword-dialog-form .channel-form-item {
  margin-bottom: 18px;
}
.hotword-dialog-form .channel-radio-group ::v-deep .el-radio {
  margin-right: 24px;
  line-height: 32px;
}
.hotword-dialog-form .field-path {
  max-width: 460px;
}
.hotword-dialog-form .link-form-item ::v-deep .sp-path-selector {
  flex-wrap: wrap;
  gap: 6px;
}
.hotword-dialog-form .link-form-item ::v-deep .sp-path-selector__type {
  width: 108px;
  flex-shrink: 0;
}
.hotword-dialog-form .link-form-item ::v-deep .sp-path-selector__input {
  flex: 1 1 200px;
  min-width: 0;
}
.hotword-dialog-form .color-form-item {
  margin-bottom: 12px;
}
.upload-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.thumb {
  width: 72px;
  height: 72px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
.text-danger {
  color: #f56c6c;
}
</style>