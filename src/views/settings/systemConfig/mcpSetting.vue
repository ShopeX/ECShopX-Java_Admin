<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.

  MCP 设置（启用 Admin MCP 服务入口）
-->
<template>
  <SpPage v-loading="loading">
    <div class="mcp-setting">
      <div class="mb-4">
        <h2 class="page-title">MCP 设置</h2>
        <p class="page-desc">
          启用后可将 ECShopX 管理端能力以 Admin MCP（ecshopx-admin）形式接入 Cursor 等 AI 客户端。
        </p>
      </div>

      <el-form label-width="140px" class="setting-form">
        <el-form-item label="启用 MCP 服务">
          <el-switch v-model="form.enabled" active-text="已启用" inactive-text="未启用" />
        </el-form-item>

        <template v-if="form.enabled">
          <el-form-item label="服务名称">
            <span class="mono">{{ form.server_name || 'ecshopx-admin' }}</span>
          </el-form-item>
          <el-form-item label="MCP 地址">
            <div class="url-row">
              <el-input v-model="form.mcp_url" readonly />
              <el-button @click="copyText(form.mcp_url)">复制</el-button>
            </div>
            <div class="form-tip">在 Cursor → Settings → MCP 中新增 Streamable HTTP 服务，粘贴该地址后连接并完成授权。</div>
          </el-form-item>
          <el-form-item label="Cursor 配置示例">
            <pre class="config-block">{{ cursorSnippet }}</pre>
            <el-button size="mini" @click="copyText(cursorSnippet)">复制配置</el-button>
          </el-form-item>
        </template>

        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
        </el-form-item>
      </el-form>
    </div>
  </SpPage>
</template>

<script>
import { getMcpSetting, saveMcpSetting } from '@/api/mcp'

export default {
  name: 'McpSetting',
  data() {
    return {
      loading: false,
      submitting: false,
      form: {
        enabled: false,
        mcp_url: '',
        server_name: 'ecshopx-admin'
      }
    }
  },
  computed: {
    cursorSnippet() {
      const url = this.form.mcp_url || 'https://your-host/api/mcp'
      return JSON.stringify(
        {
          mcpServers: {
            'ecshopx-admin': {
              url
            }
          }
        },
        null,
        2
      )
    }
  },
  mounted() {
    this.load()
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const res = await getMcpSetting()
        const data = (res && res.data && res.data.data) || res.data || res || {}
        this.form.enabled = !!data.enabled
        this.form.mcp_url = data.mcp_url || ''
        this.form.server_name = data.server_name || 'ecshopx-admin'
      } catch (e) {
        // keep defaults
      } finally {
        this.loading = false
      }
    },
    async handleSubmit() {
      this.submitting = true
      try {
        const res = await saveMcpSetting({ enabled: this.form.enabled })
        const data = (res && res.data && res.data.data) || res.data || res || {}
        this.form.enabled = !!data.enabled
        this.form.mcp_url = data.mcp_url || this.form.mcp_url
        this.form.server_name = data.server_name || this.form.server_name
        this.$message.success('保存成功')
      } catch (e) {
        this.$message.error((e && e.message) || '保存失败')
      } finally {
        this.submitting = false
      }
    },
    async copyText(text) {
      if (!text) return
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text)
        } else {
          const input = document.createElement('textarea')
          input.value = text
          document.body.appendChild(input)
          input.select()
          document.execCommand('copy')
          document.body.removeChild(input)
        }
        this.$message.success('已复制')
      } catch (e) {
        this.$message.error('复制失败')
      }
    }
  }
}
</script>

<style scoped>
.mcp-setting {
  max-width: 760px;
  padding: 24px;
}
.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #111;
}
.page-desc {
  margin: 8px 0 0;
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
}
.setting-form {
  margin-top: 24px;
}
.url-row {
  display: flex;
  gap: 8px;
  max-width: 560px;
}
.form-tip {
  margin-top: 6px;
  color: #999;
  font-size: 12px;
  line-height: 1.4;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}
.config-block {
  margin: 0 0 8px;
  padding: 12px 14px;
  max-width: 560px;
  background: #f7f8fa;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
