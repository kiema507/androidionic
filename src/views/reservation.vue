<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Mes Réservations</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur">
      <ion-card class="results-card">
        <ion-card-header>
          <ion-card-title>Mes réservations</ion-card-title>
        </ion-card-header>

        <ion-card-content>
          <!-- 🔎 Barre de recherche -->
          <ion-searchbar
            v-model="searchQuery"
            placeholder="Rechercher un trajet..."
            debounce="300"
          ></ion-searchbar>

            <!-- Message si aucune réservation -->
        <div v-if="filteredReservations.length === 0" class="no-reservations">
          Aucune réservation trouvée.
        </div>

          <ion-grid  v-else>
            <!-- En-tête -->
            <ion-row class="ligne-titre">
              <ion-col size="3"><strong>Trajet</strong></ion-col>
              <ion-col size="3"><strong>Localité</strong></ion-col>
              <ion-col size="3"><strong>Montant</strong></ion-col>
              <ion-col size="3"><strong>Détail</strong></ion-col>
            </ion-row>

            <!-- Lignes paginées -->
            <ion-row
              v-for="(res, index) in paginatedReservations"
              :key="index"
              class="ligne-reservation"
            >
              <ion-col size="3">{{ res.trajet }}</ion-col>
              <ion-col size="3">{{ res.localite }}</ion-col>
              <ion-col size="3">{{ res.montant }} FCFA</ion-col>
              <ion-col size="3">
                <ion-button size="small" color="success" fill="outline" @click="openModal(res)">
                  <ion-icon :icon="eyeOutline"></ion-icon>
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>

          <!-- Pagination -->
          <ion-grid>
            <ion-row class="ion-justify-content-center ion-align-items-center">
              <ion-col size="auto">
                <ion-button  :disabled="currentPage === 1" @click="prevPage" class="btn-login">
                  ⬅ 
                </ion-button>
              </ion-col>

              <ion-col size="auto" class="ion-text-center">
                <span class="pagination-text">
                  Page {{ currentPage }} / {{ totalPages }}
                </span>
              </ion-col>

              <ion-col size="auto">
                <ion-button  :disabled="currentPage === totalPages" @click="nextPage" class="btn-login">
                  ➡
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>

        </ion-card-content>
      </ion-card>

      <!-- Modal détails réservation -->
      <ion-modal :is-open="showModal" @didDismiss="closeModal">
        <ion-header>
          <ion-toolbar class="background">
            <ion-title>Détail de la réservation</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeModal">X</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding couleur" >
          <ion-card>
            <ion-card-header>
              <ion-card-title>🚌 Réservation</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-list lines="full">
                <ion-item><ion-label><strong>Trajet :</strong> {{ selectedRes.trajet }}</ion-label></ion-item>
                <ion-item><ion-label><strong>Localité :</strong> {{ selectedRes.localite }}</ion-label></ion-item>
                <ion-item><ion-label><strong>Date :</strong> {{ selectedRes.date }}</ion-label></ion-item>
                <ion-item><ion-label><strong>Heure :</strong> {{ selectedRes.heure }}</ion-label></ion-item>
                <ion-item><ion-label><strong>Montant :</strong> {{ selectedRes.montant }} FCFA</ion-label></ion-item>
                <ion-item><ion-label><strong>Compagnie :</strong> {{ selectedRes.compagnie }}</ion-label></ion-item>
                <ion-item><ion-label><strong>Passager :</strong> {{ selectedRes.passager }}</ion-label></ion-item>
              </ion-list>
            </ion-card-content>
          </ion-card>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup>
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonModal, IonGrid, IonRow, IonCol,
  IonList, IonItem, IonLabel, IonSearchbar
} from '@ionic/vue'
import { arrowBackOutline, eyeOutline } from 'ionicons/icons'
import { ref, computed } from 'vue'

// Données fictives (25 réservations pour test)
// Données fictives (25 réservations pour test)
const reservations = ref(
  Array.from({ length: 25 }, (_, i) => ({
    trajet: 'Ouaga → Bobo',
    localite: i === 5 ? 'Koudougou' : 'Ouaga',  // ← seulement la 6ème réservation est Koudougou
    montant: 10000 + i * 500,
    date: '21/08/2025',
    heure: '14h30',
    compagnie: 'TSR Voyage',
    passager: 'KIEMA',
  }))
)


// Recherche
const searchQuery = ref("");

// Liste filtrée
const filteredReservations = computed(() => {
  if (!searchQuery.value) return reservations.value;
  const q = searchQuery.value.toLowerCase();
  return reservations.value.filter(res =>
    res.trajet.toLowerCase().includes(q) ||
    res.localite.toLowerCase().includes(q)
  );
});

// Pagination
const currentPage = ref(1)
const perPage = 10

const totalPages = computed(() =>
  Math.ceil(filteredReservations.value.length / perPage)
)

const paginatedReservations = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredReservations.value.slice(start, start + perPage)
})

const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++
}
const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--
}

// Modal
const showModal = ref(false)
const selectedRes = ref({})
const openModal = (res) => {
  selectedRes.value = res
  showModal.value = true
}
const closeModal = () => {
  showModal.value = false
}
</script>

<style scoped>
.background {
  --background: #6B8E23;
  color: white;
}
.ligne-titre {
  font-weight: bold;
  background: #dff6dd;
  border-radius: 8px;
  padding: 6px 0;
}
.ligne-reservation {
  border-bottom: 1px solid #dcdcdc;
  padding: 6px 4px;
}
.results-card {
  border-radius: 12px;
  box-shadow: 0px 4px 10px rgba(0,0,0,0.1);
}
.results-card ion-card-header {
  background: #6b8e23;
  color: white;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  text-align: center;
}
.couleur {
  --background: #f1fdf5;
}
.btn-login {
  margin-bottom: 20px;
  height: 44px;
  --border-radius: 10px;
  --padding-start: 24px;
  --padding-end: 24px;
  font-weight: bold;
  letter-spacing: 0.5px;
  --background: linear-gradient(#6B8E23,#6B8E23);
}


.no-reservations {
  text-align: center;
  padding: 20px;
  color: #555;
  font-weight: bold;
  font-size: 1rem;
}
</style>
