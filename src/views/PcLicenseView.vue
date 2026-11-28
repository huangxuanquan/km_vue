<template>
  <section class="page-section">
    <div class="page-summary">
      <div class="summary-card summary-card--primary">
        <span class="summary-card__label">PC 卡密总数</span>
        <strong>{{ total }}</strong>
        <span class="summary-card__hint">当前筛选条件下的记录</span>
      </div>
      <div class="summary-card">
        <span class="summary-card__label">抖音</span>
        <strong>{{ categoryStats.douyin }}</strong>
        <span class="summary-card__hint">抖音类型卡密</span>
      </div>
      <div class="summary-card">
        <span class="summary-card__label">微信</span>
        <strong>{{ categoryStats.wechat }}</strong>
        <span class="summary-card__hint">微信类型卡密</span>
      </div>
      <div class="summary-card">
        <span class="summary-card__label">本页已绑定</span>
        <strong>{{ pageStats.bound }}</strong>
        <span class="summary-card__hint">正在使用的设备</span>
      </div>
    </div>

    <div class="content-panel">
      <div class="panel-heading">
        <div>
          <h2>PC 授权列表</h2>
          <p>管理抖音 / 微信卡密的状态、有效时间与绑定设备</p>
        </div>
        <el-button type="primary" :icon="Plus" @click="openCreate"
          >创建卡密</el-button
        >
      </div>
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="query.keyword"
            clearable
            placeholder="搜索卡密、设备、备注"
            :prefix-icon="Search"
            class="search-input"
            @keyup.enter="load"
            @clear="load"
          />
          <el-select
            v-model="query.category"
            clearable
            placeholder="类型"
            class="type-select"
            @change="resetAndLoad"
          >
            <el-option label="抖音" value="douyin" />
            <el-option label="微信" value="wechat" />
          </el-select>
          <el-select
            v-model="query.status"
            clearable
            placeholder="状态"
            class="status-select"
            @change="resetAndLoad"
          >
            <el-option label="未绑定" value="unused" />
            <el-option label="已绑定" value="bound" />
            <el-option label="已过期" value="expired" />
            <el-option label="已禁用" value="disabled" />
          </el-select>
          <el-button class="icon-action" :icon="Refresh" @click="load"
            >刷新</el-button
          >
        </div>
      </div>

      <el-table v-loading="loading" :data="rows">
        <el-table-column prop="keyCode" label="卡密" min-width="210">
          <template #default="{ row }">
            <span class="license-code">{{ row.keyCode }}</span>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.category === 'douyin' ? 'danger' : 'success'"
              effect="light"
              round
            >
              {{ categoryText(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="displayStatus(row).type" effect="light" round>
              {{ displayStatus(row).label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="durationType" label="有效时长" width="110">
          <template #default="{ row }">{{ durationText(row) }}</template>
        </el-table-column>
        <el-table-column prop="expiresAt" label="实际到期时间" min-width="220">
          <template #default="{ row }">
            <div v-if="!row.boundAt" class="timing-cell timing-cell--pending">
              <span class="timing-cell__primary">尚未产生实际到期时间</span>
              <span class="timing-cell__secondary"
                >首次绑定时间 + {{ durationText(row) }}</span
              >
            </div>
            <div v-else class="timing-cell">
              <span class="timing-cell__primary"
                >到期：{{ formatTime(row.expiresAt) }}</span
              >
              <span class="timing-cell__secondary"
                >首次绑定：{{ formatTime(row.boundAt) }}</span
              >
              <span
                class="timing-cell__remaining"
                :class="{ 'timing-cell__remaining--expired': isExpired(row) }"
              >
                {{ remainingText(row) }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="boundDeviceId" label="绑定设备" min-width="190">
          <template #default="{ row }">
            <el-text v-if="row.boundDeviceId" truncated>{{
              row.boundDeviceId
            }}</el-text>
            <span
              v-else-if="row.boundAt"
              class="device-state device-state--unbound"
              >已解绑，计时继续</span
            >
            <span v-else class="device-state">等待首次绑定</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="note"
          label="备注"
          min-width="150"
          show-overflow-tooltip
        />
        <el-table-column label="操作" width="252" align="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button size="small" text :icon="Edit" @click="openEdit(row)"
                >编辑</el-button
              >
              <el-button
                size="small"
                text
                :type="row.status === 'disabled' ? 'success' : 'warning'"
                @click="toggleStatus(row)"
              >
                {{ row.status === "disabled" ? "启用" : "禁用" }}
              </el-button>
              <el-button
                size="small"
                text
                :disabled="!row.boundDeviceId"
                @click="unbind(row)"
                >解绑</el-button
              >
              <el-button
                size="small"
                text
                type="danger"
                :icon="Delete"
                @click="remove(row)"
                >删除</el-button
              >
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-row">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next"
          @size-change="load"
          @current-change="load"
        />
      </div>
    </div>

    <el-dialog
      v-model="dialog.visible"
      :title="dialog.mode === 'create' ? '新增 PC 卡密' : '编辑 PC 卡密'"
      width="560px"
    >
      <el-form ref="formRef" :model="form" label-width="92px">
        <el-form-item label="类型">
          <el-radio-group v-model="form.category">
            <el-radio-button label="douyin">抖音</el-radio-button>
            <el-radio-button label="wechat">微信</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="dialog.mode === 'create'" label="生成方式">
          <el-radio-group v-model="form.generateMode">
            <el-radio-button label="auto">自动生成</el-radio-button>
            <el-radio-button label="manual">手动输入</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="dialog.mode === 'create' && form.generateMode === 'manual'"
          label="卡密"
        >
          <el-input
            v-model="form.keyCode"
            placeholder="例如 ABCDE-12345-FGHIJ"
          />
        </el-form-item>
        <el-form-item
          v-if="dialog.mode === 'create' && form.generateMode === 'auto'"
          label="数量"
        >
          <el-input-number v-model="form.count" :min="1" :max="200" />
        </el-form-item>
        <el-form-item label="有效时长">
          <el-select
            v-model="form.durationType"
            class="full-width"
            @change="handleDurationChange"
          >
            <el-option label="1小时" value="1h" />
            <el-option label="1天" value="1d" />
            <el-option label="1周" value="1w" />
            <el-option label="半个月" value="15d" />
            <el-option label="1个月" value="1m" />
            <el-option label="永久（99年）" value="permanent" />
            <el-option
              v-if="form.durationType === 'custom'"
              label="自定义"
              value="custom"
            />
          </el-select>
          <div v-if="dialog.mode === 'create'" class="form-tip">
            卡密创建后不会立即消耗有效期，用户首次绑定设备时才开始计时。
          </div>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="form.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
        <el-form-item v-if="dialog.mode === 'edit'" label="实际到期">
          <el-date-picker
            v-model="form.expiresAt"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            class="full-width"
            :disabled="!form.startsAt"
            :placeholder="
              form.startsAt ? '请选择到期时间' : '首次绑定后自动生成'
            "
            @change="handleExpiresAtChange"
          />
        </el-form-item>
        <el-form-item v-if="dialog.mode === 'edit'" label="说明">
          <el-alert type="info" :closable="false" show-icon>
            <template #title>
              {{
                form.startsAt
                  ? `实际到期时间由首次绑定时间加有效时长计算；解绑不会暂停或重置。`
                  : `当前没有实际到期时间，首次绑定时将按所选有效时长自动生成。`
              }}
            </template>
          </el-alert>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.note"
            type="textarea"
            :rows="3"
            placeholder="可填写渠道、用途、购买人等"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save"
          >保存</el-button
        >
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Delete, Edit, Plus, Refresh, Search } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import api from "../api";

const loading = ref(false);
const saving = ref(false);
const rows = ref([]);
const total = ref(0);
const categoryStats = reactive({ douyin: 0, wechat: 0 });
const now = ref(Date.now());
let clockTimer;

const query = reactive({
  keyword: "",
  status: "",
  category: "",
  page: 1,
  pageSize: 10,
});

const dialog = reactive({
  visible: false,
  mode: "create",
  currentId: "",
});

const form = reactive({
  category: "douyin",
  generateMode: "auto",
  keyCode: "",
  count: 1,
  durationType: "permanent",
  enabled: true,
  startsAt: "",
  expiresAt: "",
  durationChanged: false,
  expiresAtChanged: false,
  note: "",
});

const durationSeconds = {
  "1h": 60 * 60,
  "1d": 24 * 60 * 60,
  "1w": 7 * 24 * 60 * 60,
  "15d": 15 * 24 * 60 * 60,
  "1m": 30 * 24 * 60 * 60,
  permanent: 99 * 365 * 24 * 60 * 60,
};

const statusMap = {
  unused: { label: "待激活", type: "info" },
  bound: { label: "已绑定", type: "success" },
  expired: { label: "已过期", type: "danger" },
  disabled: { label: "已禁用", type: "warning" },
  deleted: { label: "已删除", type: "danger" },
};

const categoryLabels = {
  douyin: "抖音",
  wechat: "微信",
};

function categoryText(value) {
  return categoryLabels[value] || "未分类";
}

function displayStatus(row) {
  if (
    !row.boundAt &&
    row.runtimeStatus !== "disabled" &&
    row.runtimeStatus !== "deleted"
  ) {
    return statusMap.unused;
  }
  if (
    row.runtimeStatus !== "disabled" &&
    row.runtimeStatus !== "deleted" &&
    isExpired(row)
  ) {
    return statusMap.expired;
  }
  if (row.runtimeStatus === "unused" && row.boundAt) {
    return { label: "已解绑", type: "warning" };
  }
  return (
    statusMap[row.runtimeStatus] || { label: row.runtimeStatus, type: "info" }
  );
}

const durationLabels = {
  "1h": "1小时",
  "1d": "1天",
  "1w": "1周",
  "15d": "半个月",
  "1m": "1个月",
  permanent: "永久",
  custom: "自定义",
};

function formatTime(value) {
  return value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-";
}

function durationText(row) {
  return durationLabels[row.durationType] || `${row.durationSeconds}秒`;
}

function isExpired(row) {
  return Boolean(row.expiresAt && now.value >= dayjs(row.expiresAt).valueOf());
}

function remainingText(row) {
  if (!row.expiresAt) return "";
  if (row.isPermanent) return "长期有效";

  const remainingSeconds = Math.floor(
    (dayjs(row.expiresAt).valueOf() - now.value) / 1000
  );
  if (remainingSeconds <= 0) return "已到期";

  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  if (days > 0) return `剩余 ${days}天 ${hours}小时 ${minutes}分`;
  if (hours > 0) return `剩余 ${hours}小时 ${minutes}分 ${seconds}秒`;
  return `剩余 ${minutes}分 ${seconds}秒`;
}

function getCustomSeconds() {
  const base = form.startsAt ? dayjs(form.startsAt) : dayjs();
  const end = form.expiresAt ? dayjs(form.expiresAt) : base;
  return Math.max(end.diff(base, "second"), 1);
}

function handleDurationChange(value) {
  if (dialog.mode !== "edit" || value === "custom") return;
  const base = form.startsAt ? dayjs(form.startsAt) : dayjs();
  form.expiresAt = base
    .add(durationSeconds[value], "second")
    .format("YYYY-MM-DD HH:mm:ss");
  form.durationChanged = true;
  form.expiresAtChanged = false;
}

function handleExpiresAtChange() {
  if (dialog.mode !== "edit") return;
  form.expiresAtChanged = true;
  form.durationChanged = false;
  form.durationType = "custom";
}

function resetAndLoad() {
  query.page = 1;
  load();
}

async function load() {
  loading.value = true;
  try {
    const res = await api.get("/admin/pc-licenses", { params: query });
    rows.value = res.data.list;
    total.value = res.data.total;
    const stats = res.data.categoryStats || {};
    categoryStats.douyin = Number(stats.douyin || 0);
    categoryStats.wechat = Number(stats.wechat || 0);
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  Object.assign(form, {
    category: query.category || "douyin",
    generateMode: "auto",
    keyCode: "",
    count: 1,
    durationType: "permanent",
    enabled: true,
    startsAt: "",
    expiresAt: "",
    durationChanged: false,
    expiresAtChanged: false,
    note: "",
  });
}

function openCreate() {
  resetForm();
  dialog.mode = "create";
  dialog.currentId = "";
  dialog.visible = true;
}

function openEdit(row) {
  resetForm();
  dialog.mode = "edit";
  dialog.currentId = row.id;
  form.category = row.category || "douyin";
  form.durationType = row.durationType || "custom";
  form.enabled = row.status !== "disabled";
  form.startsAt = row.startsAt;
  form.expiresAt = formatTime(row.expiresAt);
  form.note = row.note || "";
  dialog.visible = true;
}

async function save() {
  saving.value = true;
  try {
    const payload = {
      status: form.enabled ? "enabled" : "disabled",
      note: form.note,
      category: form.category,
    };

    if (dialog.mode === "create") {
      await api.post("/admin/pc-licenses", {
        ...payload,
        durationType: form.durationType,
        keyCode: form.generateMode === "manual" ? form.keyCode : "",
        count: form.generateMode === "auto" ? form.count : 1,
      });
      ElMessage.success("卡密已创建");
    } else {
      if (form.durationChanged) {
        payload.durationType = form.durationType;
      }
      if (form.expiresAtChanged) {
        payload.durationType = "custom";
        payload.customSeconds = getCustomSeconds();
        payload.expiresAt = form.expiresAt;
      }
      await api.put(`/admin/pc-licenses/${dialog.currentId}`, payload);
      ElMessage.success("卡密已更新");
    }

    dialog.visible = false;
    load();
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    saving.value = false;
  }
}

async function toggleStatus(row) {
  const next = row.status === "disabled" ? "enable" : "disable";
  await api.patch(`/admin/pc-licenses/${row.id}/${next}`);
  ElMessage.success(next === "enable" ? "已启用" : "已禁用");
  load();
}

async function unbind(row) {
  await ElMessageBox.confirm(
    `确定解绑卡密 ${row.keyCode} 的设备吗？解绑后有效期仍会继续倒计时。`,
    "解绑设备",
    { type: "warning", confirmButtonText: "确认解绑" }
  );
  await api.patch(`/admin/pc-licenses/${row.id}/unbind`);
  ElMessage.success("已解绑");
  load();
}

async function remove(row) {
  await ElMessageBox.confirm(`确定删除卡密 ${row.keyCode} 吗？`, "删除卡密", {
    type: "warning",
  });
  await api.delete(`/admin/pc-licenses/${row.id}`);
  ElMessage.success("已删除");
  load();
}

onMounted(() => {
  load();
  clockTimer = window.setInterval(() => {
    now.value = Date.now();
  }, 1000);
});

const pageStats = computed(() => ({
  bound: rows.value.filter((row) => displayStatus(row).label === "已绑定")
    .length,
}));

onBeforeUnmount(() => {
  window.clearInterval(clockTimer);
});
</script>

<style scoped>
.timing-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
  line-height: 1.35;
}

.timing-cell__primary {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.timing-cell__secondary,
.device-state,
.form-tip {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.timing-cell__remaining {
  color: var(--el-color-success);
  font-size: 12px;
  font-weight: 500;
}

.timing-cell__remaining--expired {
  color: var(--el-color-danger);
}

.timing-cell--pending .timing-cell__primary {
  color: var(--el-color-primary);
}

.device-state--unbound {
  color: var(--el-color-warning);
}

.form-tip {
  margin-top: 7px;
  line-height: 1.5;
}

.type-select {
  width: 110px;
}
</style>
