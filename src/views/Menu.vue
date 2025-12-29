<template>
  <IonPage>
    <IonTabs>
      <!-- Router Outlet -->
      <IonRouterOutlet />

      <!-- Tab Bar -->
 <IonTabBar slot="bottom">
  <IonTabButton tab="accueil" href="/tabs/card">
    <IonIcon :icon="home" />
    <IonLabel>Accueil</IonLabel>
  </IonTabButton>

  <IonTabButton tab="compagnies" href="/tabs/compagnie">
    <IonIcon :icon="busOutline" />
    <IonLabel>Compagnies</IonLabel>
  </IonTabButton>

  <IonTabButton tab="trajet" href="/tabs/trajet">
    <IonIcon :icon="map" />
    <IonLabel>Trajet</IonLabel>
  </IonTabButton>

  <!-- 🚀 Nouveau onglet Promo -->
  <IonTabButton tab="promo" href="/tabs/promo">
    <IonIcon :icon="pricetagsOutline" />
    <IonLabel>Promos</IonLabel>
  </IonTabButton>

  <IonTabButton tab="reservation" href="/tabs/reservation">
    <IonIcon :icon="ticket" />
    <IonLabel>Réservation</IonLabel>
  </IonTabButton>
</IonTabBar>

    </IonTabs>
  </IonPage>
</template>




<script setup>
import { IonPage, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, IonRouterOutlet } from '@ionic/vue'
import {
  home,
  ticket,
  map,
  bus,
  time,
  shieldCheckmark,
  star,
  person,
  pencilOutline,
  logInOutline,
  ellipsisVertical,
  busOutline,
  searchOutline, search, settings,pricetagsOutline 
} from 'ionicons/icons';
import { ref } from 'vue';



</script>



<style scoped>


/* TAB BAR */
ion-tab-bar ion-tab-button {
  --color: #000;
  --color-selected: #6b8e23;
}




/* Style spécial pour le tab Promo */
ion-tab-button[tab="promo"] {
  --color: #ddf5d3; /* orange par défaut */
}

ion-tab-button[tab="promo"].tab-selected {
  --color-selected: #6b8e23; /* orange foncé sélectionné */
}
</style>
