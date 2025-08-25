<template>
  <ion-page>
    <ion-header class="ion-text-center">
      <ion-toolbar class="background">
        <ion-title>✨ Promotions & Publicité ✨</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding couleur">
      <!-- Si promos disponibles -->
      <swiper
        v-if="promos.length > 0"
        :modules="[Autoplay, Pagination]"
        :autoplay="{ delay: 4000 }"
        :loop="true"
        :pagination="{ clickable: true }"
        class="mySwiper"
      >
        <swiper-slide v-for="(promo, index) in promos" :key="index">
          <ion-card :class="['promo-card', promo.style, 'animate']">
            <ion-card-header>
              <ion-card-title>{{ promo.title }}</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <p v-html="promo.content"></p>
              <ion-button expand="block" :color="promo.btnColor" size="small">
                {{ promo.btnText }}
              </ion-button>
            </ion-card-content>
          </ion-card>
        </swiper-slide>
      </swiper>

      <!-- Si pas de promo -->
      <div v-else class="no-promo">
        <ion-icon name="pricetag-outline" class="no-promo-icon"></ion-icon>
        <p>Aucune promotion disponible pour le moment.</p>
        <small>Revenez bientôt pour découvrir nos offres 🎉</small>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonIcon
} from '@ionic/vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'

// Liste dynamique des promos (exemple)
const promos = [
  {
    title: "🎉 Promo du moment",
    content: "-50 % sur billet enfant",
    style: "gradient-green",
    btnText: "Réserver",
    btnColor: "light"
  },
  {
    title: "🚍 Nouvelle ligne",
    content: "Ouaga–Tenkodogo<br><b>-30%</b> pendant 1 mois !",
    style: "gradient-orange",
    btnText: "Découvrir",
    btnColor: "dark"
  },
  {
    title: "🌟 Programme Fidélité",
    content: "Voyagez <b>10 fois</b><br>➡️ Recevez <b>1 gratuit</b> 🎁",
    style: "gradient-blue",
    btnText: "En savoir plus",
    btnColor: "warning"
  }
]

// 👉 Si tu veux tester le cas "aucune promo" : mets `const promos = []`
</script>

<style scoped>
.background {
  --background: linear-gradient(90deg, #6b8e23, #8bc34a);
  color: white;
  font-weight: bold;
}
.couleur {
  --background: #f9fff5;
}

/* Swiper */
.mySwiper {
  height: 100%;
  padding-bottom: 30px;
}
.swiper-pagination-bullet {
  background: #6b8e23 !important;
  opacity: 0.6;
}
.swiper-pagination-bullet-active {
  background: #ff9800 !important;
  transform: scale(1.2);
}

/* Promo Cards */
.promo-card {
  width: 85%;
  margin: auto;
  border-radius: 20px;
  color: white;
  text-align: center;
  padding: 1rem;
  box-shadow: 0 6px 18px rgba(0,0,0,0.2);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.promo-card:hover {
  transform: translateY(-8px) scale(1.03);
  box-shadow: 0 12px 24px rgba(0,0,0,0.25);
}

/* Gradients */
.gradient-green {
  background: linear-gradient(135deg, #43a047, #8bc34a);
}
.gradient-orange {
  background: linear-gradient(135deg, #ff9800, #ffb74d);
}
.gradient-blue {
  background: linear-gradient(135deg, #2196f3, #64b5f6);
}

/* Animations */
.animate {
  animation: fadeInUp 1s ease;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Cas "pas de promo" */
.no-promo {
  text-align: center;
  margin-top: 5rem;
  color: #666;
}
.no-promo-icon {
  font-size: 3rem;
  color: #6b8e23;
  margin-bottom: 1rem;
}
</style>
