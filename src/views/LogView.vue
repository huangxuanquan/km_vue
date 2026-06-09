<template>
  <section>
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
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="createdAt" label="时间" width="170">
        <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column prop="action" label="动作" width="160" />
      <el-table-column prop="keyCode" label="卡密" min-width="190" />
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
  page: 1,
  pageSize: 20,
});

function formatTime(value) {
  return value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "-";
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
