<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<template>
  <div class="flex h-[50px] items-center justify-between bg-white">
    <div class="flex items-center gap-2">
      <slot />
      <!-- <Menu /> -->
      <!-- <ExIcon type="button" name="Menu" :size="20" /> -->

      <!-- 面包屑 -->
      <!-- <el-breadcrumb class="ml-2" v-if="!$slots.default">
        <el-breadcrumb-item>首页</el-breadcrumb-item>
        <el-breadcrumb-item>promotion list</el-breadcrumb-item>
      </el-breadcrumb> -->
    </div>

    <div class="flex items-center gap-2 px-3">
      <MenuSearch />
      <div class="text-[#B3B3B3] text-[13px] mx-2">|</div>
      <!-- <SpIcon class="p-2" button radius name="translate" :size="16" @click="handleSystemInfo" /> -->

      <button type="button" class="enable-mcp-entry" @click="mcpDialogVisible = true">
        <svg
          class="enable-mcp-icon"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M6.34533 14.6667C6.0187 13.6015 5.52593 12.8074 4.86703 12.2844C3.87867 11.4999 2.30828 11.9875 1.72819 11.1783C1.14811 10.3691 2.13461 8.88107 2.48078 8.00303C2.82695 7.12503 1.15393 6.81457 1.34925 6.5653C1.47947 6.39913 2.3249 5.9196 3.88557 5.12673C4.329 2.59785 5.96693 1.33341 8.7994 1.33341C13.048 1.33341 14.6667 4.9354 14.6667 7.22637C14.6667 9.51737 12.7067 11.9855 9.9147 12.5176C9.66503 12.8812 10.0251 13.5976 10.9949 14.6667"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M6.4999 4.83337C6.28213 5.67813 6.34693 6.2713 6.6943 6.61287C7.04167 6.95447 7.6337 7.17783 8.4704 7.283C8.28057 8.37257 8.51203 8.88373 9.16473 8.81647C9.81747 8.7492 10.2096 8.478 10.3413 8.0028C11.3614 8.2895 11.9143 8.04957 11.9999 7.283C12.1284 6.13313 11.5083 5.21587 11.2541 5.21587C10.9999 5.21587 10.3413 5.18493 10.3413 4.83337C10.3413 4.48177 9.57197 4.28313 8.87763 4.28313C8.1833 4.28313 8.60117 3.8151 7.64773 4.00003C7.0121 4.1233 6.6295 4.40107 6.4999 4.83337Z"
            stroke="currentColor"
            stroke-linejoin="round"
          />
          <path
            d="M10.1667 8.50007C9.82777 8.71043 9.3626 9.06017 9.16673 9.3334C8.6771 10.0166 8.27993 10.4325 8.19303 10.8694"
            stroke="currentColor"
            stroke-linecap="round"
          />
        </svg>
        <span>启用MCP服务</span>
      </button>

      <div class="text-[#B3B3B3] text-[13px] mx-2">|</div>

      <SpLanguage>
        <span class="text-[13px] ml-1">{{ currentLang }}</span>
      </SpLanguage>

      <EnableMcpDialog :visible.sync="mcpDialogVisible" />

      <div class="text-[#B3B3B3] text-[13px] mx-2">|</div>

      <el-dropdown @command="handleCommand">
        <div
          class="h-[36px] hover:bg-gray-100 rounded-full flex items-center justify-center"
          style="padding: 6px"
        >
          <el-avatar :size="24" :src="accountAvatar" />
          <span class="text-[13px] ml-1">{{ accountInfo.username }}</span>
        </div>
        <el-dropdown-menu slot="dropdown" style="width: 200px">
          <el-dropdown-item command="user-center">
            <div class="flex items-center gap-2">
              <SpIcon name="user" :size="16" />
              <span>{{ $t('3282e396.409120') }}</span>
            </div>
          </el-dropdown-item>
          <el-dropdown-item command="password">
            <div class="flex items-center gap-2">
              <SpIcon name="key" :size="16" />
              <span>{{ $t('3282e396.7fc88a') }}</span>
            </div>
          </el-dropdown-item>
          <el-dropdown-item divided command="logout">
            <div class="flex items-center gap-2">
              <SpIcon name="logout" :size="16" />
              <span>{{ $t('3282e396.44efd1') }}</span>
            </div>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>

      <div v-if="IS_DISTRIBUTOR()" class="text-[#B3B3B3] text-[13px] mx-2">|</div>

      <SpIcon
        v-if="IS_DISTRIBUTOR()"
        button
        radius
        name="shop"
        :size="16"
        @click="handleShopList"
      />

      <div class="text-[#B3B3B3] text-[13px] mx-2">|</div>

      <SpIcon class="p-2" button radius name="info" :size="16" @click="handleSystemInfo">
        <span class="text-[13px] ml-1">{{ $t('3282e396.b7ea5e') }}</span>
      </SpIcon>
    </div>
  </div>
</template>

<script>
import moment from 'moment'
import { getBasePath, IS_DISTRIBUTOR } from '@/utils'
import DEFAULT_USER from '@/assets/images/default-user.png'
import i18n from '@/i18n'
import UserInfo from './components/user-info.vue'
import SYSTEM_CONFIG from '@/config'
import ChangePassword from './components/change-password.vue'
import config from '../../../package.json'
import MenuSearch from './components/menu-search.vue'
import EnableMcpDialog from './components/enable-mcp-dialog.vue'

export default {
  name: 'LayoutHeader',
  components: {
    MenuSearch,
    EnableMcpDialog
  },
  data() {
    return {
      systemInfo: [],
      currentLang: '',
      mcpDialogVisible: false
    }
  },
  computed: {
    accountInfo() {
      return this.$store.state.user.accountInfo
    },
    accountAvatar() {
      return this.$store.state.user.accountInfo?.head_portrait || DEFAULT_USER
    }
  },
  async mounted() {
    const res = await this.$api.company.getActivateInfo()
    this.systemInfo = [
      { label: 'COMPANY_ID', value: res.company_id },
      {
        label: this.$t('3282e396.22e888'),
        value: moment(res.expired_at * 1000).format('YYYY-MM-DD HH:mm:ss')
      },
      { label: this.$t('3282e396.ec58b1'), value: config.version },
      { label: this.$t('3282e396.21a55d'), value: res.version },
      { label: this.$t('3282e396.b5441a'), value: res.java_runtime_version },
      { label: this.$t('3282e396.defd5b'), value: res.os },
      { label: this.$t('3282e396.db055e'), value: res.web_server },
      { label: this.$t('3282e396.3dbe51'), value: res.db_version },
      { label: this.$t('3282e396.5da695'), value: res.redis_version },
      // { label: 'API域名', value: res.app_url },
      { label: this.$t('3282e396.dc935e'), value: res.disk_driver },
      { label: this.$t('3282e396.358523'), value: res.lumen_version },
      { label: this.$t('3282e396.ff6855'), value: SYSTEM_CONFIG.productName }
    ]

    this.currentLang = i18n[this.$store.state.system.lang]
  },
  methods: {
    async handleCommand(command) {
      if (command === 'logout') {
        await this.$confirm(this.$t('3282e396.980e0f'), this.$t('3282e396.02d981'))
        this.handleLogout()
      } else if (command === 'user-center') {
        const userInfo = {
          account: this.accountInfo.mobile,
          nickname: this.accountInfo.username,
          avatar: this.accountInfo.head_portrait || ''
        }
        console.log('accountInfo', userInfo)
        await this.$dialog.open({
          buttonConfirm: {
            text: this.$t('3282e396.be5fbb')
          },
          title: this.$t('3282e396.eab129'),
          content: <UserInfo ref='userInfoForm' value={userInfo} />,
          size: 'mini',
          confirmBefore: async () => {
            try {
              await this.$refs.userInfoForm.onSubmit()
              setTimeout(async () => {
                this.handleLogout()
              }, 1000)
            } catch (error) {
              throw new Error(error)
            }
          }
        })
      } else if (command === 'password') {
        await this.$dialog.open({
          title: this.$t('3282e396.7fc88a'),
          content: <ChangePassword ref='changePasswordForm' />,
          size: 'mini',
          confirmBefore: async () => {
            try {
              await this.$refs.changePasswordForm.onSubmit()
              setTimeout(async () => {
                this.handleLogout()
              }, 1000)
            } catch (error) {
              throw new Error(error)
            }
          }
        })
      }
    },
    async handleLogout() {
      const basePath = getBasePath()
      await this.$api.login.getAuthorizelogout()
      await this.$api.login.invalidateToken()
      this.$store.commit('user/logout')
      this.$store.commit('system/logout')
      this.$router.push(basePath ? `/${basePath}/login` : '/login')
    },
    handleShopList() {
      this.$router.push('/shopadmin/shoplist')
    },
    handleSystemInfo() {
      this.$dialog.open({
        buttonConfirm: {
          visible: false
        },
        title: this.$t('3282e396.b7ea5e'),
        content: (
          <div>
            <el-descriptions column={3} border size='medium'>
              {this.systemInfo.map((item) => (
                <el-descriptions-item>
                  <template slot='label'>{item.label}</template>
                  <span>{item.value}</span>
                </el-descriptions-item>
              ))}
            </el-descriptions>
          </div>
        ),
        size: 'medium'
      })
    }
  }
}
</script>

<style scoped>
.enable-mcp-entry {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 4px;
  border: none;
  background: transparent;
  color: #555;
  font-size: 13px;
  cursor: pointer;
  border-radius: 4px;
}
.enable-mcp-entry:hover {
  background: #f5f5f5;
}
.enable-mcp-icon {
  display: block;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  color: #555;
  overflow: visible;
}
</style>
