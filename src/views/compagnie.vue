<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Page Compagnie</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding couleur">
        <ion-refresher slot="fixed" @ionRefresh="doRefresh">
    <ion-refresher-content
      pulling-text="Tirer pour actualiser"
      refreshing-spinner="circles"
      refreshing-text="Mise à jour..."
    ></ion-refresher-content>
  </ion-refresher>
      <!-- Section Titre -->
      <div class="section-title">
        <h2>Nos Compagnies Partenaires</h2>
        <p>
          Voyagez avec les meilleures compagnies de transport du Burkina Faso,
          reconnues pour leur fiabilité et leur qualité de service.
        </p>
      </div>

      <!-- Cards compagnies -->
      <ion-card
        v-for="(compagnie, index) in paginatedCompagnies"
        :key="index"
        :class="compagnie.colorClass"
      >
        <ion-card-header>
          <ion-card-title class="company-name">
            {{ compagnie.nom }}
          </ion-card-title>
          <ion-card-subtitle>
            <ion-icon :icon="star" color="warning"></ion-icon>
            <strong>{{ compagnie.note }}/5</strong>
          </ion-card-subtitle>
        </ion-card-header>

        <ion-card-content>
          <p class="desc">{{ compagnie.description }}</p>
          <ul>
            <li v-for="(service, i) in compagnie.services" :key="i">
              <ion-icon
                :icon="service.icon"
                :color="service.color"
                class="service-icon"
              ></ion-icon>
              {{ service.label }}
            </li>
          </ul>

          <!-- 🔘 Bouton Réserver -->
          <ion-button expand="block" class="btn-login" @click="openModal(compagnie)">
            Réserver
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Pagination -->
<ion-grid> 
  <ion-row class="ion-justify-content-center ion-align-items-center">
    <ion-col size="auto">
      <ion-button :disabled="currentPage === 1" @click="prevPage" class="btn-login">
        ⬅ 
      </ion-button>
    </ion-col>

    <ion-col size="auto">
      <span class="pagination-text">
        Page {{ currentPage }} / {{ totalPages }}
      </span>
    </ion-col>

    <ion-col size="auto">
      <ion-button :disabled="currentPage === totalPages" @click="nextPage" class="btn-login">
         ➡
      </ion-button>
    </ion-col>
  </ion-row>
</ion-grid>


      <!-- 📌 Modal de réservation -->
      <ion-modal :is-open="isModalOpen" @didDismiss="closeModal">
        <ion-header>
          <ion-toolbar class="background">
            <ion-title>Réservation</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeModal">X</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding">
          <h3>Compagnie : {{ selectedCompagnie?.nom }}</h3>
          <ion-col size="12" size-md="6">
  <ion-select 
    v-model="reservation.trajet"
    label="Sélectionner le trajet" 
    label-placement="floating" 
    fill="outline"
    class="form-field custom-focus"
  >
    <ion-select-option value="Ouaga-Bobo">Ouaga-Bobo</ion-select-option>
    <ion-select-option value="Bobo-Ouaga">Bobo-Ouaga</ion-select-option>
    <ion-select-option value="Ouaga-Fada">Ouaga-Fada</ion-select-option>
    <ion-select-option value="Ouaga-Tenk">Ouaga-Tenk</ion-select-option>
  </ion-select>
</ion-col>

<ion-input 
  v-model="reservation.telephone"
  type="tel"
  label="Numéro de téléphone"
  label-placement="floating"
  fill="outline"
  placeholder="Saisir votre numéro de téléphone ici"
  class="form-field custom-focus"
  maxlength="11"
/>

<ion-col size="12" size-md="6">
  <ion-select 
    v-model="reservation.heure"
    label="Sélectionner l'heure" 
    label-placement="floating" 
    fill="outline"
    class="form-field custom-focus"
  >
    <ion-select-option value="7H">7H</ion-select-option>
    <ion-select-option value="8H">8H</ion-select-option>
    <ion-select-option value="9H">9H</ion-select-option>
    <ion-select-option value="10H">10H</ion-select-option>
  </ion-select>
</ion-col>

<ion-input
  v-model="reservation.date"
  type="date"
  label="Date Reservation"
  label-placement="floating"
  fill="outline"
  class="form-field custom-focus"
/>

          <ion-button expand="block" class="btn-login" @click="submitReservation">
            Confirmer la réservation
          </ion-button>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>
<script setup>
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonIcon,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonCol,
  IonGrid,
  IonRow,
  IonRefresher,
  IonRefresherContent,
} from "@ionic/vue";

import { ref, computed } from "vue";
import { star, checkmarkCircle, closeCircle, arrowBackOutline } from "ionicons/icons";

// --- Données compagnies ---
const compagnies = [
  { nom: "SARAMAYA", note: 4.5, description: "Compagnie leader avec plus de 20 ans d'expérience", colorClass: "card-red", services: [ { label: "Climatisation", icon: checkmarkCircle, color: "success" }, { label: "WiFi", icon: closeCircle, color: "danger" }, { label: "Sièges confortables", icon: checkmarkCircle, color: "success" }, ], },
  { nom: "STAF", note: 4.3, description: "Transport public de référence au Burkina Faso", colorClass: "card-green", services: [ { label: "Service fiable", icon: checkmarkCircle, color: "success" }, { label: "Ponctualité", icon: checkmarkCircle, color: "success" }, ], },
  { nom: "TSR Voyage", note: 4.6, description: "Voyages confortables et ponctuels", colorClass: "card-green", services: [ { label: "Climatisation", icon: checkmarkCircle, color: "success" }, { label: "WiFi", icon: checkmarkCircle, color: "success" }, ], },
  { nom: "Rakieta", note: 4.2, description: "Service rapide entre grandes villes", colorClass: "card-red", services: [ { label: "Ponctualité", icon: checkmarkCircle, color: "success" }, { label: "Bagages inclus", icon: checkmarkCircle, color: "success" }, ], },
  { nom: "TGV Burkina", note: 4.1, description: "Confort et sécurité garantis", colorClass: "card-green", services: [ { label: "Climatisation", icon: checkmarkCircle, color: "success" }, { label: "Prises électriques", icon: checkmarkCircle, color: "success" }, ], },
  { nom: "Air Bus BF", note: 4.7, description: "Bus modernes et confortables", colorClass: "card-green", services: [ { label: "Climatisation", icon: checkmarkCircle, color: "success" }, { label: "Télévision", icon: checkmarkCircle, color: "success" }, ], },
];

// --- Pagination ---
const currentPage = ref(1);
const itemsPerPage = 5;
const totalPages = computed(() => Math.ceil(compagnies.length / itemsPerPage));
const paginatedCompagnies = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return compagnies.slice(start, start + itemsPerPage);
});
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++; };
const prevPage = () => { if (currentPage.value > 1) currentPage.value--; };

// --- Modal ---
const isModalOpen = ref(false);
const selectedCompagnie = ref(null);

const reservation = ref({
  trajet: "",
  heure: "",
  date: "",
  telephone: "",
  places: 1,
});

const openModal = (compagnie) => {
  selectedCompagnie.value = compagnie;
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  // reset form
  reservation.value = { trajet: "", heure: "", date: "", telephone: "", places: 1 };
};

const submitReservation = () => {
  if (!reservation.value.trajet || !reservation.value.heure || !reservation.value.date || !reservation.value.telephone) {
    alert("Veuillez remplir tous les champs !");
    return;
  }
  console.log("Réservation confirmée :", {
    compagnie: selectedCompagnie.value.nom,
    ...reservation.value,
  });
  closeModal();
};

// --- Pull-to-refresh ---
const doRefresh = (event) => {
  console.log('Page rafraîchie !');
  setTimeout(() => {
    event.target.complete(); // termine l'animation de rafraîchissement
  }, 1000);
};
</script>

<style scoped>
.background {
  --background: #6b8e23;
  color: white;
}

.couleur {
  --background: #f1fdf5;
}

.section-title {
  text-align: center;
  margin-bottom: 1.5rem;

}

.section-title h2 {
  font-size: 1.5rem;
  font-weight: bold;
}

.section-title p {
  color: #555;
  font-size: 0.95rem;
  max-width: 600px;
  margin: 0 auto;
}

/* Cards partenaires */
ion-card {
  border-radius: 15px;
  margin-bottom: 1rem;
  padding: 0.5rem;
}

.company-name {
  font-weight: bold;
  font-size: 1.2rem;
}

.desc {
  color: #555;
  font-size: 0.9rem;
  margin-bottom: 0.8rem;
}

ul {
  list-style: none;
  padding: 0;
}

li {
  display: flex;
  align-items: center;
  margin-bottom: 0.5rem;
}

.service-icon {
  margin-right: 0.5rem;
  font-size: 1.2rem;
}

/* Couleurs personnalisées */
.card-red {
  background: #ffe5e5;
}

.card-green {
  background: #e6ffed;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1.5rem;
  font-weight: bold;
}

.btn-login {
  margin-bottom: 20px;
  height: 44px;
  --border-radius: 10px;
  --padding-start: 24px;
  --padding-end: 24px;
  font-weight: bold;
  letter-spacing: 0.5px;
  --background:linear-gradient(#6B8E23,#6B8E23);;
}

.form-field {
  margin-bottom: 16px;
  color: #6B8E23;
}

/* Supprimer le bleu par défaut sur le focus */
ion-input {
  --highlight-color-focused: transparent; /* pas de bordure bleue */
  --color-focused: inherit; /* texte garde la couleur normale */
}

/* Si tu veux mettre une couleur personnalisée au focus */
ion-input.custom-focus {
  --highlight-color-focused: #6B8E23; /* vert */
  --color-focused: #6B8E23; /* texte et label en vert */
}

</style>
