<template>
  <div class="app-container merchant-info-page">
    <el-form
      v-show="showSearch"
      :model="query"
      :inline="true"
      size="small"
      class="search-form"
      label-width="82px"
    >
      <el-form-item :label="$t('merchant.info.keyword')">
        <el-input
          v-model="query.keyword"
          :placeholder="$t('merchant.info.keywordPlaceholder')"
          clearable
          @keyup.enter="handleSearch"
        />
      </el-form-item>
      <el-form-item :label="$t('common.status')">
        <el-select
          v-model="query.merchantStatus"
          :placeholder="$t('common.pleaseSelect')"
          clearable
        >
          <el-option :label="$t('merchant.info.statusNormal')" :value="1" />
          <el-option :label="$t('merchant.info.statusFrozen')" :value="2" />
          <el-option :label="$t('merchant.info.statusClosed')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="$t('merchant.info.countryCode')">
        <el-input
          v-model="query.countryCode"
          placeholder="USA"
          clearable
          maxlength="3"
          @keyup.enter="handleSearch"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :icon="Search" size="small" @click="handleSearch">{{
          $t('common.search')
        }}</el-button>
        <el-button :icon="Refresh" size="small" @click="resetQuery">{{
          $t('common.reset')
        }}</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          :icon="Plus"
          size="small"
          @click="openForm('add')"
          v-hasPermi="'merchant:info:add'"
          >{{ $t('common.add') }}</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          :icon="Edit"
          size="small"
          :disabled="selectedRows.length !== 1"
          @click="openForm('edit', selectedRows[0])"
          v-hasPermi="'merchant:info:edit'"
          >{{ $t('common.edit') }}</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          :icon="DocumentChecked"
          size="small"
          @click="profileChangeReviewVisible = true"
          v-hasPermi="'merchant:info:detail'"
        >
          {{ $t('merchant.info.profileChangeReview') }}
        </el-button>
      </el-col>
      <el-col class="right-toolbar">
        <RightToolbar @toggle-search="showSearch = !showSearch" @refresh="handleSearch" />
      </el-col>
    </el-row>

    <StandardTable
      table-key="merchant-info"
      v-loading="loading"
      :data="rows"
      row-key="id"
      size="small"
      @selection-change="selectedRows = $event"
    >
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column
        prop="merchantId"
        :label="$t('merchant.info.merchantId')"
        min-width="140"
        align="center"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        prop="applicationNo"
        :label="$t('merchant.info.applicationNo')"
        min-width="160"
        align="center"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        prop="merchantName"
        :label="$t('merchant.info.merchantName')"
        min-width="190"
        align="center"
        :show-overflow-tooltip="true"
      />
      <el-table-column prop="merchantCategoryCode" label="MCC" width="90" align="center" />
      <el-table-column
        prop="countryCode"
        :label="$t('merchant.info.countryCode')"
        width="100"
        align="center"
      />
      <el-table-column
        prop="settlementCurrency"
        :label="$t('merchant.info.settlementCurrency')"
        width="110"
        align="center"
      />
      <el-table-column :label="$t('merchant.info.riskLevel')" width="100" align="center">
        <template #default="{ row }"
          ><el-tag size="small" :type="riskType(row.riskLevel)">{{
            riskText(row.riskLevel)
          }}</el-tag></template
        >
      </el-table-column>
      <el-table-column :label="$t('common.status')" width="110" align="center">
        <template #default="{ row }">
          <el-tag size="small" :type="statusType(row.merchantStatus)">{{
            statusText(row.merchantStatus)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('merchant.info.onboardingStatus')" width="130" align="center">
        <template #default="{ row }">
          <el-tag size="small" :type="onboardingStatusType(row.onboardingStatus)">{{
            lifecycleText('onboarding', row.onboardingStatus)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('merchant.info.reviewStatus')" width="120" align="center">
        <template #default="{ row }">
          <el-tag size="small" :type="reviewStatusType(row.reviewStatus)">{{
            lifecycleText('review', row.reviewStatus)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('merchant.info.keyStatus')" min-width="210" align="center">
        <template #default="{ row }">
          <div class="key-status-line">
            <span>JWT</span>
            <el-tag size="small" :type="row.jwtKey ? 'success' : 'info'">{{
              keyStateText(row.jwtKey)
            }}</el-tag>
            <em>{{ shortFingerprint(row.jwtKey?.fingerprint) }}</em>
          </div>
          <div class="key-status-line">
            <span>RSA</span>
            <el-tag size="small" :type="row.platformPayloadKey ? 'success' : 'info'">{{
              keyStateText(row.platformPayloadKey)
            }}</el-tag>
            <em>{{ shortFingerprint(row.platformPayloadKey?.fingerprint) }}</em>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        :label="$t('common.createTime')"
        min-width="170"
        align="center"
        :show-overflow-tooltip="true"
      >
        <template #default="{ row }"><BaseDateTime :value="row.gmtCreate" /></template>
      </el-table-column>
      <el-table-column :label="$t('common.operation')" align="center" width="250" fixed="right">
        <template #default="{ row }">
          <div class="merchant-row-actions">
            <el-button
              size="small"
              type="primary"
              link
              :icon="View"
              :loading="detailLoadingId === row.id"
              @click="openDetail(row)"
              v-hasPermi="'merchant:info:detail'"
              >{{ $t('common.detail') }}</el-button
            >
            <el-button
              size="small"
              type="primary"
              link
              :icon="Edit"
              @click="openForm('edit', row)"
              v-hasPermi="'merchant:info:edit'"
              >{{ $t('common.edit') }}</el-button
            >
            <el-dropdown
              v-if="hasMerchantRowMoreActions(row)"
              trigger="click"
              :disabled="statusChangingId === row.id"
              @command="(command: MerchantRowAction) => handleMerchantRowAction(command, row)"
            >
              <el-button
                size="small"
                type="primary"
                link
                :icon="MoreFilled"
                :loading="statusChangingId === row.id"
                >{{ $t('merchant.info.moreActions') }}</el-button
              >
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-if="canViewPaymentMethods" command="paymentMethods">{{
                    $t('paymentMethod.title')
                  }}</el-dropdown-item>
                  <el-dropdown-item v-if="canManageMerchantKey" command="keys" :icon="Key">{{
                    $t('merchant.info.keyManage')
                  }}</el-dropdown-item>
                  <el-dropdown-item
                    v-if="canViewMerchantMaterial"
                    command="material"
                    :icon="Connection"
                    >{{ $t('merchant.info.material') }}</el-dropdown-item
                  >
                  <el-dropdown-item
                    v-if="canChangeMerchantStatus && row.merchantStatus === 1"
                    command="freeze"
                    :icon="VideoPause"
                    divided
                    >{{ $t('merchant.info.freeze') }}</el-dropdown-item
                  >
                  <el-dropdown-item
                    v-if="
                      canChangeMerchantStatus &&
                      row.merchantStatus === 2 &&
                      row.activationStatus === 'ACTIVE'
                    "
                    command="unfreeze"
                    :icon="VideoPlay"
                    divided
                    >{{ $t('merchant.info.unfreeze') }}</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
    </StandardTable>

    <div class="pagination-container" v-show="total > 0">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="loadData"
        @current-change="loadData"
      />
    </div>

    <MerchantProfileDetailDrawer
      v-model:visible="detailVisible"
      :merchant="detailMerchant"
      :capability-loading="detailLoadingId === detailMerchant?.id && Boolean(detailLoadingId)"
      :capability-load-failed="detailFailedId === detailMerchant?.id && Boolean(detailFailedId)"
      :can-edit="canEditMerchant"
      :can-activate="canActivateMerchant"
      :can-view-fee="canViewMerchantFee"
      :can-bind-channel="canBindMerchantChannel"
      :can-view-fund="canViewFundAccount"
      :can-view-settlement="canViewSettlementProfile"
      :can-view-risk="canViewRiskConfiguration"
      :can-view-technical="canViewTechnicalAccess"
      :action-loading="profileActionLoading"
      :document-busy-id="documentBusyId"
      @edit="openForm('edit', detailMerchant)"
      @reload-capabilities="detailMerchant && openDetail(detailMerchant)"
      @configure-fee="goToMerchantFee(detailMerchant?.merchantId)"
      @bind-channel="goToMerchantChannel(detailMerchant?.merchantId)"
      @fund-account="goToFundAccount(detailMerchant?.merchantId)"
      @settlement-profile="goToSettlementProfile(detailMerchant?.merchantId)"
      @risk-configuration="goToRiskConfiguration(detailMerchant?.merchantId)"
      @technical-access="goToTechnicalAccess(detailMerchant?.merchantId)"
      @submit-review="submitCurrentMerchantReview"
      @review="reviewCurrentMerchant"
      @activate="activateCurrentMerchant"
      @upload-document="uploadCurrentMerchantDocument"
      @download-document="downloadCurrentMerchantDocument"
      @delete-document="deleteCurrentMerchantDocument"
    />

    <MerchantProfileFormDrawer
      v-model:visible="formVisible"
      :mode="formMode"
      :merchant="formMerchant"
      :form-options="formOptions"
      :timezone-options="timezoneOptions"
      :saving="profileActionLoading"
      :document-busy-id="documentBusyId"
      @save="saveMerchantProfile"
      @upload-document="uploadCurrentMerchantDocument"
      @download-document="downloadCurrentMerchantDocument"
      @delete-document="deleteCurrentMerchantDocument"
    />

    <MerchantProfileChangeReviewDrawer
      v-model:visible="profileChangeReviewVisible"
      :can-review="canEditMerchant"
      @reviewed="handleProfileChangeReviewed"
    />

    <CommonDetailDrawer
      v-model:visible="materialVisible"
      :title="$t('merchant.info.materialTitle')"
      size="xl"
    >
      <template v-if="currentMerchant">
        <el-alert
          class="mb16"
          type="warning"
          :closable="false"
          :title="$t('merchant.info.secretWarning')"
        />
        <el-descriptions :column="1" border size="small" class="mb16">
          <el-descriptions-item :label="$t('merchant.info.merchantId')">{{
            currentMerchant.merchantId
          }}</el-descriptions-item>
          <el-descriptions-item :label="$t('merchant.info.merchantName')">{{
            currentMerchant.merchantName
          }}</el-descriptions-item>
          <el-descriptions-item label="JWT">{{
            keySummaryText(currentMerchant.jwtKey)
          }}</el-descriptions-item>
          <el-descriptions-item label="Platform RSA">{{
            keySummaryText(currentMerchant.platformPayloadKey)
          }}</el-descriptions-item>
          <el-descriptions-item label="Response RSA">{{
            keySummaryText(currentMerchant.responseKey)
          }}</el-descriptions-item>
        </el-descriptions>
        <div class="material-actions">
          <el-button
            v-if="canDownloadPrivateMaterial"
            type="primary"
            :disabled="!canExportIntegrationMaterial"
            :icon="Key"
            @click="downloadMaterial('SDK_KIT', 'ZIP')"
            >{{ $t('merchant.info.downloadKit') }}</el-button
          >
          <el-button
            v-if="canDownloadPrivateMaterial"
            :disabled="!canExportIntegrationMaterial"
            :icon="Key"
            @click="downloadMaterial('MERCHANT_CONFIG', 'PROPERTIES')"
            >{{ $t('merchant.info.downloadConfig') }}</el-button
          >
          <el-button
            v-if="canCopyPrivateMaterial"
            :disabled="!canExportIntegrationMaterial"
            :icon="Key"
            @click="copyMaterial('MERCHANT_CONFIG')"
            >{{ $t('merchant.info.copyConfig') }}</el-button
          >
          <el-button
            v-if="canDownloadPrivateMaterial"
            :disabled="!canExportIntegrationMaterial"
            :icon="Key"
            @click="downloadMaterial('MERCHANT_CONFIG_TEXT', 'PROPERTIES')"
            >{{ $t('merchant.info.downloadTextConfig') }}</el-button
          >
          <el-button
            v-if="canCopyPrivateMaterial"
            :disabled="!canExportIntegrationMaterial"
            :icon="Key"
            @click="copyMaterial('MERCHANT_CONFIG_TEXT')"
            >{{ $t('merchant.info.copyTextConfig') }}</el-button
          >
          <el-button
            type="primary"
            :icon="Key"
            @click="provisionMaterial"
            v-if="canInitialize"
            >{{ $t('merchant.info.provision') }}</el-button
          >
          <el-button :icon="Refresh" @click="rotateJwt" v-hasPermi="'merchant:key:rotate'">{{
            $t('merchant.info.rotateJwt')
          }}</el-button>
          <el-button
            :icon="Refresh"
            @click="rotatePlatform"
            v-hasPermi="'merchant:platform-payload-key:rotate'"
            >{{ $t('merchant.info.rotatePlatform') }}</el-button
          >
          <el-button
            :icon="Refresh"
            @click="rotateResponse"
            v-hasPermi="'merchant:response-key:update'"
            >{{ responseAction }}</el-button
          >
        </div>
        <el-divider />
        <div class="secret-preview-list" v-hasPermi="'merchant:material:view'">
          <div class="secret-preview">
            <div class="secret-preview__header">
              <div>
                <strong>merchantKey</strong>
                <p>{{ $t('merchant.info.merchantKeyHelp') }}</p>
              </div>
              <div class="secret-preview__actions">
                <el-button
                  v-if="canCopyPrivateMaterial"
                  size="small"
                  :disabled="!jwtAvailable"
                  :loading="isMaterialActionLoading('view', 'JWT_KEY')"
                  @click="viewMaterial('JWT_KEY')"
                  >{{ $t('merchant.info.viewSecret') }}</el-button
                >
                <el-button
                  v-if="canCopyPrivateMaterial"
                  size="small"
                  :disabled="!jwtAvailable"
                  :loading="isMaterialActionLoading('copy', 'JWT_KEY')"
                  @click="copyMaterial('JWT_KEY')"
                  >{{ $t('merchant.info.copy') }}</el-button
                >
                <el-button
                  v-if="canDownloadPrivateMaterial"
                  size="small"
                  :disabled="!jwtAvailable"
                  :loading="isMaterialActionLoading('download', 'JWT_KEY')"
                  @click="downloadMaterial('JWT_KEY', 'TXT')"
                  >{{ $t('merchant.info.download') }}</el-button
                >
                <el-button
                  v-if="materialSummary?.jwtKeyStatus === 'ENABLED' || materialSummary?.jwtKeyStatus === 'DISABLED'"
                  v-hasPermi="'merchant:key:rotate'"
                  size="small"
                  :loading="isMaterialActionLoading('status', 'JWT_KEY')"
                  @click="changeKeyStatus('JWT_KEY', materialSummary.jwtKeyStatus !== 'ENABLED')"
                >{{ $t(materialSummary.jwtKeyStatus === 'ENABLED' ? 'merchant.info.disableKey' : 'merchant.info.enableKey') }}</el-button>
              </div>
            </div>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item :label="$t('merchant.info.algorithm')">{{
                materialSummary?.jwtAlgorithm || currentMerchant.jwtKey?.algorithm || '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.keyVersion')">{{
                materialSummary?.jwtKeyVersion || currentMerchant.jwtKey?.keyVersion || '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.fingerprint')">{{
                materialSummary?.jwtKeyFingerprint || currentMerchant.jwtKey?.fingerprint || '-'
              }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="secret-preview">
            <div class="secret-preview__header">
              <div>
                <strong>platformPublicKeyX509Base64</strong>
                <p>{{ $t('merchant.info.platformPublicKeyHelp') }}</p>
              </div>
              <div class="secret-preview__actions">
                <el-button
                  v-if="canCopyMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('view', 'PLATFORM_PUBLIC_KEY')"
                  @click="viewMaterial('PLATFORM_PUBLIC_KEY')"
                  >{{ $t('merchant.info.viewSecret') }}</el-button
                >
                <el-button
                  v-if="canCopyMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('copy', 'PLATFORM_PUBLIC_KEY')"
                  @click="copyMaterial('PLATFORM_PUBLIC_KEY')"
                  >{{ $t('merchant.info.copy') }}</el-button
                >
                <el-button
                  v-if="canDownloadMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('download', 'PLATFORM_PUBLIC_KEY')"
                  @click="downloadMaterial('PLATFORM_PUBLIC_KEY', 'PEM')"
                  >PEM</el-button
                >
                <el-button
                  v-if="canDownloadMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('download', 'PLATFORM_PUBLIC_KEY')"
                  @click="downloadMaterial('PLATFORM_PUBLIC_KEY', 'TXT')"
                  >TXT</el-button
                >
                <el-button
                  v-if="materialSummary?.platformPayloadKeyStatus === 'ENABLED' || materialSummary?.platformPayloadKeyStatus === 'DISABLED'"
                  v-hasPermi="'merchant:platform-payload-key:rotate'"
                  size="small"
                  :loading="isMaterialActionLoading('status', 'PLATFORM_PUBLIC_KEY')"
                  @click="changeKeyStatus('PLATFORM_PUBLIC_KEY', materialSummary.platformPayloadKeyStatus !== 'ENABLED')"
                >{{ $t(materialSummary.platformPayloadKeyStatus === 'ENABLED' ? 'merchant.info.disableKey' : 'merchant.info.enableKey') }}</el-button>
              </div>
            </div>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item :label="$t('merchant.info.algorithm')">{{
                materialSummary?.platformPayloadAlgorithm ||
                currentMerchant.platformPayloadKey?.algorithm ||
                '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.keySize')">{{
                materialSummary?.platformPayloadKeySize ||
                currentMerchant.platformPayloadKey?.keySize ||
                '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.fingerprint')">{{
                materialSummary?.platformPayloadPublicKeyFingerprint ||
                currentMerchant.platformPayloadKey?.fingerprint ||
                '-'
              }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div class="secret-preview">
            <div class="secret-preview__header">
              <div>
                <strong>merchantResponsePublicKeyX509Base64</strong>
                <p>{{ $t('merchant.info.responsePublicKeyHelp') }}</p>
              </div>
              <div class="secret-preview__actions">
                <el-button
                  v-if="canCopyMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('view', 'MERCHANT_RESPONSE_PUBLIC_KEY')"
                  @click="viewMaterial('MERCHANT_RESPONSE_PUBLIC_KEY')"
                  >{{ $t('merchant.info.viewSecret') }}</el-button
                >
                <el-button
                  v-if="canCopyMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('copy', 'MERCHANT_RESPONSE_PUBLIC_KEY')"
                  @click="copyMaterial('MERCHANT_RESPONSE_PUBLIC_KEY')"
                  >{{ $t('merchant.info.copy') }}</el-button
                >
                <el-button
                  v-if="canDownloadMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('download', 'MERCHANT_RESPONSE_PUBLIC_KEY')"
                  @click="downloadMaterial('MERCHANT_RESPONSE_PUBLIC_KEY', 'PEM')"
                  >PEM</el-button
                >
                <el-button
                  v-if="canDownloadMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('download', 'MERCHANT_RESPONSE_PUBLIC_KEY')"
                  @click="downloadMaterial('MERCHANT_RESPONSE_PUBLIC_KEY', 'TXT')"
                  >TXT</el-button
                >
                <el-button
                  v-if="materialSummary?.merchantResponseKeyStatus === 'ENABLED' || materialSummary?.merchantResponseKeyStatus === 'DISABLED'"
                  v-hasPermi="'merchant:response-key:update'"
                  size="small"
                  :loading="isMaterialActionLoading('status', 'MERCHANT_RESPONSE_PRIVATE_KEY')"
                  @click="changeKeyStatus('MERCHANT_RESPONSE_PRIVATE_KEY', materialSummary.merchantResponseKeyStatus !== 'ENABLED')"
                >{{ $t(materialSummary.merchantResponseKeyStatus === 'ENABLED' ? 'merchant.info.disableKey' : 'merchant.info.enableKey') }}</el-button>
              </div>
            </div>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item :label="$t('merchant.info.algorithm')">{{
                materialSummary?.merchantResponseAlgorithm ||
                currentMerchant.responseKey?.algorithm ||
                '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.keySize')">{{
                materialSummary?.merchantResponseKeySize ||
                currentMerchant.responseKey?.keySize ||
                '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.fingerprint')">{{
                materialSummary?.merchantResponsePublicKeyFingerprint ||
                currentMerchant.responseKey?.fingerprint ||
                '-'
              }}</el-descriptions-item>
            </el-descriptions>
          </div>
          <div
            v-if="(canCopyPrivateMaterial || canDownloadPrivateMaterial) && responsePrivateKeyAvailable"
            class="secret-preview"
          >
            <div class="secret-preview__header">
              <div>
                <strong>merchantResponsePrivateKeyPkcs8Base64</strong>
                <p>{{ $t('merchant.info.responsePrivateKeyHelp') }}</p>
              </div>
              <div class="secret-preview__actions">
                <el-button
                  v-if="canCopyPrivateMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('view', 'MERCHANT_RESPONSE_PRIVATE_KEY')"
                  @click="viewMaterial('MERCHANT_RESPONSE_PRIVATE_KEY')"
                  >{{ $t('merchant.info.viewSecret') }}</el-button
                >
                <el-button
                  v-if="canCopyPrivateMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('copy', 'MERCHANT_RESPONSE_PRIVATE_KEY')"
                  @click="copyMaterial('MERCHANT_RESPONSE_PRIVATE_KEY')"
                  >{{ $t('merchant.info.copy') }}</el-button
                >
                <el-button
                  v-if="canDownloadPrivateMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('download', 'MERCHANT_RESPONSE_PRIVATE_KEY')"
                  @click="downloadMaterial('MERCHANT_RESPONSE_PRIVATE_KEY', 'PEM')"
                  >PEM</el-button
                >
                <el-button
                  v-if="canDownloadPrivateMaterial"
                  size="small"
                  :loading="isMaterialActionLoading('download', 'MERCHANT_RESPONSE_PRIVATE_KEY')"
                  @click="downloadMaterial('MERCHANT_RESPONSE_PRIVATE_KEY', 'TXT')"
                  >TXT</el-button
                >
              </div>
            </div>
            <el-alert
              type="warning"
              :closable="false"
              :title="$t('merchant.info.privateMaterialWarning')"
            />
          </div>
          <div v-else-if="canDownloadPrivateMaterial || canCopyPrivateMaterial" class="secret-preview">
            <div class="secret-preview__header">
              <div>
                <strong>merchantResponsePrivateKeyPkcs8Base64</strong>
                <p>{{ $t('merchant.info.responsePrivateKeyHelp') }}</p>
              </div>
              <div class="secret-preview__actions">
                <el-button v-hasPermi="'merchant:response-key:update'" size="small" type="warning" @click="rotateResponse">{{
                  responseAction
                }}</el-button>
              </div>
            </div>
            <el-alert
              type="warning"
              :closable="false"
              :title="$t('merchant.info.responsePrivateMissing')"
            />
          </div>
        </div>
        <el-divider />
        <div class="material-log-section" v-hasPermi="'merchant:material:logs'">
          <div class="section-title">
            <span>{{ $t('merchant.info.materialLogs') }}</span>
            <el-button
              size="small"
              :icon="Refresh"
              :loading="materialLogsLoading"
              @click="loadMaterialLogs"
              >{{ $t('common.refresh') }}</el-button
            >
          </div>
          <el-table v-loading="materialLogsLoading" :data="materialLogs" row-key="id" size="small">
            <el-table-column
              prop="operationName"
              :label="$t('merchant.info.logOperation')"
              min-width="170"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              :label="$t('merchant.info.logBusinessType')"
              width="110"
              align="center"
            >
              <template #default="{ row }">{{ businessTypeText(row.businessType) }}</template>
            </el-table-column>
            <el-table-column
              prop="operatorName"
              :label="$t('merchant.info.logOperator')"
              min-width="120"
              align="center"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              prop="requestMethod"
              :label="$t('merchant.info.logMethod')"
              width="90"
              align="center"
            />
            <el-table-column
              prop="operIp"
              :label="$t('merchant.info.logIp')"
              min-width="130"
              align="center"
              :show-overflow-tooltip="true"
            />
            <el-table-column :label="$t('merchant.info.logCostTime')" width="100" align="center">
              <template #default="{ row }">{{
                typeof row.costTime === 'number' ? `${row.costTime} ms` : '-'
              }}</template>
            </el-table-column>
            <el-table-column :label="$t('common.status')" width="90" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="row.status === 1 ? 'success' : 'danger'">{{
                  row.status === 1 ? $t('status.success') : $t('status.failed')
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              :label="$t('merchant.info.logOperTime')"
              min-width="170"
              align="center"
            >
              <template #default="{ row }"><BaseDateTime :value="row.operatedAt" /></template>
            </el-table-column>
            <el-table-column
              prop="errorMsg"
              :label="$t('merchant.info.logError')"
              min-width="180"
              :show-overflow-tooltip="true"
            />
          </el-table>
          <div class="pagination-container compact" v-show="materialLogTotal > 0">
            <el-pagination
              v-model:current-page="materialLogPage"
              v-model:page-size="materialLogPageSize"
              :total="materialLogTotal"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              size="small"
              background
              @size-change="loadMaterialLogs"
              @current-change="loadMaterialLogs"
            />
          </div>
        </div>
      </template>
    </CommonDetailDrawer>

    <el-drawer
      v-model="keysVisible"
      :title="$t('merchant.info.keyManageTitle')"
      size="860px"
      append-to-body
    >
      <template v-if="keyBundle">
        <el-alert
          class="mb16"
          type="info"
          :closable="false"
          :title="$t('merchant.info.keyManageWarning')"
        />
        <el-descriptions :column="1" border size="small" class="mb16">
          <el-descriptions-item :label="$t('merchant.info.merchantId')">{{
            keyBundle.merchantId
          }}</el-descriptions-item>
          <el-descriptions-item :label="$t('merchant.info.merchantName')">{{
            keyBundle.merchantName
          }}</el-descriptions-item>
        </el-descriptions>
        <div class="secret-preview-list">
          <div
            v-for="item in keyBundle.keys"
            :key="`${item.keyType}-${item.keyVersion || item.fingerprint}`"
            class="secret-preview"
          >
            <div class="secret-preview__header">
              <div>
                <strong>{{ keyTitle(item) }}</strong>
                <p>{{ item.usage }}</p>
              </div>
              <el-tag size="small" :type="item.enabled === 1 ? 'success' : 'info'">{{
                item.enabled === 1 ? $t('merchant.info.configured') : $t('merchant.info.disabled')
              }}</el-tag>
            </div>
            <el-descriptions :column="1" border size="small" class="mb12">
              <el-descriptions-item :label="$t('merchant.info.owner')">{{
                item.owner || '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.algorithm')">{{
                item.algorithm || '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.keySize')">{{
                item.keySize || '-'
              }}</el-descriptions-item>
              <el-descriptions-item :label="$t('merchant.info.fingerprint')">{{
                item.fingerprint || '-'
              }}</el-descriptions-item>
              <el-descriptions-item
                v-if="item.keyVersion"
                :label="$t('merchant.info.keyVersion')"
                >{{ item.keyVersion }}</el-descriptions-item
              >
              <el-descriptions-item v-if="item.gmtModified" :label="$t('common.updateTime')"
                ><BaseDateTime :value="item.gmtModified"
              /></el-descriptions-item>
            </el-descriptions>
            <div v-if="materialKeyType(item)" class="key-value-block">
              <div class="secret-preview__header compact">
                <div>
                  <strong>merchantKey</strong>
                  <p>{{ $t('merchant.info.merchantKeyHelp') }}</p>
                </div>
                <div class="secret-preview__actions">
                  <el-button
                    v-if="canCopyPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('view', materialKeyType(item))"
                    @click="viewMaterial(materialKeyType(item)!)"
                    >{{ $t('merchant.info.viewSecret') }}</el-button
                  >
                  <el-button
                    v-if="canCopyPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('copy', materialKeyType(item))"
                    @click="copyMaterial(materialKeyType(item)!)"
                    >{{ $t('merchant.info.copy') }}</el-button
                  >
                  <el-button
                    v-if="canDownloadPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('download', materialKeyType(item))"
                    @click="downloadMaterial(materialKeyType(item)!, 'TXT')"
                    >TXT</el-button
                  >
                </div>
              </div>
              <el-alert
                type="warning"
                :closable="false"
                :title="$t('merchant.info.sharedSecretWarning')"
              />
            </div>
            <div
              v-if="privateMaterialKeyType(item) && canExportPrivateMaterial(item)"
              class="key-value-block"
            >
              <div class="secret-preview__header compact">
                <div>
                  <strong>merchantResponsePrivateKeyPkcs8Base64</strong>
                  <p>{{ $t('merchant.info.responsePrivateKeyHelp') }}</p>
                </div>
                <div class="secret-preview__actions">
                  <el-button
                    v-if="canCopyPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('view', privateMaterialKeyType(item))"
                    @click="viewMaterial(privateMaterialKeyType(item)!)"
                    >{{ $t('merchant.info.viewSecret') }}</el-button
                  >
                  <el-button
                    v-if="canCopyPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('copy', privateMaterialKeyType(item))"
                    @click="copyMaterial(privateMaterialKeyType(item)!)"
                    >{{ $t('merchant.info.copy') }}</el-button
                  >
                  <el-button
                    v-if="canDownloadPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('download', privateMaterialKeyType(item))"
                    @click="downloadMaterial(privateMaterialKeyType(item)!, 'PEM')"
                    >PEM</el-button
                  >
                  <el-button
                    v-if="canDownloadPrivateMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('download', privateMaterialKeyType(item))"
                    @click="downloadMaterial(privateMaterialKeyType(item)!, 'TXT')"
                    >TXT</el-button
                  >
                </div>
              </div>
              <el-alert
                type="warning"
                :closable="false"
                :title="$t('merchant.info.privateMaterialWarning')"
              />
            </div>
            <div v-if="publicMaterialKeyType(item)" class="key-value-block">
              <div class="secret-preview__header compact">
                <div>
                  <strong>{{ publicKeyTitle(item) }}</strong>
                  <p>{{ publicKeyHelp(item) }}</p>
                </div>
                <div class="secret-preview__actions">
                  <el-button
                    v-if="canCopyMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('view', publicMaterialKeyType(item))"
                    @click="viewMaterial(publicMaterialKeyType(item)!)"
                    >{{ $t('merchant.info.viewSecret') }}</el-button
                  >
                  <el-button
                    v-if="canCopyMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('copy', publicMaterialKeyType(item))"
                    @click="copyMaterial(publicMaterialKeyType(item)!)"
                    >{{ $t('merchant.info.copy') }}</el-button
                  >
                  <el-button
                    v-if="canDownloadMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('download', publicMaterialKeyType(item))"
                    @click="downloadMaterial(publicMaterialKeyType(item)!, 'PEM')"
                    >PEM</el-button
                  >
                  <el-button
                    v-if="canDownloadMaterial"
                    size="small"
                    :loading="isMaterialActionLoading('download', publicMaterialKeyType(item))"
                    @click="downloadMaterial(publicMaterialKeyType(item)!, 'TXT')"
                    >TXT</el-button
                  >
                </div>
              </div>
            </div>
            <el-alert
              v-else-if="item.keyType === 'MERCHANT_RESPONSE_PAYLOAD_RSA'"
              type="warning"
              :closable="false"
              :title="$t('merchant.info.responsePrivateMissing')"
            />
          </div>
        </div>
        <template v-if="keyBundle.keys.length === 0">
          <el-empty :description="$t('merchant.info.noKeys')" />
        </template>
        <div class="drawer-footer">
          <el-button
            type="primary"
            @click="openResponseKeyUpdate"
            v-hasPermi="'merchant:response-key:update'"
            >{{ $t('merchant.info.updateResponseKey') }}</el-button
          >
        </div>
      </template>
    </el-drawer>

    <el-dialog
      v-model="responseKeyVisible"
      :title="$t('merchant.info.updateResponseKey')"
      width="680px"
      append-to-body
      destroy-on-close
    >
      <el-form label-position="top" size="small">
        <el-form-item label="merchantResponsePublicKeyX509Base64">
          <el-input v-model="responseKeyForm.publicKeyX509Base64" type="textarea" :rows="6" />
        </el-form-item>
        <el-alert type="warning" :closable="false" :title="$t('merchant.info.responseSelfCustody')" />
        <el-form-item label="merchantResponsePrivateKeyPkcs8Base64">
          <el-input v-model="responseKeyForm.privateKeyPkcs8Base64" type="textarea" :rows="8" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitResponseKey">{{
            $t('common.confirm')
          }}</el-button>
          <el-button @click="responseKeyVisible = false">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </el-dialog>

    <CommonDetailDrawer
      v-model:visible="viewedMaterialVisible"
      :title="viewedMaterial.name"
      size="lg"
    >
      <el-alert
        class="mb16"
        type="warning"
        :closable="false"
        :title="$t('merchant.info.viewedMaterialHint')"
      />
      <el-input
        class="viewed-material-input"
        :model-value="viewedMaterial.content"
        type="textarea"
        :autosize="{ minRows: 12, maxRows: 28 }"
        readonly
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="copyViewedMaterial">{{
            $t('merchant.info.copy')
          }}</el-button>
          <el-button @click="viewedMaterialVisible = false">{{ $t('common.cancel') }}</el-button>
        </div>
      </template>
    </CommonDetailDrawer>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref, watch, onDeactivated } from 'vue';
  import { integrationMaterialName, showOperationMerchant, useMaterialPreview } from '@acquiring/shared';
  import { ElMessage, ElMessageBox } from 'element-plus';
  import {
    Connection,
    DocumentChecked,
    Edit,
    Key,
    MoreFilled,
    Plus,
    Refresh,
    Search,
    VideoPause,
    VideoPlay,
    View,
  } from '@element-plus/icons-vue';
  import { useI18n } from 'vue-i18n';
  import { useRoute, useRouter } from 'vue-router';
  import BaseDateTime from '@/components/BaseDateTime/index.vue';
  import CommonDetailDrawer from '@/components/CommonDetailDrawer.vue';
  import RightToolbar from '@/components/RightToolbar/index.vue';
  import StandardTable from '@/components/StandardTable/StandardTable.vue';
  import MerchantProfileDetailDrawer from './components/MerchantProfileDetailDrawer.vue';
  import MerchantProfileFormDrawer from './components/MerchantProfileFormDrawer.vue';
  import MerchantProfileChangeReviewDrawer from './components/MerchantProfileChangeReviewDrawer.vue';
  import {
    activateMerchant,
    createMerchant,
    changeMerchantStatus,
    copyOpenApiKeyMaterial,
    deleteMerchantDocument,
    downloadMerchantDocument,
    downloadOpenApiKeyMaterial,
    getMerchant,
    getMerchantFormOptions,
    getMerchantKeys,
    getOpenApiKeyMaterialSummary,
    getOpenApiKeyMaterialLogs,
    provisionSecurityMaterial,
    rotateJwtKey,
    rotateMerchantResponseKey,
    rotatePlatformPayloadKey,
    reviewMerchant,
    searchMerchants,
    submitMerchantReview,
    updateMerchant,
    updateMerchantResponseKey,
    setOpenApiKeyStatus,
    uploadMerchantDocument,
    type MerchantDocument,
    type MerchantKeyBundle,
    type MerchantKeyMaterial,
    type MerchantInfo,
    type MerchantFormOptions,
    type MerchantReviewRequest,
    type MerchantSaveRequest,
    type MerchantKeySummary,
    type OpenApiKeyMaterialSummary,
    type OpenApiKeyOperationLog,
    type OpenApiKeyExportFormat,
    type OpenApiKeyType,
    viewOpenApiKeyMaterial,
  } from '@/api/merchant/info';
  import { searchDictData, type SysDictData } from '@/api/system/dict';
  import { useUserStore } from '@/store/modules/user';

  type MerchantRowAction = 'freeze' | 'unfreeze' | 'keys' | 'material' | 'paymentMethods';

  const { t, locale } = useI18n();
  const route = useRoute();
  const router = useRouter();
  const userStore = useUserStore();
  const showSearch = ref(true);
  const loading = ref(false);
  const rows = ref<MerchantInfo[]>([]);
  const selectedRows = ref<MerchantInfo[]>([]);
  const timezoneOptions = ref<SysDictData[]>([]);
  const formOptions = reactive<MerchantFormOptions>({
    mccOptions: [],
    countries: [],
    currencies: [],
  });
  const formOptionsLoading = ref(false);
  const page = ref(1);
  const pageSize = ref(10);
  const total = ref(0);
  const query = reactive<{ keyword: string; merchantStatus?: number; countryCode: string }>({
    keyword: '',
    merchantStatus: undefined,
    countryCode: '',
  });

  const formVisible = ref(false);
  const formMode = ref<'add' | 'edit'>('add');
  const formMerchant = ref<MerchantInfo>();
  const detailVisible = ref(false);
  const detailMerchant = ref<MerchantInfo>();
  const detailLoadingId = ref<string>();
  const detailFailedId = ref<string>();
  let detailRequest = 0;
  const profileChangeReviewVisible = ref(false);
  const profileActionLoading = ref(false);
  const documentBusyId = ref<string>();
  const materialVisible = ref(false);
  const currentMerchant = ref<MerchantInfo>();
  const materialSummary = ref<OpenApiKeyMaterialSummary>();
  const preview = useMaterialPreview<OpenApiKeyType>();
  const { visible: viewedMaterialVisible, value: viewedMaterial } = preview;
  const materialActionLoading = reactive<Record<string, boolean>>({});
  const materialLogs = ref<OpenApiKeyOperationLog[]>([]);
  const materialLogsLoading = ref(false);
  const materialLogPage = ref(1);
  const materialLogPageSize = ref(10);
  const materialLogTotal = ref(0);
  const keysVisible = ref(false);
  const keyBundle = ref<MerchantKeyBundle>();
  const responseKeyVisible = ref(false);
  const responseKeyForm = reactive({ publicKeyX509Base64: '', privateKeyPkcs8Base64: '' });
  const canCopyMaterial = userStore.hasPermission('merchant:material:copy');
  const canDownloadMaterial = userStore.hasPermission('merchant:material:download');
  const canDownloadPrivateMaterial =
    userStore.hasPermission('merchant:material:download') &&
    userStore.hasPermission('merchant:material:private');
  const canCopyPrivateMaterial =
    userStore.hasPermission('merchant:material:copy') &&
    userStore.hasPermission('merchant:material:private');
  const canViewMaterialLogs = userStore.hasPermission('merchant:material:logs');
  const canEditMerchant = userStore.hasPermission('merchant:info:edit');
  const canChangeMerchantStatus = userStore.hasPermission('merchant:info:changeStatus');
  const canActivateMerchant = userStore.hasPermission('merchant:info:activate');
  const canManageMerchantKey = userStore.hasPermission('merchant:key:manage');
  const canViewMerchantMaterial = userStore.hasPermission('merchant:material:view');
  const canViewMerchantFee = userStore.hasPermission('fee:merchant:list');
  const canViewPaymentMethods = userStore.hasPermission('merchant:payment-method:view');
  const canViewFundAccount = userStore.hasPermission('fund:account:list');
  const canBindMerchantChannel = userStore.hasPermission('channel:mid-binding:list');
  const canViewSettlementProfile = userStore.hasPermission('settlement:profile:list');
  const canViewRiskConfiguration = userStore.hasPermission('risk:rule:merchantLimit');
  const canViewTechnicalAccess = userStore.hasPermission('merchant:ip-whitelist:list');
  const responsePrivateKeyAvailable = computed(
    () => materialSummary.value?.merchantResponsePrivateKeyAvailable === true,
  );
  const jwtAvailable = computed(() => materialSummary.value?.jwtKeyStatus === 'ENABLED');
  const canExportIntegrationMaterial = computed(() =>
    jwtAvailable.value && responsePrivateKeyAvailable.value &&
    ['ENABLED', 'DISABLED'].includes(materialSummary.value?.platformPayloadKeyStatus ?? ''),
  );
  // 历史记录按生效时间倒序。交付接口只取首个启用版本，其他行仅展示摘要。
  const currentJwt = computed(() =>
    keyBundle.value?.keys.find((item) => item.keyType === 'MERCHANT_JWT' && item.enabled === 1),
  );
  const responseAction = computed(() => materialSummary.value?.merchantResponseKeyStatus === 'NOT_CONFIGURED'
    ? t('merchant.info.generateResponse') : t('merchant.info.rotateResponse'));
  const statusChangingId = ref<string>();
  const canInitialize = computed(() => ['merchant:key:rotate', 'merchant:platform-payload-key:rotate',
    'merchant:response-key:update'].every((code) => userStore.hasPermission(code))
    && materialSummary.value?.jwtKeyStatus === 'NOT_CONFIGURED'
    && materialSummary.value?.platformPayloadKeyStatus === 'NOT_CONFIGURED'
    && materialSummary.value?.merchantResponseKeyStatus === 'NOT_CONFIGURED');

  function clearKeyDialogs() {
    preview.leave();
    responseKeyVisible.value = false;
    responseKeyForm.privateKeyPkcs8Base64 = '';
    responseKeyForm.publicKeyX509Base64 = '';
  }
  watch(responseKeyVisible, (open) => {
    if (!open) {
      responseKeyForm.privateKeyPkcs8Base64 = '';
      responseKeyForm.publicKeyX509Base64 = '';
    }
  }, { flush: 'sync' });
  watch([materialVisible, keysVisible], ([open, keys], [wasOpen, wasKeys]) => {
    if ((!open && wasOpen) || (!keys && wasKeys)) clearKeyDialogs();
  }, { flush: 'sync' });
  watch(() => userStore.account?.accountId, clearKeyDialogs, { flush: 'sync' });
  onDeactivated(clearKeyDialogs);

  onMounted(() => {
    const linkedMerchantId =
      typeof route.query.merchantId === 'string' ? route.query.merchantId.trim() : '';
    if (linkedMerchantId) query.keyword = linkedMerchantId;
    loadData();
    loadTimezones();
    loadFormOptions();
  });

  async function loadData() {
    loading.value = true;
    try {
      const result = await searchMerchants({
        pageNo: page.value,
        pageSize: pageSize.value,
        keyword: query.keyword || undefined,
        merchantStatus: query.merchantStatus,
        countryCode: query.countryCode || undefined,
      });
      rows.value = result.records;
      total.value = result.total;
    } catch {
      rows.value = [];
      total.value = 0;
    } finally {
      loading.value = false;
    }
  }

  function handleProfileChangeReviewed() {
    void loadData();
  }

  function handleSearch() {
    page.value = 1;
    loadData();
  }
  function resetQuery() {
    query.keyword = '';
    query.merchantStatus = undefined;
    query.countryCode = '';
    handleSearch();
  }
  async function openForm(mode: 'add' | 'edit', row?: MerchantInfo) {
    await loadFormOptions();
    formMode.value = mode;
    if (mode === 'add') {
      formMerchant.value = undefined;
    } else {
      const merchant = await loadFormData(row);
      if (!merchant) return;
      formMerchant.value = merchant;
    }
    detailVisible.value = false;
    formVisible.value = true;
  }

  async function loadFormData(row?: MerchantInfo): Promise<MerchantInfo | undefined> {
    if (!row?.id) {
      ElMessage.error(t('merchant.info.missingMerchantId'));
      return undefined;
    }
    try {
      return await getMerchant(row.id);
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.loadFailed'));
      return undefined;
    }
  }
  async function openDetail(row: MerchantInfo) {
    if (!row.id) return;
    const request = ++detailRequest;
    const wasOpen = detailVisible.value;
    detailLoadingId.value = row.id;
    detailFailedId.value = undefined;
    try {
      const merchant = await getMerchant(row.id);
      if (request !== detailRequest || (wasOpen && !detailVisible.value)) return;
      detailMerchant.value = merchant;
      detailVisible.value = true;
    } catch (error: any) {
      if (request !== detailRequest || (wasOpen && !detailVisible.value)) return;
      detailFailedId.value = row.id;
      ElMessage.error(error?.message || t('common.loadFailed'));
    } finally {
      if (request === detailRequest) detailLoadingId.value = undefined;
    }
  }

  function goToMerchantFee(merchantId?: string) {
    if (!merchantId) return;
    detailVisible.value = false;
    void router.push({ path: '/fee/merchant', query: { merchantId } });
  }

  function goToFundAccount(merchantId?: string) {
    if (!merchantId) return;
    detailVisible.value = false;
    void router.push({ path: '/fund/account', query: { merchantId } });
  }

  function goToMerchantChannel(merchantId?: string) {
    if (!merchantId) return;
    detailVisible.value = false;
    void router.push({ path: '/channel/merchant-mid-binding', query: { merchantId } });
  }

  function goToSettlementProfile(merchantId?: string) {
    if (!merchantId) return;
    detailVisible.value = false;
    void router.push({ path: '/settlement/profiles', query: { merchantId } });
  }

  function goToRiskConfiguration(merchantId?: string) {
    if (!merchantId) return;
    detailVisible.value = false;
    void router.push({ path: '/risk/rule/merchant-limit', query: { merchantId } });
  }

  function goToTechnicalAccess(merchantId?: string) {
    if (!merchantId) return;
    detailVisible.value = false;
    void router.push({ path: '/merchant/ip-whitelist', query: { merchantId } });
  }

  async function saveMerchantProfile(payload: {
    request: MerchantSaveRequest;
    submitAfterSave: boolean;
  }) {
    profileActionLoading.value = true;
    try {
      let merchant: MerchantInfo;
      if (formMode.value === 'add') {
        merchant = await createMerchant(payload.request);
        formMode.value = 'edit';
      } else if (formMerchant.value?.id) {
        merchant = await updateMerchant(formMerchant.value.id, payload.request);
      } else {
        ElMessage.error(t('merchant.info.missingMerchantId'));
        return;
      }

      updateOpenedMerchant(merchant);
      if (payload.submitAfterSave) {
        if (!isReviewSubmissionStatus(merchant.reviewStatus)) {
          ElMessage.warning(t(reviewStatusNoticeKey(merchant)));
        } else if (!merchant.reviewSubmittable) {
          ElMessage.warning(t('merchant.info.notReadyToSubmit'));
        } else {
          merchant = await submitMerchantReview(merchant.id);
          updateOpenedMerchant(merchant);
          ElMessage.success(t('merchant.info.submitReviewSuccess'));
        }
      } else {
        ElMessage.success(
          t(
            isReviewSubmissionStatus(merchant.reviewStatus)
              ? 'merchant.info.saveDraftSuccess'
              : 'merchant.info.profileUpdateSuccess',
          ),
        );
      }
      await loadData();
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.saveFailed'));
    } finally {
      profileActionLoading.value = false;
    }
  }

  function isReviewSubmissionStatus(reviewStatus?: string) {
    return ['NOT_SUBMITTED', 'SUPPLEMENT'].includes(reviewStatus || 'NOT_SUBMITTED');
  }

  function reviewStatusNoticeKey(merchant: MerchantInfo) {
    if (merchant.activationStatus === 'ACTIVE' || merchant.onboardingStatus === 'ACTIVE') {
      return 'merchant.info.activeMerchantNotice';
    }
    if (merchant.reviewStatus === 'PASSED') return 'merchant.info.reviewPassedNotice';
    if (merchant.reviewStatus === 'PENDING') return 'merchant.info.reviewPendingNotice';
    if (merchant.reviewStatus === 'REJECTED') return 'merchant.info.reviewRejectedNotice';
    return 'merchant.info.notReadyToSubmit';
  }

  async function submitCurrentMerchantReview() {
    const merchant = detailMerchant.value || formMerchant.value;
    if (!merchant?.id) return;
    profileActionLoading.value = true;
    try {
      updateOpenedMerchant(await submitMerchantReview(merchant.id));
      ElMessage.success(t('merchant.info.submitReviewSuccess'));
      await loadData();
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.operationFailed'));
    } finally {
      profileActionLoading.value = false;
    }
  }

  async function reviewCurrentMerchant(request: MerchantReviewRequest) {
    const merchant = detailMerchant.value;
    if (!merchant?.id) return;
    profileActionLoading.value = true;
    try {
      updateOpenedMerchant(await reviewMerchant(merchant.id, request));
      ElMessage.success(t('merchant.info.reviewSuccess'));
      await loadData();
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.operationFailed'));
    } finally {
      profileActionLoading.value = false;
    }
  }

  async function activateCurrentMerchant() {
    const merchant = detailMerchant.value;
    if (!merchant?.id) return;
    try {
      await ElMessageBox.confirm(
        t('merchant.info.activationConfirm', { merchant: merchant.merchantName }),
        t('common.operationConfirm'),
        { type: 'warning' },
      );
      profileActionLoading.value = true;
      updateOpenedMerchant(await activateMerchant(merchant.id));
      ElMessage.success(t('merchant.info.activationSuccess'));
      await loadData();
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        ElMessage.error(error?.message || t('common.operationFailed'));
      }
    } finally {
      profileActionLoading.value = false;
    }
  }

  async function uploadCurrentMerchantDocument(payload: { documentType: string; file: File }) {
    const merchant = currentProfileMerchant();
    if (!merchant?.merchantId) return;
    documentBusyId.value = 'upload';
    try {
      await uploadMerchantDocument(merchant.merchantId, payload.documentType, payload.file);
      await refreshOpenedMerchant(merchant.id);
      ElMessage.success(t('merchant.info.documentUploadSuccess'));
    } catch (error: any) {
      ElMessage.error(error?.message || t('merchant.info.documentUploadFailed'));
    } finally {
      documentBusyId.value = undefined;
    }
  }

  async function downloadCurrentMerchantDocument(document: MerchantDocument) {
    const merchant = currentProfileMerchant();
    if (!merchant?.merchantId) return;
    try {
      await downloadMerchantDocument(merchant.merchantId, document);
    } catch (error: any) {
      ElMessage.error(error?.message || t('merchant.info.documentDownloadFailed'));
    }
  }

  async function deleteCurrentMerchantDocument(document: MerchantDocument) {
    const merchant = currentProfileMerchant();
    if (!merchant?.merchantId) return;
    try {
      await ElMessageBox.confirm(
        t('merchant.info.documentDeleteConfirm', { filename: document.originalFilename }),
        t('common.operationConfirm'),
        { type: 'warning' },
      );
      documentBusyId.value = document.id;
      await deleteMerchantDocument(merchant.merchantId, document.id);
      await refreshOpenedMerchant(merchant.id);
      ElMessage.success(t('common.deleteSuccess'));
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        ElMessage.error(error?.message || t('common.deleteFailed'));
      }
    } finally {
      documentBusyId.value = undefined;
    }
  }

  function currentProfileMerchant() {
    return formVisible.value ? formMerchant.value : detailMerchant.value;
  }

  async function refreshOpenedMerchant(id: string) {
    const request = detailRequest;
    const merchant = await getMerchant(id);
    updateOpenedMerchant(merchant, request === detailRequest && !detailLoadingId.value);
    await loadData();
  }

  function updateOpenedMerchant(merchant: MerchantInfo, updateDetail = true) {
    if (!formMerchant.value || formMerchant.value.id === merchant.id) {
      formMerchant.value = merchant;
    }
    if (updateDetail && detailMerchant.value?.id === merchant.id) {
      detailMerchant.value = merchant;
    }
  }

  function openMaterial(row: MerchantInfo) {
    currentMerchant.value = row;
    materialSummary.value = undefined;
    preview.clear();
    showOperationMerchant(row);
    materialLogs.value = [];
    materialLogTotal.value = 0;
    materialLogPage.value = 1;
    materialVisible.value = true;
    loadMaterialSummary();
    if (canViewMaterialLogs) {
      loadMaterialLogs();
    }
  }

  async function loadMaterialSummary() {
    if (!currentMerchant.value) return;
    try {
      const id = currentMerchant.value.merchantId;
      const result = await getOpenApiKeyMaterialSummary(id);
      if (materialVisible.value && currentMerchant.value?.merchantId === id) materialSummary.value = result;
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.loadFailed'));
    }
  }

  async function loadTimezones() {
    try {
      const result = await searchDictData({
        pageNo: 1,
        pageSize: 1000,
        dictType: 'sys_timezone',
        locale: String(locale.value),
        status: 1,
      });
      timezoneOptions.value = result.records;
    } catch {
      timezoneOptions.value = [];
    }
  }

  async function loadFormOptions() {
    if (
      formOptions.mccOptions.length > 0 &&
      formOptions.countries.length > 0 &&
      formOptions.currencies.length > 0
    )
      return;
    formOptionsLoading.value = true;
    try {
      const result = await getMerchantFormOptions();
      formOptions.mccOptions = result.mccOptions || [];
      formOptions.countries = result.countries || [];
      formOptions.currencies = result.currencies || [];
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.loadFailed'));
    } finally {
      formOptionsLoading.value = false;
    }
  }

  async function changeStatus(row: MerchantInfo, targetStatus: 1 | 2) {
    const action = targetStatus === 2 ? t('merchant.info.freeze') : t('merchant.info.unfreeze');
    try {
      await ElMessageBox.confirm(
        t('merchant.info.statusChangeConfirm', { action, merchant: row.merchantName }),
        t('common.operationConfirm'),
        { type: targetStatus === 2 ? 'warning' : 'success' },
      );
      statusChangingId.value = row.id;
      await changeMerchantStatus(row.id, targetStatus);
      ElMessage.success(t('merchant.info.statusChangeSuccess', { action }));
      await loadData();
    } catch (error: any) {
      if (error !== 'cancel' && error !== 'close') {
        ElMessage.error(error?.message || t('common.operationFailed'));
      }
    } finally {
      statusChangingId.value = undefined;
    }
  }

  function hasMerchantRowMoreActions(row: MerchantInfo) {
    const hasStatusAction =
      canChangeMerchantStatus &&
      (row.merchantStatus === 1 || (row.merchantStatus === 2 && row.activationStatus === 'ACTIVE'));
    return (
      canManageMerchantKey || canViewMerchantMaterial || canViewPaymentMethods || hasStatusAction
    );
  }

  function handleMerchantRowAction(command: MerchantRowAction, row: MerchantInfo) {
    if (command === 'paymentMethods') {
      if (canViewPaymentMethods && row.merchantId)
        void router.push({
          path: '/merchant/payment-methods',
          query: { merchantId: row.merchantId },
        });
      return;
    }
    if (command === 'keys') {
      openKeys(row);
      return;
    }
    if (command === 'material') {
      openMaterial(row);
      return;
    }
    void changeStatus(row, command === 'freeze' ? 2 : 1);
  }

  async function changeMaterial(action: string, execute: (id: string) => Promise<unknown>) {
    const id = currentMerchant.value?.merchantId;
    if (!id || !(await confirmSecretAction(action))) return;
    if (!materialVisible.value || currentMerchant.value?.merchantId !== id) return;
    try {
      preview.clear();
      await execute(id);
      ElMessage.success(t('common.success'));
      await Promise.all([loadData(), loadMaterialSummary(), loadMaterialLogs()]);
    } catch (error: unknown) {
      showSecretActionError(error);
    }
  }

  function provisionMaterial() {
    return changeMaterial(t('merchant.info.provision'), provisionSecurityMaterial);
  }

  function rotateJwt() {
    return changeMaterial(t('merchant.info.rotateJwt'), rotateJwtKey);
  }

  function rotatePlatform() {
    return changeMaterial(t('merchant.info.rotatePlatform'), rotatePlatformPayloadKey);
  }

  function rotateResponse() {
    return changeMaterial(responseAction.value, rotateMerchantResponseKey);
  }

  let logRequest = 0;
  async function loadMaterialLogs() {
    if (!currentMerchant.value || !canViewMaterialLogs) return;
    const id = currentMerchant.value.merchantId;
    const request = ++logRequest;
    materialLogsLoading.value = true;
    try {
      const result = await getOpenApiKeyMaterialLogs(
        id,
        materialLogPage.value,
        materialLogPageSize.value,
      );
      if (request !== logRequest || !materialVisible.value || currentMerchant.value?.merchantId !== id) return;
      materialLogs.value = result.records;
      materialLogTotal.value = result.total;
    } catch (error: any) {
      if (request !== logRequest) return;
      materialLogs.value = [];
      materialLogTotal.value = 0;
      ElMessage.error(error?.message || t('common.loadFailed'));
    } finally {
      if (request === logRequest) materialLogsLoading.value = false;
    }
  }

  async function openKeys(row: MerchantInfo) {
    currentMerchant.value = row;
    preview.clear();
    showOperationMerchant(row);
    keysVisible.value = true;
    keyBundle.value = undefined;
    try {
      const result = await getMerchantKeys(row.merchantId);
      if (keysVisible.value && currentMerchant.value?.merchantId === row.merchantId) keyBundle.value = result;
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.saveFailed'));
    }
  }

  function openResponseKeyUpdate() {
    const responseKey = keyBundle.value?.keys.find(
      (item) => item.keyType === 'MERCHANT_RESPONSE_PAYLOAD_RSA',
    );
    responseKeyForm.publicKeyX509Base64 = responseKey?.publicKeyX509Base64 || '';
    responseKeyForm.privateKeyPkcs8Base64 = '';
    responseKeyVisible.value = true;
  }

  async function submitResponseKey() {
    if (!keyBundle.value) return;
    try {
      const id = keyBundle.value.merchantId;
      await updateMerchantResponseKey(
        id,
        responseKeyForm.publicKeyX509Base64,
        responseKeyForm.privateKeyPkcs8Base64,
      );
      ElMessage.success(t('common.saveSuccess'));
      responseKeyVisible.value = false;
      const result = await getMerchantKeys(id);
      if (keysVisible.value && currentMerchant.value?.merchantId === id) keyBundle.value = result;
      loadData();
    } catch (error: any) {
      ElMessage.error(error?.message || t('common.saveFailed'));
    }
  }

  async function confirmSecretAction(action: string, type?: OpenApiKeyType) {
    try {
      await ElMessageBox.confirm(
        type
          ? t('merchant.info.accessConfirm', { action, name: integrationMaterialName(type, locale.value) })
          : t('merchant.info.secretConfirm', { action }),
        t('common.operationConfirm'),
        { type: 'warning' },
      );
      return true;
    } catch {
      return false;
    }
  }

  function showSecretActionError(error: unknown) {
    ElMessage.error(
      error instanceof Error && error.message ? error.message : t('common.operationFailed'),
    );
  }

  async function copyMaterial(keyType: OpenApiKeyType) {
    if (!currentMerchant.value) return;
    const id = currentMerchant.value.merchantId;
    const loadingKey = materialActionKey('copy', keyType);
    materialActionLoading[loadingKey] = true;
    try {
      if (isSensitiveExportType(keyType) && !(await confirmSecretAction(t('merchant.info.copy'), keyType)))
        return;
      if (currentMerchant.value?.merchantId !== id) return;
      const result = await copyOpenApiKeyMaterial(
        id,
        keyType,
        keyType === 'MERCHANT_CONFIG' ? 'PROPERTIES' : 'TEXT',
      );
      await navigator.clipboard.writeText(result.content);
      ElMessage.success(
        t('merchant.info.copySuccess', { name: integrationMaterialName(keyType, locale.value) }),
      );
      loadMaterialLogs();
    } catch (error: unknown) {
      showSecretActionError(error);
    } finally {
      materialActionLoading[loadingKey] = false;
    }
  }

  async function viewMaterial(keyType: OpenApiKeyType) {
    if (!currentMerchant.value) return;
    const id = currentMerchant.value.merchantId;
    const loadingKey = materialActionKey('view', keyType);
    materialActionLoading[loadingKey] = true;
    try {
      if (
        isSensitiveExportType(keyType) &&
        !(await confirmSecretAction(t('merchant.info.viewSecret'), keyType))
      )
        return;
      if (currentMerchant.value?.merchantId !== id) return;
      await preview.reveal(keyType, integrationMaterialName(keyType, locale.value), () =>
        viewOpenApiKeyMaterial(id, keyType, keyType === 'MERCHANT_CONFIG' ? 'PROPERTIES' : 'TEXT'),
      );
      loadMaterialLogs();
    } catch (error: unknown) {
      showSecretActionError(error);
    } finally {
      materialActionLoading[loadingKey] = false;
    }
  }

  async function copyViewedMaterial() {
    const type = preview.takeType();
    if (type) await copyMaterial(type);
  }

  async function downloadMaterial(keyType: OpenApiKeyType, format?: OpenApiKeyExportFormat) {
    if (!currentMerchant.value) return;
    const id = currentMerchant.value.merchantId;
    const loadingKey = materialActionKey('download', keyType);
    materialActionLoading[loadingKey] = true;
    try {
      if (
        isSensitiveExportType(keyType) &&
        !(await confirmSecretAction(t('merchant.info.download'), keyType))
      )
        return;
      if (currentMerchant.value?.merchantId !== id) return;
      await downloadOpenApiKeyMaterial(id, keyType, format);
      loadMaterialLogs();
    } catch (error: unknown) {
      showSecretActionError(error);
    } finally {
      materialActionLoading[loadingKey] = false;
    }
  }

  async function changeKeyStatus(keyType: OpenApiKeyType, enabled: boolean) {
    const id = currentMerchant.value?.merchantId;
    if (!id) return;
    const loadingKey = materialActionKey('status', keyType);
    materialActionLoading[loadingKey] = true;
    try {
      preview.clear();
      await setOpenApiKeyStatus(id, keyType, enabled);
      await Promise.all([loadMaterialSummary(), loadMaterialLogs(), loadData()]);
      ElMessage.success(t('common.success'));
    } catch (error: unknown) {
      showSecretActionError(error);
    } finally {
      materialActionLoading[loadingKey] = false;
    }
  }

  function materialActionKey(action: 'view' | 'copy' | 'download' | 'status', keyType: OpenApiKeyType) {
    return `${action}:${keyType}`;
  }

  function isMaterialActionLoading(action: 'view' | 'copy' | 'download' | 'status', keyType?: OpenApiKeyType) {
    return keyType ? materialActionLoading[materialActionKey(action, keyType)] === true : false;
  }

  function lifecycleText(group: 'onboarding' | 'review', status?: string) {
    if (!status) return '-';
    const key = `merchant.info.lifecycle.${group}.${status}`;
    const translated = t(key);
    return translated === key ? status : translated;
  }

  function onboardingStatusType(status?: string) {
    if (status === 'ACTIVE') return 'success';
    if (status === 'REJECTED') return 'danger';
    if (status === 'PENDING_REVIEW' || status === 'SUPPLEMENT_REQUIRED') return 'warning';
    return 'primary';
  }

  function reviewStatusType(status?: string) {
    if (status === 'PASSED') return 'success';
    if (status === 'REJECTED') return 'danger';
    if (status === 'PENDING' || status === 'SUPPLEMENT') return 'warning';
    return 'info';
  }

  function statusText(status: number) {
    return status === 1
      ? t('merchant.info.statusNormal')
      : status === 2
        ? t('merchant.info.statusFrozen')
        : t('merchant.info.statusClosed');
  }
  function statusType(status: number) {
    return status === 1 ? 'success' : status === 2 ? 'warning' : 'danger';
  }
  function riskText(level: number) {
    return level === 1
      ? t('merchant.info.riskLow')
      : level === 3
        ? t('merchant.info.riskHigh')
        : t('merchant.info.riskNormal');
  }
  function riskType(level: number) {
    return level === 1 ? 'success' : level === 3 ? 'danger' : 'warning';
  }

  function keyStateText(key?: MerchantKeySummary) {
    return key ? t('merchant.info.configured') : t('merchant.info.notConfigured');
  }

  function shortFingerprint(value?: string) {
    if (!value) return '-';
    return value.length > 12 ? `${value.slice(0, 6)}...${value.slice(-6)}` : value;
  }

  function keySummaryText(key?: MerchantKeySummary) {
    if (!key) return t('merchant.info.notConfigured');
    return `${key.algorithm || '-'} / ${key.keySize || '-'} / ${key.fingerprint || '-'}`;
  }

  function keyTitle(item: MerchantKeyMaterial) {
    if (item.keyType === 'MERCHANT_JWT') return 'merchantKey';
    if (item.keyType === 'PLATFORM_REQUEST_PAYLOAD_RSA') return 'platformPayloadKey';
    if (item.keyType === 'MERCHANT_RESPONSE_PAYLOAD_RSA') return 'merchantResponseKey';
    return item.keyName || item.keyType;
  }

  function publicKeyTitle(item: MerchantKeyMaterial) {
    return item.keyType === 'PLATFORM_REQUEST_PAYLOAD_RSA'
      ? 'platformPublicKeyX509Base64'
      : 'merchantResponsePublicKeyX509Base64';
  }

  function publicKeyHelp(item: MerchantKeyMaterial) {
    return item.keyType === 'PLATFORM_REQUEST_PAYLOAD_RSA'
      ? t('merchant.info.platformPublicKeyHelp')
      : t('merchant.info.responsePublicKeyHelp');
  }

  function materialKeyType(item: MerchantKeyMaterial): OpenApiKeyType | undefined {
    return item === currentJwt.value && item.stored === true ? 'JWT_KEY' : undefined;
  }

  function privateMaterialKeyType(item: MerchantKeyMaterial): OpenApiKeyType | undefined {
    if (item.keyType === 'MERCHANT_RESPONSE_PAYLOAD_RSA') return 'MERCHANT_RESPONSE_PRIVATE_KEY';
    return undefined;
  }

  function publicMaterialKeyType(item: MerchantKeyMaterial): OpenApiKeyType | undefined {
    if (item.keyType === 'PLATFORM_REQUEST_PAYLOAD_RSA') return 'PLATFORM_PUBLIC_KEY';
    if (item.keyType === 'MERCHANT_RESPONSE_PAYLOAD_RSA') return 'MERCHANT_RESPONSE_PUBLIC_KEY';
    return undefined;
  }

  function canExportPrivateMaterial(item: MerchantKeyMaterial) {
    if (!privateMaterialKeyType(item)) return false;
    if (item.keyType === 'MERCHANT_RESPONSE_PAYLOAD_RSA' && item.stored !== true) return false;
    return canCopyPrivateMaterial || canDownloadPrivateMaterial;
  }

  function isSensitiveExportType(keyType: OpenApiKeyType) {
    return (
      keyType === 'JWT_KEY' ||
      keyType === 'MERCHANT_RESPONSE_PRIVATE_KEY' ||
      keyType === 'MERCHANT_CONFIG' ||
      keyType === 'MERCHANT_CONFIG_TEXT' ||
      keyType === 'SDK_KIT'
    );
  }

  function businessTypeText(type?: number) {
    if (type === 1) return t('dashboard.operationCreate');
    if (type === 2) return t('dashboard.operationUpdate');
    if (type === 3) return t('dashboard.operationDelete');
    if (type === 4) return t('dashboard.operationQuery');
    if (type === 5) return t('dashboard.operationExport');
    if (type === 6) return t('dashboard.operationAudit');
    if (type === 7) return t('dashboard.operationFreeze');
    if (type === 8) return t('dashboard.operationUnfreeze');
    return t('dashboard.operationUnknown');
  }
</script>

<style scoped>
  .merchant-info-page .key-status-line {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    line-height: 22px;
    white-space: nowrap;
  }

  .merchant-row-actions {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    white-space: nowrap;
  }

  .merchant-row-actions :deep(.el-button) {
    margin-left: 0;
  }

  .merchant-info-page .key-status-line span {
    width: 32px;
    color: #606266;
  }

  .merchant-info-page .key-status-line em {
    max-width: 92px;
    overflow: hidden;
    color: #909399;
    font-style: normal;
    text-overflow: ellipsis;
  }

  .material-actions {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }

  .material-actions :deep(.el-button) {
    width: 100%;
    min-width: 0;
    margin-left: 0;
  }

  @media (max-width: 720px) {
    .material-actions {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .mb16 {
    margin-bottom: 16px;
  }

  .mb12 {
    margin-bottom: 12px;
  }

  .secret-preview-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .secret-preview {
    border: 1px solid #e5e7eb;
    border-radius: 4px;
    padding: 12px;
    background: #fff;
  }

  .secret-preview__header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
  }

  .secret-preview__header strong {
    display: block;
    color: #303133;
    font-size: 13px;
    line-height: 20px;
  }

  .secret-preview__header p {
    margin: 2px 0 0;
    color: #909399;
    font-size: 12px;
    line-height: 18px;
  }

  .secret-preview__actions {
    display: flex;
    flex-shrink: 0;
    gap: 6px;
  }

  .secret-preview__header.compact {
    margin-top: 8px;
  }

  .key-value-block + .key-value-block {
    margin-top: 12px;
  }

  .drawer-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }

  .material-log-section {
    margin-top: 12px;
  }

  .section-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;
  }

  .section-title span {
    color: #303133;
    font-size: 14px;
    font-weight: 600;
  }

  .pagination-container.compact {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }

  .viewed-material-input :deep(.el-textarea__inner) {
    font-family:
      ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
    line-height: 1.6;
  }
</style>
