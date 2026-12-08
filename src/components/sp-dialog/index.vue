<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<style lang="scss">
.sp-dialog {
  .el-dialog__header {
    border-bottom: 1px solid #f5f5f5;
  }
  .el-dialog__body {
    padding: 16px;
    .el-form {
      margin-right: 100px;
    }
    .el-table {
      line-height: initial;
    }
    .el-table__row {
      td {
        padding: 6px 0;
      }
    }
  }
  .el-dialog__footer {
    border-top: 1px solid #f5f5f5;
  }
}

.sp-dialog.dialog-cancelorder {
  .el-dialog__body .el-form {
    margin-right: 0 !important;
  }
}
</style>

<script>
import SpForm from '../sp-form'
import { isFunction } from '@/utils'
export default {
  name: 'SpDialog',
  inheritAttrs: false,
  props: {
    title: String,
    value: {
      type: Boolean,
      default: false
    },
    formList: Array,
    form: Object,
    loading: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: false
    },
    width: {
      type: String,
      default: '800px'
    },
    labelWidth: {
      type: String,
      default: '120px'
    },
    confirmStatus: {
      type: Boolean,
      default: false
    },
    isShowFooter: {
      type: Boolean,
      default: true
    },
    confirmBtnText: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      localForm: {}
    }
  },
  created() {
    console.log('sp-dialog. created')
  },
  methods: {
    handleCancel() {
      this.$emit('input', false)
    },
    onFormSubmit() {
      this.$emit('onSubmit')
    },
    resetForm() {
      this.$refs['form'] && this.$refs['form'].resetForm()
    },
    // 校验失败时给出可见提示，避免「点确定没反应」
    onConfirm() {
      const formRef = this.$refs['form']
      if (!formRef || typeof formRef.handleSubmit !== 'function') return
      const result = formRef.handleSubmit()
      if (result && typeof result.catch === 'function') {
        result.catch((errFields) => {
          const firstField = errFields && Object.keys(errFields)[0]
          const firstError = firstField && errFields[firstField] && errFields[firstField][0]
          if (firstError && firstError.message) {
            this.$message.warning(firstError.message)
          }
        })
      }
    }
  },
  render() {
    const {
      title,
      value,
      form,
      formList,
      width,
      labelWidth,
      confirmStatus,
      isShowFooter,
      confirmBtnText
    } = this
    const confirmText = confirmBtnText != null ? confirmBtnText : this.$t('ac7ddd5c.38cf16')

    if (!value) {
      return null
    }

    const dialogClass = ['sp-dialog', this.$attrs.class].filter(Boolean)

    return (
      <el-dialog
        class={dialogClass}
        title={title}
        visible={value}
        width={width}
        append-to-body
        onclose={this.handleCancel}
        close-on-click-modal={false}
      >
        <SpForm
          ref='form'
          value={form}
          formList={formList}
          submit={false}
          labelWidth={labelWidth}
          on-onSubmit={this.onFormSubmit}
        />
        {isShowFooter && (
          <div slot='footer' class='dialog-footer'>
            <el-button onClick={this.handleCancel}>{this.$t('ac7ddd5c.c08ab9')}</el-button>
            <el-button
              loading={confirmStatus}
              type='primary'
              onClick={this.onConfirm}
            >
              {confirmText}
            </el-button>
          </div>
        )}
      </el-dialog>
    )
  }
}
</script>
