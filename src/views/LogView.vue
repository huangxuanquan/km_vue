<template>
  <section class="page-section">
    <div class="content-panel">
      <div class="panel-heading">
        <div>
          <h2>活动记录</h2>
          <p>追踪每一次授权验证、设备绑定与管理操作</p>
        </div>
        <span class="record-count">{{ total }} 条记录</span>
      </div>
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="query.keyword"
          clearable
          placeholder="搜索卡密、设备、说明"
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
          <el-option label="通用卡密" value="common" />
          <el-option label="抖音" value="douyin" />
          <el-option label="微信" value="wechat" />
        </el-select>
        <el-button class="icon-action" :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="rows">
      <el-table-column prop="createdAt" label="时间" width="170">
        <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="categoryTagType(row.category)" effect="light" round>
            {{ categoryText(row.category) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="action" label="动作" width="160">
        <template #default="{ row }">
          <span class="action-pill">{{ actionText(row.action) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="keyCode" label="卡密" min-width="200">
        <template #default="{ row }">
          <span class="license-code">{{ row.keyCode || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="deviceId"
        label="设备"
        min-width="180"
        show-overflow-tooltip
      />
      <el-table-column
        prop="message"
        label="说明"
        min-width="220"
        show-overflow-tooltip
      />
      <el-table-column prop="ip" label="IP" width="140" />
    </el-table>

    <div class="pagination-row">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @size-change="load"
        @current-change="load"
      />
    </div>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { Refresh, Search } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import api from "../api";

const loading = ref(false);
const rows = ref([]);
const total = ref(0);
const query = reactive({
  keyword: "",
  category: "",
  page: 1,
  pageSize: 20,
});

const categoryLabels = {
  douyin: "抖音",
  wechat: "微信",
};

function categoryText(value) {
  return categoryLabels[value] || "通用";
}

function categoryTagType(value) {
  if (value === "douyin") return "danger";
  if (value === "wechat") return "success";
  return "info";
}

function resetAndLoad() {
  query.page = 1;
  load();
}

function formatTime(value) {
  return value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-";
}

const actionLabels = {
  admin_create: "创建卡密",
  admin_update: "编辑卡密",
  admin_enable: "启用卡密",
  admin_disable: "禁用卡密",
  admin_unbind: "解绑设备",
  admin_delete: "删除卡密",
  app_verify_success: "验证成功",
  app_verify_fail: "验证失败",
  weiyan_login_success: "登录成功",
  weiyan_login_fail: "登录失败",
};

function actionText(value) {
  return actionLabels[value] || value;
}

async function load() {
  loading.value = true;
  try {
    const res = await api.get("/admin/licenses/logs", { params: query });
    rows.value = res.data.list;
    total.value = res.data.total;
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.type-select {
  width: 120px;
}
</style>
