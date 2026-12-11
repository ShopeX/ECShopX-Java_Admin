<!--
  Copyright © ShopeX （http://www.shopex.cn）. All rights reserved.
  See LICENSE file for license details.
-->

<template>
  <SpPage :title="$t('3cdfcea1.168447')">
    <template slot="page-footer">
      <div v-if="btnActions.length > 0" class="text-center">
        <el-button
          v-for="(btn, index) in btnActions"
          :key="`btn-item__${index}`"
          type="primary"
          plain
          @click="handleAction(btn)"
        >
          {{ btn.name }}
        </el-button>
      </div>
    </template>
    <div v-loading="loading" class="page-order-index">
      <el-card class="el-card--normal">
        <el-row class="card-panel">
          <el-col
            v-for="(item, index) in infoList"
            v-if="item.is_show"
            :key="`item__${index}`"
            class="card-panel-item"
            :span="6"
          >
            <span class="card-panel__label">{{ item.label }}</span>
            <span v-if="item.field === 'presaleTypeTxt'" class="card-panel__value">
              <el-tag v-if="getFiledValue(item.field)" type="warning" size="small">
                {{ getFiledValue(item.field) }}
              </el-tag>
            </span>
            <span v-else class="card-panel__value">{{ getFiledValue(item.field) }}</span>
          </el-col>
        </el-row>
      </el-card>

      <el-card v-if="is_community" class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.ba9c75') }}</div>
        <el-row class="card-panel">
          <el-col
            v-for="(item, index) in communityInfoList"
            v-if="item.is_show"
            :key="`item__${index}`"
            class="card-panel-item"
            :span="6"
          >
            <span class="card-panel__label">{{ item.label }}</span>
            <span class="card-panel__value">{{ getFiledValue(item.field) }}</span>
          </el-col>
          <el-col
            v-for="(item, index) in communityExtra"
            :key="`item__${index}`"
            class="card-panel-item"
            :span="6"
          >
            <span class="card-panel__label">{{ index }}：</span>
            <span class="card-panel__value">{{ item }}</span>
          </el-col>
        </el-row>
      </el-card>

      <el-card class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.9bf857') }}</div>
        <div class="card-panel">
          <span class="card-panel__value">{{ memberRemark || $t('3cdfcea1.101e5b') }}</span>
        </div>
      </el-card>

      <el-card class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.1971f2') }}</div>
        <div class="card-panel">
          <span class="card-panel__value">{{ merchantRemark || $t('3cdfcea1.2a450f') }}</span>
        </div>
      </el-card>

      <el-card class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.08ea4e') }}</div>
        <div class="card-panel">
          <el-table v-if="orderInfo" border :data="orderInfo.items">
            <el-table-column prop="item_id" :label="$t('3cdfcea1.858526')" width="80" />
            <el-table-column prop="pic" :label="$t('3cdfcea1.9b94b1')" width="120">
              <template slot-scope="scope">
                <el-image class="item-image" fit="fill" :src="`${wximageurl}${scope.row.pic}`" />
              </template>
            </el-table-column>
            <el-table-column prop="item_name" :label="$t('3cdfcea1.1fd1d5')" width="180">
              <template slot-scope="scope">
                <div class="ell3">
                  <el-tag
                    v-if="scope.row.is_prescription == 1"
                    type="primary"
                    size="mini"
                    style="background-color: #fff"
                  >
                    {{ $t('3cdfcea1.e8b7e1') }}
                  </el-tag>
                  {{ scope.row.item_name }}
                </div>
                <el-tag v-if="scope.row.order_item_type == 'gift'" size="mini" type="success">
                  {{ $t('3cdfcea1.d017cc') }}
                </el-tag>
              </template>
            </el-table-column>
            <!-- <el-table-column v-if="orderInfo.prescription_status" prop="instructions" label="处方用量" width="160" /> -->
            <el-table-column prop="item_holder" :label="$t('3cdfcea1.2af133')" width="100">
              <template slot-scope="scope">
                <div class="ell3">
                  {{ $t(goodCategoryMap[scope.row.item_holder]) }}
                </div>
              </template>
            </el-table-column>

            <!--          <el-table-column prop="item_spec_desc" label="SPU编码">-->
            <!--            <template slot-scope="scope">-->
            <!--              {{ scope.row.goods_bn }}-->
            <!--            </template>-->
            <!--          </el-table-column>-->
            <el-table-column prop="item_spec_desc" :label="$t('3cdfcea1.b54bd0')">
              <template slot-scope="scope">
                {{ scope.row.item_bn }}
              </template>
            </el-table-column>
            <el-table-column prop="item_spec_desc" :label="$t('3cdfcea1.ea887b')">
              <template slot-scope="scope">
                {{ scope.row.item_spec_desc ? scope.row.item_spec_desc : $t('3cdfcea1.048df4') }}
              </template>
            </el-table-column>

            <el-table-column
              v-if="orderInfo.prescription_status"
              prop="medicine_symptom_set"
              :label="$t('3cdfcea1.0b00b0')"
              width="160"
            >
              <template slot-scope="scope">
                <div v-for="item in scope.row.medicine_symptom_set" :key="item.id">
                  {{ item }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="supplier_name" :label="$t('3cdfcea1.55c61d')" width="120">
              <template slot-scope="scope">
                {{ scope.row.supplier_name ? scope.row.supplier_name : $t('3cdfcea1.491c0c') }}
              </template>
            </el-table-column>
            <el-table-column prop="price" :label="$t('3cdfcea1.6bf871')" width="100">
              <template slot-scope="scope">
                {{ (scope.row.price / 100).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="cost_price" :label="$t('3cdfcea1.17b4aa')" width="100">
              <template slot-scope="scope">
                {{ formatOrderMoney(scope.row.cost_price, scope.row.fee_symbol) }}
              </template>
            </el-table-column>
            <el-table-column prop="cost_price" :label="$t('3cdfcea1.066804')" width="100">
              <template slot-scope="scope">
                {{ formatOrderMoney(scope.row.cost_price, scope.row.fee_symbol) }}
              </template>
            </el-table-column>
            <el-table-column prop="num" :label="$t('3cdfcea1.0bf60b')" width="80" />
            <el-table-column
              v-if="orderInfo.type == '1'"
              prop="price"
              :label="$t('3cdfcea1.ecd6be')"
              width="120"
            >
              <template slot-scope="scope">
                <span>{{ (scope.row.taxable_fee / 100).toFixed(2) }}</span>
              </template>
            </el-table-column>

            <el-table-column :label="$t('3cdfcea1.5746e7')" width="120">
              <template slot-scope="scope">
                {{ (scope.row.item_fee / 100).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('3cdfcea1.95f245')" width="120">
              <template slot-scope="scope">
                {{ (scope.row.cost_fee / 100).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('3cdfcea1.1f1eac')" width="120">
              <template slot-scope="scope">
                {{ formatOrderMoney(scope.row.cost_fee, scope.row.fee_symbol) }}
              </template>
            </el-table-column>
            <el-table-column
              v-if="!VERSION_IN_PURCHASE()"
              :label="$t('3cdfcea1.5c7afc')"
              width="120"
            >
              <template slot-scope="scope">
                {{ (scope.row.member_discount / 100).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('3cdfcea1.2ecbc8')" width="120">
              <template slot-scope="scope">
                {{ formatOrderMoney(scope.row.point_fee, scope.row.fee_symbol) }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('3cdfcea1.e95382')" width="120">
              <template slot-scope="scope">
                {{ formatOrderMoney(scope.row.total_fee, scope.row.fee_symbol) }}
              </template>
            </el-table-column>
            <el-table-column :label="$t('3cdfcea1.aae045')" width="100">
              <template slot-scope="scope">
                {{ (scope.row.discount_fee / 100).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column
              v-if="!VERSION_IN_PURCHASE() && !VERSION_STANDARD()"
              :label="$t('3cdfcea1.f8d735')"
            >
              <template slot-scope="scope">
                <span>{{ scope.row.fee_rate }}</span>
              </template>
            </el-table-column>
            <template v-if="orderInfo.delivery_status == 'DONE' && orderInfo.delivery_corp">
              <el-table-column :label="$t('3cdfcea1.c3c7a1')">
                <template slot-scope="scope">
                  <span>{{ $t('3cdfcea1.355409') }}</span>
                </template>
              </el-table-column>
              <!-- <el-table-column label="快递公司" width="150px">
              <template slot-scope="scope">
                <span v-if="orderInfo.order_status == 'WAIT_BUYER_CONFIRM'">
                  <el-select v-model="scope.row.delivery_corp" placeholder="请选择快递公司">
                    <el-option
                      v-for="item in dlycorps"
                      :key="item.name"
                      :label="item.name"
                      :value="item.value"
                    />
                  </el-select>
                </span>
                <span v-else>{{ scope.row.delivery_corp_name }}</span>
              </template>
            </el-table-column> -->
              <!-- <el-table-column label="快递单号" width="200px">
              <template slot-scope="scope">
                <span v-if="orderInfo.order_status == 'WAIT_BUYER_CONFIRM'">
                  <el-input
                    v-model="scope.row.delivery_code"
                    :maxlength="20"
                    placeholder="物流公司单号"
                  />
                </span>
                <span v-else>{{ scope.row.delivery_code }}</span>
              </template>
            </el-table-column> -->
              <!-- <el-table-column v-if="orderInfo.order_status == 'WAIT_BUYER_CONFIRM'" label="操作">
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  @click.native.prevent="
                    update(scope.row.delivery_corp, scope.row.delivery_code, scope.row)
                  "
                >
                  {{ $t('3cdfcea1.49e56c') }}
                </el-button>
              </template>
            </el-table-column> -->
            </template>
          </el-table>
        </div>
      </el-card>
      <el-card
        v-if="presalePaySection && presalePaySection.nodes && presalePaySection.nodes.length"
        class="el-card--normal"
      >
        <div slot="header">{{ $t('presale.orderPaySectionTitle') }}</div>
        <el-table :data="presalePaySection.nodes" border>
          <el-table-column :label="$t('presale.orderPayPhaseCol')" prop="phaseText" min-width="100" />
          <el-table-column :label="$t('presale.orderPayAmountCol')" prop="amountText" min-width="120" />
          <el-table-column :label="$t('presale.orderPayStatusCol')" prop="payStatusText" min-width="120" />
        </el-table>
        <el-row v-if="presalePaySection.shipDateText" class="card-panel">
          <el-col :span="24" class="card-panel-item">
            <span class="card-panel__label">{{ $t('presale.orderShipDateLabel') }}</span>
            <span class="card-panel__value">{{ presalePaySection.shipDateText }}</span>
          </el-col>
        </el-row>
      </el-card>

      <el-card
        v-if="orderInfo && orderInfo._order_class != 'excard' && !IS_SUPPLIER()"
        class="el-card--normal"
      >
        <div slot="header">{{ $t('3cdfcea1.a58517') }}</div>
        <el-row class="card-panel">
          <el-col
            v-for="(item, index) in payList"
            v-if="item.is_show"
            :key="`pay-grid__${index}`"
            class="card-panel-item"
            :span="6"
          >
            <span class="card-panel__label">{{ item.label }}</span>
            <span class="card-panel__value">{{ getFiledValue(item.field) }}</span>
          </el-col>
        </el-row>
        <div class="pay-voucher-full-row">
          <el-row class="card-panel pay-voucher-full-row__row">
            <el-col :span="24" class="card-panel-item pay-voucher-full-row__inner">
              <span class="card-panel__label">{{ $t('3cdfcea1.80930a') }}</span>
              <span class="card-panel__value pay-voucher-full-row__value">
                <el-image
                  v-if="getFiledValue('pos_payment_voucher_url')"
                  :src="getFiledValue('pos_payment_voucher_url')"
                  class="img-item pay-voucher-thumb"
                  fit="cover"
                  :preview-src-list="[getFiledValue('pos_payment_voucher_url')]"
                />
                <span v-else>-</span>
              </span>
            </el-col>
          </el-row>
        </div>
      </el-card>

      <el-card v-if="!VERSION_IN_PURCHASE()" class="el-card--normal">
        <el-card v-if="invoice" class="el-card--normal">
          <div slot="header">{{ $t('3cdfcea1.714483') }}</div>
          <div v-if="invoice.title == 'individual'">
            <el-row class="card-panel">
              <el-col
                v-for="(item, index) in invoiceList"
                v-if="item.is_show"
                :key="`item__${index}`"
                class="card-panel-item"
                :span="6"
              >
                <span class="card-panel__label">{{ item.label }}</span>
                <span class="card-panel__value">{{ getFiledValue(item.field) }}</span>
              </el-col>
            </el-row>
          </div>
          <div v-if="invoice.title == 'unit'">
            <el-row class="card-panel">
              <el-col
                v-for="(item, index) in invoiceListUnit"
                v-if="item.is_show"
                :key="`item__${index}`"
                class="card-panel-item"
                :span="6"
              >
                <span class="card-panel__label">{{ item.label }}</span>
                <span class="card-panel__value">{{ getFiledValue(item.field) }}</span>
              </el-col>
            </el-row>
          </div>
        </el-card>
        <div slot="header">{{ $t('3cdfcea1.954493') }}</div>
        <div class="card-panel">
          <el-table
            v-if="orderInfo"
            border
            show-summary
            :sum-text="$t('3cdfcea1.ffbc0f')"
            :data="orderInfo.discount_info"
            style="max-width: 1000px"
          >
            <el-table-column prop="info" :label="$t('3cdfcea1.72606e')" />
            <el-table-column prop="discount_fee" :label="$t('3cdfcea1.e2c7b4')" />
            <el-table-column prop="rule" :label="$t('3cdfcea1.028f5b')" />
          </el-table>
        </div>
      </el-card>

      <!-- 处方药 -->
      <template v-if="orderInfo.prescription_status">
        <el-card
          v-if="orderInfo.diagnosis_data && Object.keys(orderInfo.diagnosis_data).length"
          class="el-card--normal"
        >
          <div slot="header">{{ $t('3cdfcea1.4cf941') }}</div>
          <div class="card-panel">
            <el-row>
              <el-col
                v-for="(item, index) in interrogationInfoList"
                v-if="item.is_show"
                :key="`item__${index}`"
                class="card-panel-item"
                :span="6"
              >
                <span class="card-panel__label">{{ item.label }}</span>
                <span class="card-panel__value">{{ getFiledValue(item.field) }}</span>
              </el-col>
            </el-row>
          </div>
        </el-card>

        <el-card
          class="el-card--normal"
          v-if="orderInfo.prescription_data && Object.keys(orderInfo.prescription_data).length"
        >
          <div slot="header">{{ $t('3cdfcea1.bf3412') }}</div>
          <div class="card-panel">
            <el-row>
              <el-col
                v-for="(item, index) in prescriptionInfoList"
                v-if="item.is_show"
                :key="`item__${index}`"
                class="card-panel-item"
                :span="6"
              >
                <span class="card-panel__label">{{ item.label }}</span>
                <div v-if="item.type == 'cycle'">
                  <div
                    class="card-panel__value"
                    v-for="(item1, index1) in orderInfo.prescription_data[item.field]"
                    :key="index1"
                  >
                    <div>{{ item1.drugCommonName }}</div>
                    <div>{{ $t('3cdfcea1.6c9ae3') }}{{ item1.instructions }}</div>
                  </div>
                </div>
                <span v-if="!item.special" class="card-panel__value">{{
                  getFiledValue(item.field)
                }}</span>
                <span v-if="item.special" class="card-panel__value">
                  <span v-if="item.field == 'dst_file_path'">
                    <el-image
                      :src="getFiledValue(item.field)"
                      class="img-item"
                      :preview-src-list="[getFiledValue(item.field)]"
                    />
                  </span>
                </span>
              </el-col>
            </el-row>
          </div>
        </el-card>
      </template>

      <el-card class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.24bc07') }}</div>
        <div v-if="orderInfo" class="card-panel">
          <div class="card-panel-item">
            <span class="card-panel__label">{{
              `${orderInfo.receipt_type == 'ziti' ? $t('3cdfcea1.818380') : $t('3cdfcea1.aec344')}:`
            }}</span>
            <span class="card-panel__value">{{ addressInfo }}</span>
          </div>

          <div
            v-if="orderInfo.receipt_type == 'ziti' && orderInfo.ziti_info"
            class="card-panel-item"
          >
            <span class="card-panel__label">{{ $t('3cdfcea1.6f1246') }}</span>
            <span class="card-panel__value">{{ orderInfo.receiver_name }}</span>
          </div>
          <div
            v-if="orderInfo.receipt_type == 'ziti' && orderInfo.ziti_info"
            class="card-panel-item"
          >
            <span class="card-panel__label">{{ $t('3cdfcea1.a7e362') }}</span>
            <span class="card-panel__value">{{
              `${orderInfo.ziti_info.pickup_date} ${orderInfo.ziti_info.pickup_time.join('~')}`
            }}</span>
          </div>
          <div
            v-if="orderInfo.receipt_type == 'ziti' && orderInfo.ziti_info"
            class="card-panel-item"
          >
            <span class="card-panel__label">{{ $t('3cdfcea1.733e3f') }}</span>
            <span class="card-panel__value">{{ orderInfo.receiver_mobile }}</span>
          </div>

          <div v-if="orderInfo.subdistrict_parent" class="card-panel-item">
            <span class="card-panel__label">{{ $t('3cdfcea1.093af0') }}</span>
            <span class="card-panel__value">{{ orderInfo.subdistrict_parent }}</span>
          </div>

          <div v-if="orderInfo.subdistrict" class="card-panel-item">
            <span class="card-panel__label">{{ $t('3cdfcea1.2431ae') }}</span>
            <span class="card-panel__value">{{ orderInfo.subdistrict }}</span>
          </div>

          <el-table border :data="deliveryData">
            <el-table-column prop="delivery_time" :label="$t('3cdfcea1.bfd255')" />
            <el-table-column prop="delivery_code" :label="$t('3cdfcea1.0bb075')" />
            <el-table-column prop="delivery_corp_name" :label="$t('3cdfcea1.f3af96')" />
            <el-table-column prop="supplier_name" :label="$t('3cdfcea1.55c61d')" />
            <el-table-column prop="delivery_corp" :label="$t('3cdfcea1.28acd4')" />
            <el-table-column :label="$t('3cdfcea1.2b6bc0')">
              <template slot-scope="scope">
                <template v-if="(IS_ADMIN() && scope.row.supplier_id == '0') || !IS_ADMIN()">
                  <el-button
                    v-if="
                      orderInfo.receipt_type === 'logistics' && orderInfo.order_status !== 'DONE'
                    "
                    type="text"
                    @click="modifyExpress(scope.row)"
                  >
                    {{ $t('3cdfcea1.95b351') }}
                  </el-button>
                </template>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>

      <el-card class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.15c09f') }}</div>
        <div v-if="orderInfo?.self_delivery_operator_name" class="card-panel">
          <div class="card-panel-item">
            <span
              >{{ $t('3cdfcea1.0bf1a7') }}{{ orderInfo.self_delivery_operator_name || '-' }}</span
            >
            <span class="ml-16"
              >{{ $t('3cdfcea1.ad1a76') }}{{ orderInfo.self_delivery_operator_mobile || '-' }}</span
            >
            <span class="ml-16"
              >{{ $t('3cdfcea1.ad365e') }}{{ orderInfo.self_delivery_fee / 100
              }}{{ $t('3cdfcea1.c16655') }}</span
            >
          </div>
        </div>
        <div class="delivery-log">
          <el-timeline v-if="deliveryLog" :reverse="false">
            <el-timeline-item
              v-for="(key, index) in deliveryLog"
              :key="index"
              :timestamp="key.time | datetime('YYYY-MM-DD HH:mm:ss')"
              placement="top"
            >
              <el-card>
                <p>{{ $t('3cdfcea1.a7b805') }}{{ key.msg }}</p>
                <p v-if="key.delivery_remark">
                  {{ $t('3cdfcea1.82ad15') }}{{ key.delivery_remark }}
                </p>
                <div v-if="key.pics?.length">
                  {{ $t('3cdfcea1.6a1136') }}
                  <div class="img-box">
                    <el-image
                      v-for="(item, idx) in key.pics"
                      :key="idx"
                      :src="item"
                      class="img-item"
                      :preview-src-list="key.pics"
                    />
                  </div>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>
      </el-card>

      <!-- <el-card v-if="!VERSION_IN_PURCHASE && !VERSION_PLATFORM()" class="el-card--normal">
        <div slot="header">{{ $t('3cdfcea1.ee6cce') }}</div>
        <el-row class="card-panel">
          <el-col
            v-for="(item, index) in profitList"
            :key="`item__${index}`"
            class="card-panel-item"
            :span="6"
          >
            <span class="card-panel__label">{{ item.label }}</span>
            <span class="card-panel__value">{{ getFiledValue(item.field) }}</span>
          </el-col>
        </el-row>
      </el-card> -->

      <!-- 修改物流 -->
      <SpDialog
        ref="expressRef"
        v-model="expressDialog"
        :title="$t('3cdfcea1.92ca2e')"
        :form="expressForm"
        :form-list="expressFormList"
        @onSubmit="expressSubmit"
      />

      <!-- 发货 -->
      <SpDialog
        ref="deliverGoodsDialogRef"
        v-model="deliverGoodsDialog"
        class="dialog-delivery"
        width="1200px"
        :confirm-status="confirmStatus"
        :title="$t('3cdfcea1.cfcc1e') + deliverGoodsForm.order_id + '】'"
        :form="deliverGoodsForm"
        :form-list="deliverGoodsFormList"
        @onSubmit="deliverGoodsSubmit"
      />

      <!-- 备注 -->
      <SpDialog
        ref="remarkDialogRef"
        v-model="remarkDialog"
        :title="`${$t('c95ea121.b1bfe2')}【${$t('c95ea121.4c117f')}:${remarkForm.orderId}】`"
        :form="remarkForm"
        :form-list="remarkFormList"
        @onSubmit="onRemarkSubmit"
      />

      <!-- 取消订单 -->
      <SpDialog
        ref="cancelOrderDialogRef"
        v-model="cancelOrderDialog"
        class="dialog-cancelorder"
        :title="`${$t('c95ea121.b21b5e')}【${$t('c95ea121.4c117f')}:${cancelOrderForm.order_id}】`"
        :loading="cancelOrderForm.loading"
        :form="cancelOrderForm"
        :form-list="cancelOrderFormList"
        @onSubmit="onCancelOrderSubmit"
      />

      <!-- 核销 -->
      <SpDialog
        ref="writeOffDialogRef"
        v-model="writeOffDialog"
        :title="`${$t('c95ea121.e7d31e')}【${$t('c95ea121.4c117f')}:${writeOffForm.order_id}】`"
        :form="writeOffForm"
        :form-list="writeOffFormList"
        @onSubmit="writeOffSubmit"
      />
    </div>
  </SpPage>
</template>

<script>
import { mapGetters } from 'vuex'
import {
  ORDER_TYPE,
  ORDER_CATEGORY,
  DISTRIBUTION_TYPE,
  PROFIT_TYPE,
  PAY_TYPE,
  PAY_STATUS,
  GOOD_CATEGORY_MAP,
  OPEN_STATUS_ARR
} from '@/consts'
import {
  VERSION_STANDARD,
  VERSION_IN_PURCHASE,
  IS_SUPPLIER,
  isOfflineOrder,
  appendOfflineOrderMark,
  VERSION_PLATFORM,
  IS_ADMIN,
  IS_DISTRIBUTOR,
  getBasePath
} from '@/utils'
import CompReceiveInfo from '../../normalorders/components/comp-receiveInfo'
import { hasAppButton, presaleCancelTipKey } from '@/utils/presale'
import {
  formatPresalePaySection,
  presaleProgressLabel,
  presaleTypeLabel
} from '@/view/mall/trade/order/presale-display'
import moment from 'moment'

export default {
  components: { CompReceiveInfo },
  data() {
    return {
      presalePaySection: null,
      infoList: [
        { label: this.$t('3cdfcea1.43c297'), field: 'create_time', is_show: true },
        { label: this.$t('3cdfcea1.90d17e'), field: 'order_id', is_show: true },
        { label: this.$t('3cdfcea1.0e83be'), field: 'order_class', is_show: true },
        { label: this.$t('3cdfcea1.7816f5'), field: 'order_status_msg', is_show: true },
        {
          label: this.$t('3cdfcea1.dfc420'),
          field: 'invoice_status',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        { label: this.$t('3cdfcea1.e9d70f'), field: 'receiptTypeTxt', is_show: true },
        { label: this.$t('3cdfcea1.f1a471'), field: 'username', is_show: true },
        { label: this.$t('3cdfcea1.468c2b'), field: 'mobile', is_show: true },
        { label: this.$t('3cdfcea1.3b387e'), field: 'memberGrade', is_show: true },
        {
          label: this.$t('3cdfcea1.287fa3'),
          field: 'memberDiscount',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        { label: this.$t('3cdfcea1.e48a1d'), field: 'fee_type', is_show: true },
        {
          label: this.$t('3cdfcea1.da46b5'),
          field: 'bonus_points',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        {
          label: this.$t('3cdfcea1.2f0613'),
          field: 'get_points',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        {
          label: this.$t('3cdfcea1.30c38a'),
          field: 'extra_points',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        {
          label: this.$t('3cdfcea1.87c5d5'),
          field: 'point_use',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        { label: this.$t('3cdfcea1.1583ee'), field: 'purchaseRole', is_show: true },
        { label: this.$t('3cdfcea1.1e1a6f'), field: 'sale_salesman_distributor_id', is_show: true },
        { label: this.$t('3cdfcea1.860510'), field: 'salesman_mobile', is_show: true },
        { label: this.$t('3cdfcea1.75d152'), field: 'employee_name', is_show: true },
        { label: this.$t('3cdfcea1.9030e8'), field: 'enterprise_name', is_show: true },
        { label: this.$t('931fca81.a5df48'), field: 'purchase_mode_desc', is_show: true },
        {
          label: this.$t('931fca81.a7956d'),
          field: 'employee_purchase_activity_name',
          is_show: true
        },
        {
          label: this.$t('931fca81.96dfec'),
          field: 'employee_purchase_activity_id',
          is_show: true
        },
        { label: this.$t('3cdfcea1.16f2bc'), field: 'distributor_name', is_show: true },
        { label: this.$t('presale.orderTypeLabel'), field: 'presaleTypeTxt', is_show: false },
        { label: this.$t('presale.orderNodeLabel'), field: 'presaleNodeTxt', is_show: false }
      ],
      payList: [
        { label: this.$t('3cdfcea1.e850e7'), field: 'tradeId', is_show: true },
        { label: this.$t('3cdfcea1.35b3c2'), field: 'transactionId', is_show: true },
        { label: this.$t('3cdfcea1.6eb0c2'), field: 'goodsPrice', is_show: true },
        { label: this.$t('3cdfcea1.b4a1ba'), field: 'freightFee', is_show: true },
        {
          label: this.$t('3cdfcea1.a34d7d'),
          field: 'memberDiscountPrice',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        {
          label: this.$t('3cdfcea1.a1fed5'),
          field: 'couponDiscount',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        {
          label: this.$t('3cdfcea1.0b4786'),
          field: 'totalDiscount',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        {
          label: this.$t('3cdfcea1.30020a'),
          field: 'pointFee',
          is_show: !this.VERSION_IN_PURCHASE()
        },
        { label: this.$t('3cdfcea1.32613e'), field: 'totalPrice', is_show: true },
        { label: this.$t('3cdfcea1.e98e07'), field: 'realPrice', is_show: true },
        { label: this.$t('3cdfcea1.292de2'), field: 'payTypeTxt', is_show: true },
        { label: this.$t('3cdfcea1.011e95'), field: 'tradeStateTxt', is_show: true },
        { label: this.$t('3cdfcea1.2def40'), field: 'timeStart', is_show: true },
        { label: this.$t('3cdfcea1.ed916e'), field: 'timeExpire', is_show: true }
      ],
      profitList: [
        { label: this.$t('3cdfcea1.c1947d'), field: 'profit_type' },
        { label: this.$t('3cdfcea1.783a35'), field: 'profit_totalPrice' }
      ],
      communityInfoList: [
        { label: this.$t('3cdfcea1.1cadc0'), field: 'community_activity_name', is_show: true },
        { label: this.$t('3cdfcea1.a89d19'), field: 'community_chief_name', is_show: true },
        { label: this.$t('3cdfcea1.e5dd91'), field: 'community_activity_trade_no', is_show: true }
      ],
      interrogationInfoList: [
        { label: this.$t('3cdfcea1.6290d8'), field: 'user_family_name', is_show: true },
        { label: this.$t('3cdfcea1.5d7781'), field: 'user_family_id_card', is_show: true },
        { label: this.$t('3cdfcea1.ce2bf3'), field: 'user_family_phone', is_show: true },
        { label: this.$t('3cdfcea1.df3258'), field: 'user_family_age', is_show: true },
        { label: this.$t('3cdfcea1.53047c'), field: 'user_family_gender', is_show: true },
        { label: this.$t('3cdfcea1.d651d6'), field: 'relationship', is_show: true },
        { label: this.$t('3cdfcea1.312e3d'), field: 'is_pregnant_woman', is_show: true },
        { label: this.$t('3cdfcea1.043fb3'), field: 'is_lactation', is_show: true },
        {
          label: this.$t('3cdfcea1.572906'),
          field: 'before_ai_result_used_medicine',
          is_show: true
        },
        {
          label: this.$t('3cdfcea1.a5ebb2'),
          field: 'is_before_ai_result_allergy_history',
          is_show: true
        },
        {
          label: this.$t('3cdfcea1.a0439b'),
          field: 'before_ai_result_allergy_history',
          is_show: true
        },
        {
          label: this.$t('3cdfcea1.72c335'),
          field: 'before_ai_result_body_abnormal',
          is_show: true
        }
      ],
      prescriptionInfoList: [
        { label: this.$t('3cdfcea1.77de9b'), field: 'prescription_id', is_show: true },
        { label: this.$t('3cdfcea1.11767f'), field: 'hospital_name', is_show: true },
        { label: this.$t('3cdfcea1.a02158'), field: 'kuaizhen_store_id', is_show: true },
        { label: this.$t('3cdfcea1.ea3467'), field: 'kuaizhen_store_name', is_show: true },
        { label: this.$t('3cdfcea1.4465a6'), field: 'serial_no', is_show: true },
        { label: this.$t('3cdfcea1.aac8bc'), field: 'doctor_sign_time', is_show: true },
        { label: this.$t('3cdfcea1.a20bcf'), field: 'doctor_office', is_show: true },
        { label: this.$t('3cdfcea1.11df6b'), field: 'doctor_id', is_show: true },
        { label: this.$t('3cdfcea1.d9e80e'), field: 'doctor_name', is_show: true },
        { label: this.$t('3cdfcea1.dda854'), field: 'tags', is_show: true },
        { label: this.$t('3cdfcea1.cd43f7'), field: 'prescription_in_status', is_show: true },
        // { label: '通用名:', field: 'community_activity_name', is_show: false },
        { label: this.$t('3cdfcea1.e2a03f'), field: 'prescription_created', is_show: true },
        { label: this.$t('3cdfcea1.ebcac9'), field: 'prescription_updated', is_show: true },
        { label: this.$t('3cdfcea1.55bea7'), field: 'prescription_memo', is_show: true },
        { label: this.$t('3cdfcea1.54b8e3'), field: 'prescription_remarks', is_show: true },
        // { label: '药品用量说明:', field: 'drug_rsp_list', is_show: true },
        { label: this.$t('3cdfcea1.28833e'), field: 'audit_status', is_show: true },
        { label: this.$t('3cdfcea1.274c72'), field: 'audit_time', is_show: true },
        { label: this.$t('3cdfcea1.9b44a9'), field: 'audit_reason', is_show: true },
        { label: this.$t('3cdfcea1.fbd545'), field: 'audit_apothecary_name', is_show: true },
        { label: this.$t('3cdfcea1.3e5297'), field: 'diagnosis_id', is_show: true },
        {
          label: this.$t('3cdfcea1.d8a21b'),
          field: 'drug_rsp_list',
          type: 'cycle',
          special: true,
          is_show: true
        },
        { label: this.$t('3cdfcea1.5d35e6'), field: 'dst_file_path', is_show: true, special: true }
      ],

      memberRemark: '',
      merchantRemark: '',
      loading: false,
      addressInfo: '',
      orderInfo: null,
      is_community: false,
      communityExtra: [],
      deliveryData: [],
      expressDialog: false,
      expressFormList: [
        {
          label: this.$t('3cdfcea1.f3af96'),
          key: 'delivery_corp',
          placeholder: this.$t('3cdfcea1.8367e8'),
          type: 'select',
          options: [],
          required: true,
          message: this.$t('3cdfcea1.281bad')
        },
        {
          label: this.$t('3cdfcea1.0bb075'),
          key: 'delivery_code',
          type: 'input',
          placeholder: this.$t('3cdfcea1.0e9f1e'),
          required: true,
          message: this.$t('3cdfcea1.281bad')
        }
      ],

      goodCategoryMap: GOOD_CATEGORY_MAP,
      expressForm: {
        orders_delivery_id: '',
        delivery_corp: '',
        delivery_code: ''
      },
      deliverGoodsDialog: false,
      confirmStatus: false,
      logisticsList: [],
      jstErpSetting: {},
      deliverGoodsFormList: [
        {
          label: this.$t('c95ea121.084920'),
          key: 'delivery_way',
          type: 'radio',
          disabled: true,
          options: [
            { label: '1', name: this.$t('c95ea121.705d54') },
            { label: '2', name: this.$t('c95ea121.0e903e') }
          ],
          onChange: (e) => {
            if (e == '1') {
              this.deliverGoodsFormList[1].options = [
                { label: 'batch', name: this.$t('c95ea121.afb426') },
                { label: 'sep', name: this.$t('c95ea121.95d243') }
              ]
              this.deliverGoodsFormList[3].options = this.logisticsList.filter(
                (item) => item.value != 'SELF_DELIVERY'
              )
              this.deliverGoodsForm.delivery_corp = ''
            } else {
              this.deliverGoodsFormList[1].options = [
                { label: 'batch', name: this.$t('c95ea121.afb426') }
              ]
              this.deliverGoodsForm.delivery_type = 'batch'
              this.deliverGoodsFormList[3].options = this.logisticsList.filter(
                (item) => item.value == 'SELF_DELIVERY'
              )
              this.deliverGoodsForm.delivery_corp = 'SELF_DELIVERY'
            }
          }
        },
        {
          label: this.$t('c95ea121.b01994'),
          key: 'delivery_type',
          type: 'radio',
          disabled: false,
          options: [
            { label: 'batch', name: this.$t('c95ea121.afb426') },
            { label: 'sep', name: this.$t('c95ea121.95d243') }
          ],
          onChange: (e) => {
            if (e == 'sep') {
              this.deliverGoodsFormList[2].options[7].isShow = true
            } else {
              this.deliverGoodsFormList[2].options[7].isShow = false
            }
          }
        },
        {
          label: '',
          key: 'items',
          type: 'table',
          options: [
            { title: this.$t('c95ea121.de5472'), key: 'item_name' },
            {
              title: this.$t('c95ea121.2af133'),
              key: 'item_holder',
              render: (row) => this.goodCategoryMap[row.item_holder]
            },
            {
              title: this.$t('c95ea121.55c61d'),
              key: 'supplier_name',
              width: 100,
              isShow: () => this.VERSION_STANDARD() || this.IS_ADMIN()
            },
            { title: this.$t('c95ea121.0bf60b'), key: 'num', width: 60 },
            { title: this.$t('c95ea121.745165'), key: 'delivery_item_num', width: 100 },
            {
              title: this.$t('c95ea121.e95382'),
              key: 'total_fee',
              width: 120,
              render: (row) => (row.total_fee / 100).toFixed(2)
            },
            {
              title: this.$t('c95ea121.066804'),
              key: 'cost_price',
              width: 100,
              render: (row) => row.cost_price / 100
            },
            {
              title: this.$t('c95ea121.4f5a46'),
              key: 'item_num',
              width: 160,
              render: (row) => {
                if (row.num - row.delivery_item_num == 0) {
                  return this.$t('3cdfcea1.fad522')
                }
                return (
                  <el-input-number
                    size='mini'
                    v-model={row.delivery_num}
                    min={1}
                    disabled={!IS_SUPPLIER() && row.supplier_id > 0}
                    max={row.num - row.delivery_item_num}
                  />
                )
              },
              isShow: false
            }
          ]
        },
        {
          label: this.$t('c95ea121.f3af96'),
          key: 'delivery_corp',
          placeholder: this.$t('c95ea121.8367e8'),
          type: 'select',
          options: [],
          required: true,
          message: this.$t('c95ea121.281bad')
        },
        {
          label: this.$t('c95ea121.0bb075'),
          key: 'delivery_code',
          type: 'input',
          placeholder: this.$t('c95ea121.0e9f1e'),
          required: true,
          isShow: ({ key }, value) => value['delivery_way'] == '1',
          message: this.$t('c95ea121.281bad')
        },
        {
          label: this.$t('c95ea121.b7765e'),
          key: 'self_delivery_operator_id',
          placeholder: this.$t('c95ea121.531b32'),
          type: 'select',
          options: [],
          required: true,
          isShow: ({ key }, value) => value['delivery_way'] == '2',
          message: this.$t('c95ea121.281bad'),
          onChange: (e) => {
            const targetItem =
              this.deliverGoodsFormList[5].options.find((item) => item.operator_id == e) || {}
            this.deliverGoodsForm.self_delivery_operator_mobile = targetItem.mobile
            this.deliverGoodsForm.self_delivery_operator_staffno = targetItem.staff_no
          }
        },
        {
          label: this.$t('c95ea121.ec9c94'),
          key: 'self_delivery_operator_mobile',
          type: 'input',
          display: 'inline',
          placeholder: ' ',
          isShow: ({ key }, value) => value['delivery_way'] == '2',
          disabled: true
        },
        {
          label: this.$t('c95ea121.fb92e9'),
          key: 'self_delivery_operator_staffno',
          display: 'inline',
          type: 'input',
          placeholder: ' ',
          isShow: ({ key }, value) => value['delivery_way'] == '2',
          disabled: true
        },
        {
          label: this.$t('c95ea121.553e84'),
          key: 'self_delivery_status',
          placeholder: this.$t('c95ea121.99ad85'),
          type: 'select',
          options: [{ title: this.$t('c95ea121.739c91'), value: 'DELIVERING' }],
          required: true,
          isShow: ({ key }, value) => value['delivery_way'] == '2',
          message: this.$t('c95ea121.281bad')
        },
        {
          label: this.$t('c95ea121.6d9262'),
          key: 'delivery_remark',
          type: 'input',
          isShow: ({ key }, value) => value['delivery_way'] == '2'
        },
        {
          label: this.$t('c95ea121.b34dc8'),
          key: 'delivery_pics',
          isShow: ({ key }, value) => value['delivery_way'] == '2',
          component: ({ key }, value) => <SpImagePicker v-model={value[key]} drag max={9} />,
          tip: this.$t('c95ea121.6a7999')
        }
      ],
      deliverGoodsForm: {
        order_id: '',
        receipt_type: '',
        delivery_way: null,
        delivery_type: 'batch',
        delivery_corp: '',
        delivery_code: '',
        type: '',
        items: [],
        self_delivery_operator_id: '',
        self_delivery_operator_mobile: '',
        self_delivery_operator_staffno: '',
        self_delivery_status: '',
        delivery_remark: '',
        delivery_pics: []
      },
      remarkDialog: false,
      remarkFormList: [
        {
          label: this.$t('c95ea121.703f63'),
          key: 'remark',
          type: 'textarea',
          maxlength: 150,
          placeholder: this.$t('c95ea121.bd36b6'),
          required: true,
          message: this.$t('c95ea121.281bad')
        }
      ],
      remarkForm: {
        orderId: '',
        is_distribution: 1,
        remark: ''
      },
      cancelOrderDialog: false,
      presaleCancelTip: '',
      cancelOrderFormList: [
        {
          component: () => (
            <div class='min-h-9 rounded border border-[#7db3f2] bg-[#e6f0ff] px-2.5 py-2 text-left text-[13px] leading-[22px] text-[#4f77a8]'>
              <div>{this.$t('c95ea121.ef5069')}</div>
              {this.presaleCancelTip ? (
                <div class='mt-2 text-left text-sm leading-[22px] text-[#e6a23c]'>
                  {this.presaleCancelTip}
                </div>
              ) : null}
            </div>
          )
        },
        {
          component: () => (
            <div class='mt-3 text-left'>
              <CompReceiveInfo
                orderId={this.cancelOrderForm.order_id}
                on-onLoad={this.onLoadCancelOrderRef}
              />
            </div>
          )
        },
        {
          label: this.$t('c95ea121.27910a'),
          key: 'cancel_reason',
          placeholder: this.$t('c95ea121.bc4a11'),
          type: 'select',
          options: [
            { title: this.$t('c95ea121.8f038a'), value: 1 },
            { title: this.$t('c95ea121.5e58ba'), value: 2 },
            { title: this.$t('c95ea121.151111'), value: 3 },
            { title: this.$t('c95ea121.baa450'), value: 4 },
            { title: this.$t('c95ea121.3013ee'), value: 5 },
            { title: this.$t('c95ea121.e7197e'), value: 6 },
            { title: this.$t('c95ea121.74c00b'), value: 7 },
            { title: this.$t('c95ea121.16264a'), value: 8 },
            { title: this.$t('c95ea121.13bea0'), value: 9 },
            { title: this.$t('c95ea121.0e6c86'), value: 10 },
            { title: this.$t('c95ea121.e21052'), value: 11 },
            { title: this.$t('c95ea121.94490e'), value: 12 }
          ],
          required: true,
          message: this.$t('c95ea121.281bad'),
          onChange: (e) => {
            this.cancelOrderFormList[3].isShow = e == 12
          }
        },
        {
          label: this.$t('c95ea121.748ea8'),
          key: 'other_reason',
          type: 'input',
          placeholder: this.$t('c95ea121.c6af7d'),
          isShow: false,
          validator: (rule, value, callback) => {
            if (this.cancelOrderForm.cancel_reason == 12 && !value) {
              callback(new Error(this.$t('c95ea121.281bad')))
            } else {
              callback()
            }
          }
        }
      ],
      cancelOrderForm: {
        order_id: '',
        buy_member: '',
        buy_mobile: '',
        receive_name: '',
        receive_mobile: '',
        receive_address: '',
        loading: false,
        cancel_reason: '',
        other_reason: ''
      },
      writeOffDialog: false,
      writeOffFormList: [
        {
          label: '',
          key: 'items',
          type: 'table',
          options: [
            { title: this.$t('c95ea121.de5472'), key: 'item_name' },
            { title: this.$t('c95ea121.0bf60b'), key: 'num', width: 60 },
            { title: this.$t('c95ea121.745165'), key: 'delivery_item_num', width: 100 },
            { title: this.$t('c95ea121.e95382'), key: 'price', width: 120 }
          ]
        }
      ],
      writeOffForm: {
        order_id: '',
        pickupcode: '',
        items: []
      },
      btnActions: [],
      invoice: null,
      // 发票信息个人
      invoiceList: [
        { label: this.$t('3cdfcea1.436358'), field: 'invoiceType', is_show: true },
        { label: this.$t('3cdfcea1.dfc420'), field: 'invoice_status', is_show: true },
        { label: this.$t('3cdfcea1.5f4907'), field: 'invoiceContent', is_show: true }
      ],
      // 发票信息公司
      invoiceListUnit: [
        { label: this.$t('3cdfcea1.436358'), field: 'invoiceType', is_show: true },
        { label: this.$t('3cdfcea1.dfc420'), field: 'invoice_status', is_show: true },
        { label: this.$t('3cdfcea1.6c4365'), field: 'invoicedCompanyName', is_show: true },
        { label: this.$t('3cdfcea1.da0b0a'), field: 'invoiceRegistrationNumber', is_show: true },
        { label: this.$t('3cdfcea1.db7b04'), field: 'invoicedCompanyPhone', is_show: true },
        { label: this.$t('3cdfcea1.dcc037'), field: 'invoicedBankName', is_show: true },
        { label: this.$t('3cdfcea1.9488d5'), field: 'invoicedBankAccount', is_show: true },
        { label: this.$t('3cdfcea1.eb4c89'), field: 'invoiceCompanyAddress', is_show: true }
      ],
      isBindOMS: false,
      deliveryLog: [],
      relationshipMap: {
        1: this.$t('3cdfcea1.6c6d18'),
        2: this.$t('3cdfcea1.b23382'),
        3: this.$t('3cdfcea1.61d549'),
        4: this.$t('3cdfcea1.84e10d'),
        5: this.$t('3cdfcea1.0d98c7')
      },
      auditStatusMap: {
        1: this.$t('3cdfcea1.97a81d'),
        2: this.$t('3cdfcea1.871a30'),
        3: this.$t('3cdfcea1.abad33'),
        4: this.$t('3cdfcea1.4878c1')
      }
    }
  },
  computed: {
    ...mapGetters(['login_type'])
  },
  watch: {
    // 快递/自配送切换时同步发货弹窗的选项与必填项，规则与订单列表一致：
    // 隐藏的配送员、配送状态不能继续作为必填项，否则快递发货会被静默拦截
    'deliverGoodsForm.delivery_way'(way) {
      this.syncDeliverGoodsFieldsByWay(way)
    }
  },
  async created() {
    const { result } = await this.$api.trade.isBindOMS()
    this.isBindOMS = result
  },
  mounted() {
    const { orderId, resource, user_id } = this.$route.query
    if (orderId) {
      this.order_id = orderId
    }
    if (resource) {
      this.resource = resource
    }
    if (user_id) {
      this.user_id = user_id
    }
    this.$api.third.getDmcrmSetting().then((response) => {
      if (response?.is_open) {
        this.infoList = this.infoList.map((el) => {
          if (el.field == 'get_points') {
            el.is_show = false
          }
          return el
        })
      }
    })
    this.getDetail()
    this.getLogisticsList()
    this.getJstErpSetting()
    this.getPickupcodeSetting()
  },
  methods: {
    formatOrderMoney(amount, feeSymbol) {
      const symbol = feeSymbol || this.orderInfo?.fee_symbol || '¥'
      if (amount === null || amount === undefined || amount === '') {
        return `${symbol}0.00`
      }
      return `${symbol}${(Number(amount) / 100).toFixed(2)}`
    },
    invoiceFilter(item) {
      return OPEN_STATUS_ARR.find((el) => el.value === item)?.title || ''
    },
    getFiledValue(key) {
      const { orderInfo } = this
      if (!orderInfo) return ''
      const v = orderInfo[key]
      const i18nFields = ['payTypeTxt', 'tradeStateTxt', 'invoice_status', 'profit_type']
      if (i18nFields.includes(key) && v) return this.$t(v)
      return v
    },
    /** 展示「名称 (ID)」，对齐 Figma 销售门店/导购 */
    formatNameWithId(name, id) {
      const hasName = name !== null && name !== undefined && name !== ''
      const hasId = id !== null && id !== undefined && id !== '' && id !== 0 && id !== '0'
      if (hasName && hasId) return `${name} (${id})`
      if (hasName) return String(name)
      if (hasId) return String(id)
      return ''
    },
    /**
     * 销售门店：
     * - 导购订单：导购所属门店
     * - POS 线下单：订单门店信息
     * - 其他：沿用导购门店信息（有则展示）
     */
    resolveSalesShopLabel(orderInfo, distributor = {}) {
      const guideShop = orderInfo?.sale_salesman_distributor_info
      const hasGuideShop = !!(guideShop && (guideShop.name || guideShop.distributor_id || guideShop.shop_id))
      const isGuideOrder = !!(
        orderInfo?.order_source === 'salesperson' ||
        orderInfo?.salesman_id ||
        orderInfo?.salespersonInfo
      )

      if (isGuideOrder && hasGuideShop) {
        return this.formatNameWithId(
          guideShop.name,
          guideShop.distributor_id ?? guideShop.shop_id ?? orderInfo.sale_salesman_distributor_id
        )
      }

      if (isOfflineOrder(orderInfo)) {
        return this.formatNameWithId(
          distributor.name || distributor.store_name || orderInfo.distributor_name,
          orderInfo.distributor_id || distributor.distributor_id || distributor.shop_id
        )
      }

      if (hasGuideShop) {
        return this.formatNameWithId(
          guideShop.name,
          guideShop.distributor_id ?? guideShop.shop_id ?? orderInfo.sale_salesman_distributor_id
        )
      }

      return guideShop?.name || ''
    },
    /**
     * 销售导购：POS/导购订单展示导购姓名(ID)
     */
    resolveSalesGuideLabel(orderInfo = {}) {
      const sp = orderInfo.salespersonInfo || {}
      const name = sp.salesman_name || sp.name || orderInfo.salesman_name
      const id =
        sp.salesperson_id || sp.salesman_id || orderInfo.salesman_id || sp.work_userid
      return this.formatNameWithId(name, id)
    },
    async getDetail() {
      this.loading = true
      const detailRes = await this.$api.trade.getOrderDetail(this.order_id)
      const { orderInfo, distributor, profit, tradeInfo, presaleDetail: presaleDetailTop } =
        detailRes || {}
      const presaleDetailRaw = presaleDetailTop
      const { username, vipgrade, gradeInfo } = await this.$api.member.getMember({
        user_id: orderInfo.user_id
      })
      const deliveryData = await this.$api.trade.getDeliveryLists({ order_id: this.order_id })

      const {
        create_time,
        order_class,
        discount_info,
        receiver_name,
        receiver_mobile,
        receiver_state,
        receiver_city,
        receiver_district,
        receiver_address,
        receipt_type,
        distributor_id,
        orders_purchase_info,
        order_status,
        delivery_status,
        cancel_status,
        ziti_status,
        can_apply_aftersales,
        is_logistics,
        order_holder,
        distributor_remark,
        community_info,
        invoice, // 发票信息对象
        is_invoiced,
        ziti_info,
        prescription_data = {}, //处方单信息
        diagnosis_data = {} //问诊单信息
      } = orderInfo

      let invoiceType,
        invoiceContent,
        invoicedCompanyName,
        invoiceRegistrationNumber,
        invoiceCompanyAddress,
        invoicedCompanyPhone,
        invoicedBankName,
        invoicedBankAccount
      if (orderInfo.invoice != null) {
        this.invoice = orderInfo.invoice

        invoiceType = this.invoice.title
        invoiceContent = this.invoice.content
        invoicedCompanyName = this.invoice.content
        invoiceRegistrationNumber = this.invoice.registration_number
        invoiceCompanyAddress = this.invoice.company_address
        invoicedCompanyPhone = this.invoice.company_phone
        invoicedBankName = this.invoice.bankname
        invoicedBankAccount = this.invoice.bankaccount
      }
      let community_activity_name, community_chief_name, community_activity_trade_no
      if (community_info) {
        community_activity_name = community_info.activity_name
        community_chief_name = community_info.chief_name
        community_activity_trade_no = community_info.activity_trade_no
        if (community_info.extra_data) {
          this.communityExtra = JSON.parse(community_info.extra_data)
        }
        this.is_community = true
      }
      const fd = ORDER_TYPE.find((k) => k.value == order_class)

      let crossOrderTxt = ''
      if (order_class == 'normal' && orderInfo.type == '1') {
        crossOrderTxt = this.$t('3cdfcea1.d89979')
      }

      // 默认展示订单种类；POS 线下单展示归属 +「（线下）」
      let orderClassTxt = `${fd ? this.$t(fd.title) : this.$t('3cdfcea1.7a83f9')}${crossOrderTxt}`
      if (isOfflineOrder(orderInfo)) {
        let holderLabel = ''
        if (orderInfo.order_holder === 'supplier') {
          holderLabel = this.$t('b64cb62b.185202')
        } else {
          holderLabel =
            ORDER_CATEGORY.find((item) => item.value == orderInfo.order_holder)?.title ||
            this.$t('b64cb62b.aae16d')
        }
        orderClassTxt = appendOfflineOrderMark(holderLabel, orderInfo)
      }

      const fdReceiptType = DISTRIBUTION_TYPE.find((k) => k.value == receipt_type)
      let receiptTypeTxt = this.$t('3cdfcea1.249bfe')
      if (fdReceiptType) {
        receiptTypeTxt = fdReceiptType.title
      }

      // 会员等级
      let memberGrade = ''
      if (vipgrade && vipgrade.is_vip) {
        memberGrade = vipgrade.grade_name
      } else {
        memberGrade = gradeInfo ? gradeInfo.grade_name : this.$t('3cdfcea1.d81bb2')
      }

      let memberDiscount = ''
      if (gradeInfo && gradeInfo.privileges) {
        memberDiscount = `${100 - gradeInfo.privileges.discount}%`
      }

      const feeSymbol = orderInfo.fee_symbol || '¥'

      const $t = (key) => this.$t(key)
      const presalePaySection = formatPresalePaySection(presaleDetailRaw, feeSymbol, $t)
      this.presalePaySection = presalePaySection
      const showPresaleBasic = presaleDetailRaw?.is_presale === true
      const presaleTypeTxt = presaleTypeLabel(presaleDetailRaw?.presale_type, $t)
      const presaleNodeTxt = presaleProgressLabel(presaleDetailRaw?.progress?.current, $t)
      const showPresaleNode = showPresaleBasic && presaleDetailRaw?.presale_type === 'deposit'
      this.infoList = this.infoList.map((el) => {
        if (el.field === 'presaleTypeTxt') {
          return { ...el, is_show: showPresaleBasic }
        }
        if (el.field === 'presaleNodeTxt') {
          return { ...el, is_show: showPresaleNode }
        }
        return el
      })

      this.orderInfo = {
        ...orderInfo,
        create_time: create_time ? moment(create_time * 1000).format('YYYY-MM-DD HH:mm:ss') : '',
        order_class: orderClassTxt,
        _order_class: orderInfo.order_class,
        presaleDetail: presaleDetailRaw,
        presaleTypeTxt,
        presaleNodeTxt,
        invoice_status:
          OPEN_STATUS_ARR.find((el) => el.value === orderInfo.invoice_status)?.title || '',
        receiptTypeTxt,
        username,
        community_activity_name,
        community_chief_name,
        community_activity_trade_no,
        memberGrade,
        memberDiscount,
        discount_info: discount_info
          ? discount_info
              .filter((item) => item.discount_fee > 0)
              .map((item) => {
                return {
                  ...item,
                  discount_fee: item.discount_fee / 100
                }
              })
          : [],
        profit_type: PROFIT_TYPE[profit.profit_type],
        profit_totalPrice: profit.total_fee
          ? this.formatOrderMoney(profit.total_fee, feeSymbol)
          : this.formatOrderMoney(0, feeSymbol),
        ...tradeInfo,
        mobile: orderInfo.mobile,
        goodsPrice:
          orderInfo.order_type != 'bargain'
            ? orderInfo.item_fee
              ? this.formatOrderMoney(orderInfo.item_fee, feeSymbol)
              : this.formatOrderMoney(0, feeSymbol)
            : orderInfo.item_price
            ? this.formatOrderMoney(orderInfo.item_price, feeSymbol)
            : this.formatOrderMoney(0, feeSymbol),
        freightFee:
          orderInfo.freight_fee || orderInfo.freight_point_fee
            ? this.formatOrderMoney(
                (orderInfo.freight_fee || 0) + (orderInfo.freight_point_fee || 0),
                feeSymbol
              )
            : this.formatOrderMoney(0, feeSymbol),
        memberDiscountPrice: orderInfo.member_discount
          ? `-${this.formatOrderMoney(orderInfo.member_discount, feeSymbol)}`
          : this.formatOrderMoney(0, feeSymbol),
        couponDiscount: orderInfo.coupon_discount
          ? `-${this.formatOrderMoney(orderInfo.coupon_discount, feeSymbol)}`
          : this.formatOrderMoney(0, feeSymbol),
        totalDiscount: orderInfo.discount_fee
          ? `-${this.formatOrderMoney(orderInfo.discount_fee, feeSymbol)}`
          : this.formatOrderMoney(0, feeSymbol),
        totalPrice: orderInfo.total_fee
          ? this.formatOrderMoney(orderInfo.total_fee, feeSymbol)
          : this.formatOrderMoney(0, feeSymbol),
        pointFee: orderInfo.point_fee
          ? this.formatOrderMoney(orderInfo.point_fee, feeSymbol)
          : this.formatOrderMoney(0, feeSymbol),
        realPrice: (() => {
          if (tradeInfo.payType === 'point') {
            return this.formatOrderMoney(0, feeSymbol)
          }
          if (tradeInfo.tradeState === 'NOTPAY') {
            return this.formatOrderMoney(0, feeSymbol)
          }
          return orderInfo.total_fee
            ? this.formatOrderMoney(orderInfo.total_fee, feeSymbol)
            : this.formatOrderMoney(0, feeSymbol)
        })(),
        payTypeTxt:
          (tradeInfo.payChannel
            ? PAY_TYPE[tradeInfo.payChannel]
            : PAY_TYPE[tradeInfo.payType]) ||
          orderInfo.purchase_mode_desc ||
          (orders_purchase_info && orders_purchase_info.purchase_mode_desc) ||
          '',
        tradeStateTxt: PAY_STATUS[tradeInfo.tradeState],
        timeStart: tradeInfo.timeStart
          ? moment(tradeInfo.timeStart * 1000).format('YYYY-MM-DD HH:mm:ss')
          : '',
        timeExpire: tradeInfo.timeExpire
          ? moment(tradeInfo.timeExpire * 1000).format('YYYY-MM-DD HH:mm:ss')
          : '',
        invoiceType:
          invoiceType == 'individual' ? this.$t('3cdfcea1.6a0e04') : this.$t('3cdfcea1.04c9e3'),
        invoiceContent,
        invoicedCompanyName,
        invoiceRegistrationNumber,
        invoiceCompanyAddress,
        invoicedCompanyPhone,
        invoicedBankName,
        invoicedBankAccount,
        purchaseRole: orders_purchase_info
          ? orders_purchase_info.type == 'employee'
            ? this.$t('3cdfcea1.2ed392')
            : this.$t('3cdfcea1.4eca5b')
          : '',
        employee_name: orders_purchase_info ? orders_purchase_info.employee_name : '',
        enterprise_name: orders_purchase_info ? orders_purchase_info.enterprise_name : '',
        purchase_mode_desc:
          orderInfo.purchase_mode_desc ||
          (orders_purchase_info && orders_purchase_info.purchase_mode_desc) ||
          '',
        employee_purchase_activity_name:
          orderInfo.employee_purchase_activity_name ||
          (orders_purchase_info && orders_purchase_info.employee_purchase_activity_name) ||
          orderInfo.activity_name ||
          '',
        employee_purchase_activity_id:
          orderInfo.employee_purchase_activity_id ||
          (orders_purchase_info && orders_purchase_info.employee_purchase_activity_id) ||
          orderInfo.act_id ||
          '',
        //处方药
        user_family_name: diagnosis_data.user_family_name,
        user_family_id_card: diagnosis_data.user_family_id_card,
        user_family_phone: diagnosis_data.user_family_phone,
        user_family_age: diagnosis_data.user_family_age,
        user_family_gender:
          diagnosis_data.user_family_gender == 1
            ? this.$t('3cdfcea1.36a490')
            : this.$t('3cdfcea1.87c835'),
        relationship: this.relationshipMap[diagnosis_data.relationship],
        is_pregnant_woman:
          diagnosis_data.is_pregnant_woman == 1
            ? this.$t('3cdfcea1.0a60ac')
            : this.$t('3cdfcea1.c9744f'),
        is_lactation:
          diagnosis_data.is_lactation == 1
            ? this.$t('3cdfcea1.0a60ac')
            : this.$t('3cdfcea1.c9744f'),
        before_ai_result_used_medicine:
          diagnosis_data?.before_ai_data_list?.before_ai_result_used_medicine == 1
            ? this.$t('3cdfcea1.0a60ac')
            : this.$t('3cdfcea1.c9744f'),
        is_before_ai_result_allergy_history: diagnosis_data?.before_ai_data_list
          ?.before_ai_result_allergy_history
          ? this.$t('3cdfcea1.0a60ac')
          : this.$t('3cdfcea1.c9744f'),
        before_ai_result_allergy_history:
          diagnosis_data?.before_ai_data_list?.before_ai_result_allergy_history,
        before_ai_result_body_abnormal:
          diagnosis_data?.before_ai_data_list?.before_ai_result_body_abnormal == 1
            ? this.$t('3cdfcea1.0a60ac')
            : this.$t('3cdfcea1.c9744f'),

        prescription_id: prescription_data.id,
        hospital_name: prescription_data.hospital_name,
        kuaizhen_store_id: prescription_data.kuaizhen_store_id,
        kuaizhen_store_name: prescription_data.kuaizhen_store_name,
        doctor_sign_time: prescription_data.doctor_sign_time
          ? moment(prescription_data.doctor_sign_time * 1000).format('YYYY-MM-DD HH:mm:ss')
          : '',
        doctor_office: prescription_data.doctor_office,
        doctor_id: prescription_data.doctor_id,
        doctor_name: prescription_data.doctor_name,
        tags: prescription_data.tags,
        prescription_in_status:
          prescription_data.status == 1 ? this.$t('3cdfcea1.fd6e80') : this.$t('3cdfcea1.0044f6'),
        prescription_created: prescription_data.created
          ? moment(prescription_data.created * 1000).format('YYYY-MM-DD HH:mm:ss')
          : '',
        prescription_updated: prescription_data.updated
          ? moment(prescription_data.updated * 1000).format('YYYY-MM-DD HH:mm:ss')
          : '',
        prescription_remarks: prescription_data.remarks,
        drug_rsp_list: prescription_data.drug_rsp_list, //
        audit_status: this.auditStatusMap[prescription_data.audit_status],
        audit_reason: prescription_data.audit_reason,
        audit_apothecary_name: prescription_data.audit_apothecary_name,
        diagnosis_id: prescription_data.diagnosis_id,
        serial_no: prescription_data.serial_no,
        audit_time: prescription_data.audit_time
          ? moment(prescription_data.audit_time * 1000).format('YYYY-MM-DD HH:mm:ss')
          : '',
        dst_file_path: prescription_data.dst_file_path,
        // Figma：销售门店 / 销售导购（POS 填充门店；导购单用导购所属门店与导购信息）
        sale_salesman_distributor_id: this.resolveSalesShopLabel(orderInfo, distributor),
        salesman_mobile: this.resolveSalesGuideLabel(orderInfo)
      }

      this.deliveryLog = this.orderInfo?.app_info?.delivery_log
      this.memberRemark = orderInfo.remark || this.$t('3cdfcea1.101e5b')
      this.merchantRemark = orderInfo.distributor_remark || this.$t('3cdfcea1.2a450f')
      // debugger
      // this.addressInfo =
      //   receipt_type == 'ziti'
      //     ? `${distributor.store_name} ${distributor.store_address}`
      //     :

      if (orderInfo.order_class == 'excard') {
        // 兑换订单
        this.addressInfo = `${distributor.province}${distributor.city}${distributor.area}${distributor.address}`
      } else if (orderInfo.order_class == 'shopadmin') {
        // 门店订单
        this.addressInfo = `${distributor.store_address}（${distributor.store_name}）`
      } else {
        // 普通订单配送方式是自提时，展示自提点，非自提展示收货地址
        const { province, city, area, address, name: zitiName } = ziti_info || {}
        this.addressInfo =
          distributor.store_address && receipt_type == 'ziti'
            ? `${province}${city}${area}${address}（${zitiName}）`
            : receipt_type != 'ziti'
            ? `${receiver_name} ${receiver_mobile} ${receiver_state}${receiver_city}${receiver_district}${receiver_address}`
            : '-- --'
      }
      this.deliveryData = deliveryData

      const isDada = receipt_type == 'dada'
      const isLogistics = receipt_type == 'logistics'
      const isSelfDelivery = receipt_type == 'merchant'
      // 与订单列表（normalorders/list.vue）行级按钮保持一致；
      // 供应商端登录沿用供应商订单列表的入口条件，保留原有的详情页发货能力
      let btnActions = []
      if (
        receipt_type == 'ziti' ||
        ((VERSION_STANDARD() || distributor_id == 0) && order_holder != 'supplier') ||
        (this.login_type == 'distributor' && order_holder != 'supplier') ||
        this.login_type == 'supplier'
      ) {
        // 发货
        if (
          (isLogistics || is_logistics || isSelfDelivery) &&
          !isDada &&
          order_status == 'PAYED' &&
          delivery_status != 'DONE' &&
          receipt_type != 'ziti' &&
          cancel_status != 'WAIT_PROCESS' &&
          !this.jstErpSetting?.is_open
        ) {
          btnActions.push({ name: this.$t('c95ea121.045315'), key: 'deliverGoods' })
        }
        // 核销
        if (order_status == 'PAYED' && receipt_type == 'ziti' && ziti_status == 'PENDING') {
          btnActions.push({ name: this.$t('c95ea121.e7d31e'), key: 'writeOff' })
        }
        // 取消订单
        if (
          !isDada &&
          cancel_status == 'NO_APPLY_CANCEL' &&
          ['NOTPAY', 'PAYED'].includes(order_status) &&
          ziti_status != 'DONE' &&
          delivery_status != 'PARTAIL'
        ) {
          const isZitiCancelAllowed =
            receipt_type != 'ziti' ||
            (order_holder == 'distributor' && IS_DISTRIBUTOR()) ||
            (IS_ADMIN() && order_holder != 'distributor')
          if (isZitiCancelAllowed) {
            btnActions.push({ name: this.$t('c95ea121.b21b5e'), key: 'cancel' })
          }
        }
        btnActions.push({ name: this.$t('c95ea121.2432b5'), key: 'remark' })
      } else if (order_holder == 'supplier') {
        // 供应商订单有取消和备注
        if (
          !isDada &&
          cancel_status == 'NO_APPLY_CANCEL' &&
          ['NOTPAY', 'PAYED'].includes(order_status) &&
          ziti_status != 'DONE' &&
          delivery_status != 'PARTAIL'
        ) {
          btnActions.push({ name: this.$t('c95ea121.b21b5e'), key: 'cancel' })
        }
        btnActions.push({ name: this.$t('c95ea121.2432b5'), key: 'remark' })
      }

      // 申请售后
      if (can_apply_aftersales == 1) {
        if (VERSION_PLATFORM()) {
          if ((IS_ADMIN() && distributor_id == 0) || IS_DISTRIBUTOR()) {
            btnActions.push({ name: this.$t('c95ea121.45eb0c'), key: 'salesAfter' })
          }
        } else if (!VERSION_IN_PURCHASE()) {
          btnActions.push({ name: this.$t('c95ea121.45eb0c'), key: 'salesAfter' })
        }
      }

      // 预售补退定金由后端 app_info.buttons 决定（退款审核仍在订单列表行内完成）
      if (hasAppButton(this.orderInfo, 'refund_deposit') === true) {
        btnActions.push({ name: this.$t('presale.refundDeposit'), key: 'refundDeposit' })
      }

      // 日志（订单流程）入口，仅当前列表注册了 process 路由时展示
      if (this.hasProcessLog()) {
        btnActions.push({ name: this.$t('c95ea121.456d29'), key: 'process' })
      }

      // 按钮顺序：发货 → 核销 → 取消订单 → 退定金 → 申请售后 → 备注 → 日志
      const actionOrder = [
        'deliverGoods',
        'writeOff',
        'cancel',
        'refundDeposit',
        'salesAfter',
        'remark',
        'process'
      ]
      this.btnActions = actionOrder
        .map((key) => btnActions.find((btn) => btn.key === key))
        .filter(Boolean)
      this.loading = false
    },
    /** 预售补退定金：后端已按节点退款态做过资格判定（ECX-11636） */
    async handleRefundPresaleDeposit(orderId) {
      try {
        await this.$confirm(
          this.$t('presale.refundDepositConfirm'),
          this.$t('presale.refundDeposit'),
          {
            confirmButtonText: this.$t('c95ea121.38cf16'),
            cancelButtonText: this.$t('c95ea121.625fb2'),
            type: 'warning'
          }
        )
      } catch (e) {
        return
      }
      try {
        await this.$api.trade.refundPresaleDeposit(orderId)
        this.$message.success(this.$t('presale.refundDepositSuccess'))
        this.getDetail()
      } catch (e) {
        this.$message.error(e?.message || this.$t('c95ea121.f74090'))
      }
    },
    modifyExpress({ orders_delivery_id }) {
      this.expressForm.orders_delivery_id = orders_delivery_id
      this.expressDialog = true
    },
    async expressSubmit() {
      const { orders_delivery_id, delivery_corp, delivery_code } = this.expressForm
      const params = {
        delivery_corp,
        delivery_code
      }
      await this.$api.trade.editLogisticsList(orders_delivery_id, params)
      this.expressDialog = false
      this.getDetail()
      this.$message.success(this.$t('3cdfcea1.69be67'))
    },
    async getLogisticsList() {
      const { list } = await this.$api.trade.getLogisticsList()
      const options = list.map((item) => {
        return {
          title: item.name,
          value: item.value
        }
      })
      this.expressFormList[0].options = options
      this.logisticsList = [
        ...options,
        { title: this.$t('c95ea121.0e903e'), value: 'SELF_DELIVERY' }
      ]
      this.deliverGoodsFormList[3].options = this.logisticsList
    },
    async handleAction({ key }) {
      const {
        order_id,
        items,
        delivery_type,
        delivery_status,
        receipt_type,
        order_status,
        self_delivery_status,
        self_delivery_operator_id,
        self_delivery_operator_mobile,
        distributor_id,
        order_holder,
        distributor_remark
      } = this.orderInfo
      if (key == 'remark') {
        this.$refs['remarkDialogRef'].resetForm()
        this.remarkForm.orderId = order_id
        this.remarkForm.remark = distributor_remark || ''
        this.remarkDialog = true
      } else if (key == 'cancel') {
        this.$refs['cancelOrderDialogRef'].resetForm()
        this.cancelOrderFormList[0].isShow = order_status != 'PAYED'
        this.cancelOrderForm.order_id = order_id
        this.cancelOrderForm.cancel_reason = ''
        this.cancelOrderForm.other_reason = ''
        this.cancelOrderForm.loading = true
        const presaleKey = presaleCancelTipKey(
          this.orderInfo.presaleDetail ?? this.orderInfo.presale_detail
        )
        this.presaleCancelTip = presaleKey ? this.$t(presaleKey) : ''
        this.cancelOrderDialog = true
      } else if (key == 'refundDeposit') {
        await this.handleRefundPresaleDeposit(order_id)
      } else if (key == 'writeOff') {
        this.$refs['writeOffDialogRef'].resetForm()
        this.writeOffForm.order_id = order_id
        this.writeOffForm.pickupcode = ''
        this.writeOffForm.items = items.map((item) => {
          return {
            ...item,
            price: item.price / 100
          }
        })
        this.writeOffDialog = true
      } else if (key == 'deliverGoods') {
        // 已对接 OMS 时仅供应商端可发货，其余端不可操作
        if (this.isBindOMS && !IS_SUPPLIER()) {
          return this.$message.warning(this.$t('3cdfcea1.72b354'))
        }
        await this.accountManagement(distributor_id)
        this.$refs['deliverGoodsDialogRef'].resetForm()

        // 发货方式与配送员回显，规则同订单列表
        this.deliverGoodsForm.delivery_way = receipt_type == 'merchant' ? '2' : '1'
        const isSelfDeliveryAssigned = ['PACKAGED', 'RECEIVEORDER'].includes(self_delivery_status)
        this.deliverGoodsForm.self_delivery_operator_id = isSelfDeliveryAssigned
          ? self_delivery_operator_id
          : ''
        this.deliverGoodsForm.self_delivery_operator_mobile = isSelfDeliveryAssigned
          ? self_delivery_operator_mobile
          : ''
        this.deliverGoodsForm.self_delivery_operator_staffno = isSelfDeliveryAssigned
          ? this.deliverGoodsFormList[5].options.find(
              (item) => item.operator_id == self_delivery_operator_id
            )?.staff_no ?? ''
          : ''
        this.deliverGoodsForm.delivery_remark = ''
        this.deliverGoodsForm.delivery_pics = []

        this.deliverGoodsForm.order_id = order_id
        this.deliverGoodsForm.receipt_type = receipt_type
        this.deliverGoodsForm.items = items.map((item) => {
          const row = {
            ...item,
            price: item.price / 100
          }
          // 非供应商端打开发货时，供应商商品行不可填数量
          if (!IS_SUPPLIER() && Number(item.supplier_id) > 0) {
            row.delivery_num = undefined
          }
          return row
        })
        this.deliverGoodsForm.type = delivery_type
        this.deliverGoodsForm.delivery_type = 'batch'
        this.deliverGoodsForm.delivery_corp = ''
        this.deliverGoodsForm.delivery_code = ''
        // 部分发货：自营+供应商订单只能部分发货
        if (delivery_status == 'PARTAIL' || order_holder == 'self_supplier') {
          this.deliverGoodsForm.delivery_type = 'sep'
          this.deliverGoodsFormList[1].disabled = true
          this.deliverGoodsFormList[2].options[7].isShow = true
        } else {
          this.deliverGoodsFormList[1].disabled = false
          this.deliverGoodsFormList[2].options[7].isShow = false
        }
        // 配送方式未变化时 watch 不会触发，这里显式同步选项与必填项
        this.syncDeliverGoodsFieldsByWay(this.deliverGoodsForm.delivery_way)
        this.deliverGoodsDialog = true
      } else if (key == 'salesAfter') {
        const basePath = getBasePath()
        this.$router.push({
          path: `${
            basePath ? `/${basePath}` : ''
          }/order/order-manage/order-list/after-sale/${order_id}`
        })
      } else if (key == 'process') {
        const listBasePath = this.listBasePath()
        this.$router.push({
          path: `${listBasePath}/process`,
          query: { orderId: order_id, resource: this.resource || listBasePath }
        })
      }
    },
    // 当前详情页对应的列表路径（用于拼接 process 等兄弟路由）
    listBasePath() {
      const currentPath = this.$route.path || ''
      if (/\/detail\/?$/.test(currentPath)) {
        return currentPath.replace(/\/detail\/?$/, '')
      }
      return this.resource || ''
    },
    hasProcessLog() {
      const listBasePath = this.listBasePath()
      if (!listBasePath) return false
      const { route } = this.$router.resolve({ path: `${listBasePath}/process` })
      return !!(route && route.matched && route.matched.length)
    },
    onLoadCancelOrderRef() {
      this.cancelOrderForm.loading = false
    },
    async onRemarkSubmit() {
      await this.$api.order.remarks(this.remarkForm)
      this.$message.success(this.$t('c95ea121.c75e91'))
      this.remarkDialog = false
      this.getDetail()
    },
    async onCancelOrderSubmit() {
      const { order_id } = this.cancelOrderForm
      await this.$api.trade.cancelOrderConfirm(order_id, this.cancelOrderForm)
      this.cancelOrderDialog = false
      this.$message.success(this.$t('c95ea121.c771bd'))
      // 取消后订单可能已不在当前可读范围，兜底回列表
      try {
        await this.getDetail()
      } catch (e) {
        this.$router.back()
      }
    },
    async writeOffSubmit() {
      const { order_id } = this.writeOffForm
      const { ziti_status } = await this.$api.trade.doWriteoff(order_id, this.writeOffForm)
      if (ziti_status == 'DONE') {
        this.$message.success(this.$t('c95ea121.b8ba0a'))
      } else {
        this.$message.error(this.$t('c95ea121.47c5ff'))
      }
      this.writeOffDialog = false
      this.getDetail()
    },
    async deliverGoodsSubmit() {
      const {
        order_id,
        delivery_type,
        delivery_corp,
        delivery_code,
        type,
        items,
        delivery_way,
        self_delivery_operator_id,
        self_delivery_status,
        delivery_pics,
        delivery_remark
      } = this.deliverGoodsForm
      let params = {}
      if (delivery_way == '2') {
        params = {
          order_id,
          delivery_type,
          delivery_corp,
          type,
          self_delivery_operator_id,
          self_delivery_status,
          delivery_pics,
          delivery_remark
        }
      } else {
        params = {
          order_id,
          delivery_type,
          delivery_corp,
          delivery_code,
          type
        }
      }
      // 拆单发货：非供应商端不得提交供应商商品行
      if (delivery_type == 'sep') {
        params['sepInfo'] = JSON.stringify(
          items.filter(
            (item) => item.delivery_num && (IS_SUPPLIER() || !(Number(item.supplier_id) > 0))
          )
        )
      }
      this.confirmStatus = true
      const { delivery_status } = await this.$api.trade.delivery(params)
      this.deliverGoodsDialog = false
      this.$nextTick(() => {
        this.confirmStatus = false
      })
      this.getDetail()
      if (delivery_status && delivery_status != 'PENDING') {
        this.$message.success(this.$t('c95ea121.de3b52'))
      } else {
        this.$message.error(this.$t('c95ea121.2249c1'))
      }
    },
    // 按配送方式同步选项与必填项（delivery_type 由 handleAction 按是否部分发货决定，这里不改）
    syncDeliverGoodsFieldsByWay(way) {
      const formList = this.deliverGoodsFormList
      if (way == '1') {
        formList[1].options = [
          { label: 'batch', name: this.$t('c95ea121.afb426') },
          { label: 'sep', name: this.$t('c95ea121.95d243') }
        ]
        formList[3].options = this.logisticsList.filter((item) => item.value != 'SELF_DELIVERY')
        this.deliverGoodsForm.delivery_corp = ''
        formList[4].required = true
        formList[5].required = false
        formList[8].required = false
      } else if (way == '2') {
        formList[1].options = [{ label: 'batch', name: this.$t('c95ea121.afb426') }]
        formList[3].options = this.logisticsList.filter((item) => item.value == 'SELF_DELIVERY')
        this.deliverGoodsForm.delivery_corp = 'SELF_DELIVERY'
        formList[4].required = false
        formList[5].required = true
        formList[8].required = true
      }
    },
    async accountManagement(distributor_id) {
      const params = {
        pageSize: 999,
        page: 1,
        finderId: 100,
        operator_type: 'self_delivery_staff',
        is_disable: 0
      }
      if (distributor_id == '0') {
        params.staff_type = 'platform'
      } else {
        params.distributor_id = distributor_id
      }
      const res = await this.$api.trade.accountManagement(params)
      res.list.forEach((ele) => {
        ;(ele.value = ele.operator_id), (ele.title = ele.username)
      })
      this.deliverGoodsFormList[5].options = res.list
    },
    async getJstErpSetting() {
      this.jstErpSetting = await this.$api.third.getJstErpSetting()
    },
    async getPickupcodeSetting() {
      const { pickupcode_status } = await this.$api.company.getPickupcodeSetting()
      if (!pickupcode_status) return
      this.writeOffFormList.push({
        label: this.$t('c95ea121.a5a7dd'),
        key: 'pickupcode',
        type: 'input',
        placeholder: this.$t('c95ea121.ba231e'),
        required: true,
        message: this.$t('c95ea121.281bad')
      })
    }
  }
}
</script>

<style scoped lang="scss">
.dialog-delivery {
  .el-form {
    margin-right: 0 !important;
  }
}
.delivery-log {
  margin-top: 16px;
}
.img-box {
  display: flex;
  flex-wrap: wrap;
}
.img-item {
  width: 150px;
  height: 150px;
  margin: 0 20px 20px 0;
}
.pay-voucher-thumb {
  width: 100px;
  height: 100px;
}
.pay-voucher-full-row {
  display: block;
  width: 100%;
  margin-top: 12px;
  clear: both;
}
.pay-voucher-full-row__row {
  width: 100%;
}
.pay-voucher-full-row__inner {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.pay-voucher-full-row__value {
  display: inline-flex;
  align-items: center;
}
.pay-voucher-full-row__value ::v-deep .el-image {
  display: inline-block;
  vertical-align: middle;
}
.pay-voucher-full-row__value .img-item.pay-voucher-thumb {
  margin: 0 0 0 8px;
}
.ml-16 {
  margin-left: 16px;
}
</style>
