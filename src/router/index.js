import Vue from 'vue'
import VueRouter from 'vue-router'
import About from '../views/About.vue'
import Home from '../views/Home.vue'
import Member from '../views/Member.vue'
import MedicineList from '../views/Medicine/List.vue'
import MedicineView from '../views/Medicine/View.vue'
import MedicineAdd from '../views/Medicine/Add'
import MedicineEdit from '../views/Medicine/Edit'

Vue.use(VueRouter)

const routes= [
  { path: "/", component: Home },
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
  /*{
    path: "/medicines/:mid/delete",
    component: invoiceDelete,
    name: "md-delete",
  },*/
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
