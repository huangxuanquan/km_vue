<template>
  <el-container class="admin-shell">
    <el-aside
      :width="collapsed ? '72px' : '232px'"
      class="admin-aside"
      :class="{ 'is-collapsed': collapsed }"
    >
      <div class="brand">
        <div class="brand-main">
          <span class="brand-mark"><Key /></span>
          <span v-show="!collapsed" class="brand-copy">
            <strong>KEYMATE</strong>
            <small>License Console</small>
          </span>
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
            <span>卡密管理</span>
          </el-menu-item>
        </el-tooltip>
        <el-tooltip :disabled="!collapsed" content="PC卡密管理" placement="right">
          <el-menu-item index="/pc-licenses">
            <el-icon><PriceTag /></el-icon>
            <span>PC卡密管理</span>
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
        <div class="header-heading">
          <div class="header-title">{{ title }}</div>
          <div class="header-subtitle">{{ subtitle }}</div>
        </div>
        <div class="header-actions">
          <div class="admin-profile">
            <span class="admin-avatar">{{ adminInitial }}</span>
            <span class="admin-name">{{ admin?.username || "admin" }}</span>
          </div>
          <el-button class="logout-button" text :icon="SwitchButton" @click="logout">退出</el-button>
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
  Key,
  PriceTag,
  SwitchButton,
  Tickets,
} from "@element-plus/icons-vue";

const route = useRoute();
const router = useRouter();
const collapsed = ref(false);
const admin = JSON.parse(localStorage.getItem("km_admin") || "{}");

const title = computed(() => {
  if (route.path.startsWith("/logs")) return "操作日志";
  if (route.path.startsWith("/pc-licenses")) return "PC卡密管理";
  return "卡密管理";
});

const subtitle = computed(() => {
  if (route.path.startsWith("/logs")) return "查看验证、绑定与后台操作记录";
  if (route.path.startsWith("/pc-licenses"))
    return "管理抖音 / 微信客户端专用授权";
  return "创建、分发并管理应用授权";
});

const adminInitial = computed(() => String(admin?.username || "A").slice(0, 1).toUpperCase());

function toggleCollapsed() {
  collapsed.value = !collapsed.value;
}

function logout() {
  localStorage.removeItem("km_token");
  localStorage.removeItem("km_admin");
  router.push("/login");
}
</script>
