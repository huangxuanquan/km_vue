<template>
  <main class="login-page">
    <section class="login-panel">
      <div class="login-brand">
        <div class="login-logo">
          <el-icon><Key /></el-icon>
        </div>
        <h1>遗弃后台管理系统</h1>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large" class="login-form" @keyup.enter="submit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="管理员账号" :prefix-icon="User" />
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
        <el-button type="primary" size="large" class="login-button" :loading="loading" @click="submit">
          登录
        </el-button>
      </el-form>
    </section>
  </main>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Key, Lock, User } from '@element-plus/icons-vue';
import api from '../api';

const router = useRouter();
const formRef = ref();
const loading = ref(false);

const form = reactive({
  username: '',
  password: ''
});

const rules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }]
};

async function submit() {
  await formRef.value.validate();
  loading.value = true;
  try {
    const res = await api.post('/admin/login', form);
    localStorage.setItem('km_token', res.data.token);
    localStorage.setItem('km_admin', JSON.stringify(res.data.admin));
    ElMessage.success('登录成功');
    router.push('/licenses');
  } catch (error) {
    ElMessage.error(error.message);
  } finally {
    loading.value = false;
  }
}
</script>
