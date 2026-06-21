<template>
  <el-container class="admin-shell">
    <el-aside
      :width="collapsed ? '72px' : '232px'"
      class="admin-aside"
      :class="{ 'is-collapsed': collapsed }"
    >
      <div class="brand">
        <div class="brand-main">
          <span class="brand-mark">弃</span>
          <span v-show="!collapsed" class="brand-text">遗弃后台管理系统</span>
        </div>
        <el-button
          class="collapse-button"
          text
          :icon="collapsed ? Expand : Fold"
          @click="toggleCollapsed"
        />
      </div>

      <el-menu
        router
        :collapse="collapsed"
        :default-active="$route.path"
        class="side-menu"
      >
        <el-tooltip :disabled="!collapsed" content="卡密管理" placement="right">
          <el-menu-item index="/licenses">
            <el-icon><Tickets /></el-icon>
            <span>卡密管理1</span>
          </el-menu-item>
        </el-tooltip>
        <el-tooltip :disabled="!collapsed" content="操作日志" placement="right">
          <el-menu-item index="/logs">
            <el-icon><Document /></el-icon>
            <span>操作日志</span>
          </el-menu-item>
        </el-tooltip>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="admin-header">
        <div class="header-title">{{ title }}</div>
        <div class="header-actions">
          <span class="admin-name">{{ admin?.username || "admin" }}</span>
          <el-button :icon="SwitchButton" @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  Document,
  Expand,
  Fold,
  SwitchButton,
  Tickets,
} from "@element-plus/icons-vue";

const route = useRoute();
const router = useRouter();
const collapsed = ref(false);
const admin = JSON.parse(localStorage.getItem("km_admin") || "{}");

const title = computed(() => {
  if (route.path.startsWith("/logs")) return "操作日志";
  return "卡密管理";
});

function toggleCollapsed() {
  collapsed.value = !collapsed.value;
}

function logout() {
  localStorage.removeItem("km_token");
  localStorage.removeItem("km_admin");
  router.push("/login");
}
</script>
