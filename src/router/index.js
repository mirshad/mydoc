import Vue from 'vue'
import VueRouter from 'vue-router'
import About from '../views/About.vue'
import Home from '../views/Home.vue'
import Member from '../views/Member.vue'
import MedicineList from '../views/Medicine/List.vue'
import MedicineView from '../views/Medicine/View.vue'
import MedicineAdd from '../views/Medicine/Add'
import MedicineEdit from '../views/Medicine/Edit'

import PatientList from '../views/Patient/List.vue'
import PatientView from '../views/Patient/View.vue'
import PatientAdd from '../views/Patient/Add'
import PatientEdit from '../views/Patient/Edit'
import NotFoundPage from  '../views/NotFoundPage.vue'

Vue.use(VueRouter)

const routes= [
  { path: "/", component: Home, name: 'login' },
  { path: "/about", component: About },
  { path: "/member/", component: Member, name: 'member' },
  { path: "/member/medicines/", component: MedicineList, name: "md-list" },
  { path: "/member/medicines/:mid/view", component: MedicineView, name: "md-view" },
  { path: "/member/medicines/add", component: MedicineAdd, name: "md-add" },
  {
    path: "/member/medicines/:mid/edit",
    component: MedicineEdit,
    name: "md-edit",
  },
  { path: "/member/patient/", component: PatientList, name: "pt-list" },
  { path: "/member/patient/:pid/view", component: PatientView, name: "pt-view" },
  { path: "/member/patient/add", component: PatientAdd, name: "pt-add" },
  {
    path: "/member/patient/:pid/edit",
    component: PatientEdit,
    name: "pt-edit",
  },
  {
    path: "*",
    component: NotFoundPage
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
});

/*router.beforeResolve((to, from, next) => {
  if (to.name) {
      
  }
  next()
});

router.afterEach(() => {
  
});*/



export default router
