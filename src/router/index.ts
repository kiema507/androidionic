import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue'
import Menu from '@/views/Menu.vue';
import card from '@/views/card.vue';
import compagnie from '@/views/compagnie.vue';
import trajet from '@/views/trajet.vue';
import reservation from '@/views/reservation.vue';
import Inscription from '@/views/Inscription.vue';
import Reset from '@/views/Reset.vue';
import Ticket from '@/views/Ticket.vue';

import promo from '@/views/promo.vue';
import Modifierprofil from '@/views/Modifierprofil.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage
  },
  {
    path:'/inscription',
    name:'Inscription',
    component:Inscription
  },
  {
    path:'/reset_password',
    name:'ResetPage',
    component:Reset
  },
 {
    path: '/tabs',
    component: Menu,  // Composant parent qui contient IonTabs
    children: [
      { path: 'card', component: card },
      { path: 'compagnie', component: compagnie },
      { path: 'trajet', component: trajet },//
      { path: 'reservation', component: reservation },
      { path:'promo',component:promo},//
      {path:'ticket',component:Ticket}
    ]
  },
  {
    path:'/profile',
    name:'modif.index',
    component:Modifierprofil
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
