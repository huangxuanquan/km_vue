<template>
  <main class="login-page">
    <div class="login-intro">
      <div class="login-intro__eyebrow">KEYMATE CONSOLE</div>
      <h2>让授权管理<br />清晰而可靠。</h2>
      <p>从创建卡密到设备绑定，在一个安静、专注的工作台里完成。</p>
      <div class="login-intro__meta">
        <span>安全验证</span>
        <span>设备绑定</span>
        <span>实时记录</span>
      </div>
    </div>
    <section class="login-panel">
      <div class="login-brand">
        <div class="login-logo">
          <el-icon><Key /></el-icon>
        </div>
        <div>
          <span>欢迎回来</span>
          <h1>登录管理后台</h1>
        </div>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        size="large"
        class="login-form"
        @keyup.enter="submit"
      >
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="管理员账号"
            :prefix-icon="User"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            placeholder="登录密码"
            type="password"
            show-password
            :prefix-icon="Lock"
          />
        </el-form-item>
        <el-button
          type="primary"
          size="large"
          class="login-button"
          :loading="loading"
          @click="submit"
        >
          登录工作台
        </el-button>
        <el-button
          type="primary"
          size="large"
          class="login-button"
          @click="handleJump"
        >
          跳转
        </el-button>
      </el-form>
      <p class="login-footnote">仅限授权管理员访问</p>
    </section>
  </main>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { Key, Lock, User } from "@element-plus/icons-vue";
import api from "../api";

const router = useRouter();
const formRef = ref();
const loading = ref(false);

const form = reactive({
  username: "",
  password: "",
});

const rules = {
  username: [{ required: true, message: "请输入管理员账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入登录密码", trigger: "blur" }],
};

async function submit() {
  await formRef.value.validate();
  loading.value = true;
  try {
    const res = await api.post("/admin/login", form);
    localStorage.setItem("km_token", res.data.token);
    localStorage.setItem("km_admin", JSON.stringify(res.data.admin));
    ElMessage.success("登录成功");
    router.push("/licenses");
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    loading.value = false;
  }
}
function handleJump() {
  window.open(
    "alipays://platformapi/startapp?appId=20000067&url=https://qr.95516.com/14293300/D0625a5196c3e7c134d37da947fc5f3c956eb395e6955b0d79ccf1e61a9c63d225e",
    "_blank"
  );
}
</script>
