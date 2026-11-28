import { createRouter, createWebHashHistory } from 'vue-router';
import LoginView from './views/LoginView.vue';
import AdminLayout from './views/AdminLayout.vue';
import LicenseView from './views/LicenseView.vue';
import PcLicenseView from './views/PcLicenseView.vue';
import LogView from './views/LogView.vue';

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/login', component: LoginView },
    {
      path: '/',
      component: AdminLayout,
      children: [
        { path: '', redirect: '/licenses' },
        { path: 'licenses', component: LicenseView },
        { path: 'pc-licenses', component: PcLicenseView },
        { path: 'logs', component: LogView }
      ]
    }
  ]
});

router.beforeEach((to) => {
  const token = localStorage.getItem('km_token');
  if (to.path !== '/login' && !token) {
    return '/login';
  }
  if (to.path === '/login' && token) {
    return '/licenses';
  }
  return true;
});

export default router;
