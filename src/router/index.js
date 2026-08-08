import { createRouter, createWebHistory } from 'vue-router'
import { isAuthenticated } from '@/services/auth'
import About from '@/views/About.vue'
import Home from '@/views/Home.vue'
import Member from '@/views/Member.vue'
import MedicineList from '@/views/Medicine/List.vue'
import MedicineView from '@/views/Medicine/View.vue'
import MedicineAdd from '@/views/Medicine/Add.vue'
import MedicineEdit from '@/views/Medicine/Edit.vue'
import PatientList from '@/views/Patient/List.vue'
import PatientView from '@/views/Patient/View.vue'
import PatientAdd from '@/views/Patient/Add.vue'
import PatientEdit from '@/views/Patient/Edit.vue'
import NotFoundPage from '@/views/NotFoundPage.vue'

const routes = [
  {
    path: '/',
    component: Home,
    name: 'login',
    meta: { guest: true },
  },
  {
    path: '/about',
    component: About,
    name: 'about',
  },
  {
    path: '/member/',
    component: Member,
    name: 'member',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/medicines/',
    component: MedicineList,
    name: 'md-list',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/medicines/:mid/view',
    component: MedicineView,
    name: 'md-view',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/medicines/add',
    component: MedicineAdd,
    name: 'md-add',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/medicines/:mid/edit',
    component: MedicineEdit,
    name: 'md-edit',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/patient/',
    component: PatientList,
    name: 'pt-list',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/patient/:pid/view',
    component: PatientView,
    name: 'pt-view',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/patient/add',
    component: PatientAdd,
    name: 'pt-add',
    meta: { requiresAuth: true },
  },
  {
    path: '/member/patient/:pid/edit',
    component: PatientEdit,
    name: 'pt-edit',
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    component: NotFoundPage,
    name: 'not-found',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  const loggedIn = isAuthenticated()

  if (to.meta.requiresAuth && !loggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guest && loggedIn && to.name === 'login') {
    return { name: 'member' }
  }

  return true
})

export default router
