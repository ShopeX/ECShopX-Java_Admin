<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.

  Figma「安装ECShopX MCP」弹窗：顶栏「启用MCP服务」入口。
-->
<template>
  <el-dialog
    :visible.sync="visibleProxy"
    width="540px"
    custom-class="enable-mcp-dialog"
    :show-close="false"
    append-to-body
  >
    <div class="mcp-modal">
      <div class="title-row">
        <div class="title-left">
          <span class="title">安装ECShopX MCP</span>
          <el-tooltip content="将管理端能力以 MCP 形式接入 AI 客户端" placement="top">
            <i class="el-icon-info tip-icon" />
          </el-tooltip>
        </div>
        <button type="button" class="close-btn" aria-label="关闭" @click="close">
          <i class="el-icon-close" />
        </button>
      </div>

      <div class="intro">
        <p class="intro-main">
          复制指令到 <span class="highlight">workbuddy、Cindy</span>, 一键安装
        </p>
        <p class="intro-sub">Agent工具直接读取商品、查订单、看销量</p>
        <div class="agent-icons-row" aria-hidden="true">
          <div
            v-for="icon in agentIcons"
            :key="icon.name"
            class="agent-icon"
            :style="{ width: icon.w + 'px', height: icon.h + 'px' }"
          >
            <img
              class="agent-icon-sprite"
              :src="agentSprite"
              alt=""
              draggable="false"
              :style="{
                width: icon.sw + '%',
                height: icon.sh + '%',
                left: icon.sl + '%',
                top: icon.st + '%'
              }"
            />
          </div>
        </div>
      </div>

      <div class="cmd-box">
        <div class="cmd-text" :title="commandText">{{ commandText }}</div>
        <button type="button" class="cmd-copy" @click="copyCommand">
          <i class="el-icon-document-copy" />
        </button>
      </div>

      <div class="footer-actions">
        <a
          class="tutorial-link"
          :href="tutorialUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          查看教程
        </a>
        <el-button type="primary" class="copy-btn" @click="copyCommand">复制指令</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { getMcpSetting } from '@/api/mcp'
import agentSprite from '@/assets/images/mcp/agent-sprite.png'

const DEFAULT_TUTORIAL_URL = 'https://doc.shopex.cn/ecshopx/docs/readme.html'

/** Figma 19:919：原图 sprite + 百分比定位，避免整行导出二次缩放发糊 */
const AGENT_ICONS = [
  { name: 'qwen', w: 28.271, h: 28.254, sw: 2048, sh: 1352, sl: -620, st: -528 },
  { name: 'claude', w: 22.617, h: 22.604, sw: 2560, sh: 1690, sl: -920, st: -675 },
  { name: 'perplexity', w: 22.617, h: 22.604, sw: 2560, sh: 1690, sl: -1055, st: -675 },
  { name: 'chatgpt', w: 19.225, h: 20.343, sw: 3011.76, sh: 1877.78, sl: -1405.88, st: -755.56 },
  { name: 'claude-star', w: 19.225, h: 20.343, sw: 3011.76, sh: 1877.78, sl: -1564.71, st: -755.56 },
  { name: 'copilot', w: 24.879, h: 23.734, sw: 2327.27, sh: 1609.52, sl: -1322.73, st: -638.1 },
  { name: 'terminal', w: 23.748, h: 22.604, sw: 2438.1, sh: 1690, sl: -1509.52, st: -675 },
  { name: 'avatar', w: 18.094, h: 22.604, sw: 3200, sh: 1690, sl: -2162.5, st: -675 }
]

export default {
  name: 'EnableMcpDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      mcpUrl: '',
      tutorialUrl: DEFAULT_TUTORIAL_URL,
      loading: false,
      agentSprite,
      agentIcons: AGENT_ICONS
    }
  },
  computed: {
    visibleProxy: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    },
    commandText() {
      const url = this.mcpUrl || `${window.location.origin}/api/mcp`
      return `请帮我连接这个 MCP 服务：${url}。安装完成后，通过可用的浏览器打开授权页面，让我完成登录和授权。如果无法自动打开浏览器，请把授权链接发给我。授权成功后，告诉我这个MCP能做什么。`
    }
  },
  watch: {
    visible(val) {
      if (val) this.load()
    }
  },
  methods: {
    close() {
      this.visibleProxy = false
    },
    async load() {
      this.loading = true
      try {
        const res = await getMcpSetting()
        const data = res?.data?.data != null ? res.data.data : res?.data ?? res ?? {}
        this.mcpUrl = data.mcp_url || `${window.location.origin}/api/mcp`
        this.tutorialUrl = data.tutorial_url || DEFAULT_TUTORIAL_URL
      } catch (e) {
        this.mcpUrl = `${window.location.origin}/api/mcp`
        this.tutorialUrl = DEFAULT_TUTORIAL_URL
      } finally {
        this.loading = false
      }
    },
    async copyCommand() {
      const text = this.commandText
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
        this.$message.success('指令已复制')
      } catch (e) {
        this.$message.error('复制失败')
      }
    }
  }
}
</script>

<style scoped>
.mcp-modal {
  padding: 4px 2px 8px;
}
.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}
.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.title {
  font-size: 16px;
  font-weight: 700;
  color: #202528;
  line-height: 24px;
}
.tip-icon {
  color: #858789;
  cursor: default;
}
.close-btn {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 12px;
  background: #f0f1f2;
  color: #555;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.intro {
  text-align: center;
  margin-bottom: 28px;
}
.intro-main {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #202528;
  line-height: 24px;
}
.highlight {
  color: #00b93e;
}
.intro-sub {
  margin: 9px 0 0;
  font-size: 14px;
  color: #858789;
  line-height: 21px;
}
.agent-icons-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 12px auto 0;
  width: 235px;
  height: 28px;
}
.agent-icon {
  position: relative;
  flex-shrink: 0;
  overflow: hidden;
  pointer-events: none;
}
.agent-icon-sprite {
  position: absolute;
  max-width: none;
  image-rendering: -webkit-optimize-contrast;
}
.cmd-box {
  display: flex;
  align-items: stretch;
  height: 40px;
  border: 1px solid #dddee1;
  border-radius: 13px;
  background: #f5f5f7;
  overflow: hidden;
  margin-bottom: 20px;
}
.cmd-text {
  flex: 1;
  padding: 0 14px;
  font-size: 12px;
  color: #a3a6a9;
  line-height: 40px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cmd-copy {
  width: 41px;
  border: none;
  border-left: 1px solid #dddee1;
  background: #e9e9ec;
  color: #555;
  cursor: pointer;
}
.footer-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
}
.tutorial-link {
  font-size: 12px;
  font-weight: 500;
  color: #0068ff;
  text-decoration: none;
}
.copy-btn {
  min-width: 88px;
  height: 35px;
  padding: 0 16px;
  border-radius: 19px;
  background: #0068ff;
  border-color: #0068ff;
}
</style>

<style>
.enable-mcp-dialog {
  border-radius: 25px;
  overflow: hidden;
}
.enable-mcp-dialog .el-dialog__header {
  display: none;
}
.enable-mcp-dialog .el-dialog__body {
  padding: 20px 22px;
}
</style>
