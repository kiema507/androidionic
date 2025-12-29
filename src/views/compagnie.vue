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
        class="compagnie-card"
      >
        <ion-card-header>
          <div class="card-header-top">
            <ion-card-title class="company-name">
              <ion-icon :icon="business" color="primary"></ion-icon>
              {{ compagnie.nom_comp }}
            </ion-card-title>
            <ion-card-subtitle>
              <ion-icon :icon="star" color="warning"></ion-icon>
              <strong>{{ compagnie.note }}/5</strong>
            </ion-card-subtitle>
          </div>
          <div class="card-contact">
            <p>
              <ion-icon :icon="location" color="danger"></ion-icon>
              {{ compagnie.adresse_comp }}
            </p>
            <p>
              <ion-icon :icon="call" color="success"></ion-icon>
              {{ compagnie.tele_com }}
            </p>
          </div>
        </ion-card-header>

        <ion-card-content>
          <p class="desc">{{ compagnie.description }}</p>

          <div class="services-list">
            <ion-chip
              v-for="(service, i) in compagnie.services"
              :key="i"
              color="secondary"
              outline
            >
              <ion-icon :icon="service.icon"></ion-icon>
              <ion-label>{{ service.label }}</ion-label>
            </ion-chip>
          </div>

          <hr />

          <div class="trajet">
            <p>
              <ion-icon :icon="pin" color="tertiary"></ion-icon>
              <strong>Départ:</strong> {{ compagnie.nom_depart }}
              <strong>Lieu:</strong> {{ compagnie.lieu_gare_dep }}
            </p>
            <p>
              <ion-icon :icon="flag" color="medium"></ion-icon>
              <strong>Arrivée:</strong> {{ compagnie.nom_arrive }}
              <strong>Lieu:</strong> {{ compagnie.lieu_gare_arriv }}
            </p>
          </div>

          <ion-button expand="block" class="btn-login" shape="round" @click="openModal(compagnie)">
            <ion-icon slot="start" :icon="ticket"></ion-icon>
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

      <!-- Modal Réservation -->
      <ion-modal :is-open="isModalOpen" @didDismiss="closeModal">
        <ion-header>
          <ion-toolbar class="modal-header">
            <ion-title>Réservation</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeModal">X</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding modal-content">
          <!-- Étape 1 -->
          <div v-if="modalStep === 1">
            <!-- Infos compagnie et sélection trajet -->
            <ion-card class="info-compagnie">
              <ion-card-header>
                <ion-card-title>
                  <ion-icon :icon="business" color="light"></ion-icon>
                  {{ selectedCompagnie?.nom_comp }}
                </ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-grid>
                  <ion-row>
                    <ion-col size="12" size-md="6">
                      <p>
                        <ion-icon :icon="pin" color="light"></ion-icon>
                        <strong>Gare de départ:</strong> {{ selectedCompagnie?.nom_depart }}
                      </p>
                      <p>
                        <ion-icon :icon="location" color="light"></ion-icon>
                        <strong>Lieu départ:</strong> {{ selectedCompagnie?.lieu_gare_dep }}
                      </p>
                    </ion-col>
                    <ion-col size="12" size-md="6">
                      <p>
                        <ion-icon :icon="flag" color="light"></ion-icon>
                        <strong>Gare d'arrivée:</strong> {{ selectedCompagnie?.nom_arrive }}
                      </p>
                      <p>
                        <ion-icon :icon="location" color="light"></ion-icon>
                        <strong>Lieu arrivée:</strong> {{ selectedCompagnie?.lieu_gare_arriv }}
                      </p>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </ion-card-content>
            </ion-card>

            <!-- Sélection trajet -->
            <ion-select 
              v-model="reservation.trajet"
              @ionChange="fetchDetails"
              label="Sélectionner le trajet"
              label-placement="floating"
              fill="outline"
              class="form-field custom-focus green-select"
              interface="popover">
              <ion-select-option 
                v-for="trajet in trajets" 
                :key="trajet.id_trajet" 
                :value="trajet.id_trajet">
                {{ trajet.depart_trajet }} → {{ trajet.arrive_trajet }}
              </ion-select-option>
            </ion-select>

            <!-- Localités -->
            <div v-if="localites.length > 0">
              <ion-select v-model="reservation.id_loc" @ionChange="updatePrix"
                          label="Sélectionner la localité"
                          label-placement="floating"
                          fill="outline"
                          class="form-field custom-focus green-select"
                          interface="popover">
                <ion-select-option v-for="loc in localites" :key="loc.id_loc" :value="loc.id_loc">
                  {{ loc.nom_loc }} : {{ loc.distance }} Km
                </ion-select-option>
              </ion-select>
            </div>

            <!-- Type de trajet -->
            <div v-if="reservation.id_loc">
              <ion-select v-model="reservation.type_trajet" @ionChange="updatePrix"
                          label="Type de trajet"
                          label-placement="floating"
                          fill="outline"
                          class="form-field custom-focus green-select"
                          interface="popover">
                <ion-select-option value="aller">Aller simple</ion-select-option>
                <ion-select-option value="aller_retour">Aller-retour</ion-select-option>
              </ion-select>
            </div>

            <!-- Prix -->
            <div v-if="reservation.prix">
              <ion-input v-model="reservation.prix"
                         label="Prix"
                         label-placement="floating"
                         fill="outline"
                         class="form-field custom-focus green-select"
                         readonly />
            </div>

            <!-- Horaires -->
            <div v-if="reservation.id_loc && reservation.type_trajet">
              <ion-select v-model="reservation.id_hor" label="Choisir l'heure"
                          label-placement="floating"
                          fill="outline"
                          class="form-field custom-focus green-select"
                          interface="popover">
                <ion-select-option v-for="h in horaires" :key="h.id_hor" :value="h.id_hor">
                  {{ h.heure }}
                </ion-select-option>
              </ion-select>
            </div>

            <!-- Date -->
            <div v-if="reservation.id_hor">
              <ion-input @ionChange="checkDisponibilite" v-model="reservation.date" type="date"
                         label="Date de voyage" label-placement="floating"
                         fill="outline" class="form-field custom-focus green-select"/>
            </div>

            <!-- Disponibilité -->
            <p v-if="placeStatus === 'plein'" style="color: red; font-weight: bold;">
              🚫 Place pleine pour cette date
            </p>
            <p v-else-if="placeStatus === 'dispo'" style="color: green; font-weight: bold;">
              ✅ Place disponible
            </p>

            <ion-button expand="block" class="btn-modal" @click="nextStep">
              Suivant
            </ion-button>
          </div>

          <!-- Étape 2 : Paiement -->
          <div v-if="modalStep === 2">
            <!-- Paiement et infos passager -->
            <ion-card class="info-compagnie">
              <ion-card-header>
                <ion-card-title>Paiements</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-select v-model="reservation.passager" 
                            label="Type de passager"
                            label-placement="floating"
                            fill="outline"
                            class="form-field custom-focus green-select"
                            interface="popover"
                            @ionChange="checkPassager">
                  <ion-select-option value="moi">Moi</ion-select-option>
                  <ion-select-option value="autres">Autres</ion-select-option>
                </ion-select>

                <div v-if="showAutresFields" class="autres-fields">
                  <ion-input v-model="reservation.nom" label="Nom complet" label-placement="floating"
                             fill="outline" class="form-field custom-focus green-select"/>
                  <ion-input v-model="reservation.adresse_autre" label="Prénom" label-placement="floating"
                             fill="outline" class="form-field custom-focus green-select"/>
                  <ion-input v-model="reservation.telephone_autre" label="Numéro de téléphone" label-placement="floating"
                             fill="outline" class="form-field custom-focus green-select"/>
                </div>

                <!-- Mode de paiement -->
                <ion-item button @click="openPaymentPopover">
                  <ion-label>Mode de paiement</ion-label>
                  <ion-note slot="end">{{ reservation.paiement }}</ion-note>
                </ion-item>

                <ion-popover :is-open="showPopover" @did-dismiss="showPopover=false">
                  <ion-list>
                    <ion-radio-group v-model="reservation.paiement">
                      <ion-item button @click="selectPayment('Orange Money')">
                        <ion-avatar slot="start"><img src="/assets/orange.png" /></ion-avatar>
                        <ion-label>Orange Money</ion-label>
                        <ion-radio slot="end" value="Orange Money"></ion-radio>
                      </ion-item>

                      <ion-item button @click="selectPayment('Moov Money')">
                        <ion-avatar slot="start"><img src="/assets/moov.png" /></ion-avatar>
                        <ion-label>Moov Money</ion-label>
                        <ion-radio slot="end" value="Moov Money"></ion-radio>
                      </ion-item>

                      <ion-item button @click="selectPayment('Sank Pay')">
                        <ion-avatar slot="start"><img src="/assets/sank.png" /></ion-avatar>
                        <ion-label>Sank Pay</ion-label>
                        <ion-radio slot="end" value="Sank Pay"></ion-radio>
                      </ion-item>

                      <ion-item button @click="selectPayment('Coris Money')">
                        <ion-avatar slot="start"><img src="/assets/coris.png" /></ion-avatar>
                        <ion-label>Coris Money</ion-label>
                        <ion-radio slot="end" value="Coris Money"></ion-radio>
                      </ion-item>
                    </ion-radio-group>
                  </ion-list>
                </ion-popover>

                <div v-if="['Orange Money', 'Moov Money', 'Sank Pay', 'Coris Money'].includes(reservation.paiement)" class="payment-details">
                  <ion-item lines="none">
                    <ion-avatar slot="start" class="payment-avatar">
                      <img :src="getPaymentImage(reservation.paiement)" />
                    </ion-avatar>
                    <ion-label class="payment-label">
                      <h2>{{ reservation.paiement }}</h2>
                      <p class="subtitle">Mode de paiement choisi</p>
                    </ion-label>
                  </ion-item>

                  <ion-input v-model="reservation.compte" label="Numéro de téléphone" label-placement="floating"
                             fill="outline" class="form-field custom-focus green-select"/>
                  <ion-input v-model="reservation.titulaire" label="Code OTP" label-placement="floating"
                             fill="outline" class="form-field custom-focus green-select"/>
                </div>
              </ion-card-content>
            </ion-card>

            <ion-button expand="block" class="btn-modal" @click="submitReservation">
              Confirmer la réservation
            </ion-button>
            <ion-button expand="block" color="medium" @click="prevStep">
              Retour
            </ion-button>
          </div>
        </ion-content>
      </ion-modal>
    </ion-content>

    <ion-toast 
      :is-open="showToast" 
      :message="toastMessage" 
      :color="toastColor" 
      duration="2000" 
      @did-dismiss="showToast=false">
    </ion-toast>
  </ion-page>
</template>


<script setup>
import {
  IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonIcon,
  IonModal, IonSelect, IonSelectOption, IonInput, IonCol, IonGrid, IonRow,
  IonRefresher, IonRefresherContent, IonItem, IonLabel, IonList, IonNote,
  IonChip, IonAvatar, IonRadio, IonRadioGroup, IonPopover,IonToast,
} from "@ionic/vue";

import { ref, computed, onMounted } from "vue";
import { star, arrowBackOutline, business, location, call, pin, flag, ticket } from "ionicons/icons";
import axios from "axios";
import { toastController } from "@ionic/vue";

/* ----------------------- 🔔 TOAST ----------------------- */

const showToast = ref(false);
const toastMessage = ref('');
const toastColor = ref('success'); // 'success', 'danger', 'warning', etc.

/* ----------------------- 📦 DONNÉES ----------------------- */
const compagnies = ref([]);
const trajets = ref([]);
const localites = ref([]);
const horaires = ref([]);
const horlocs = ref([]);

/* ----------------------- 📄 PAGINATION ----------------------- */
const currentPage = ref(1);
const itemsPerPage = 5;
const totalPages = computed(() => Math.ceil(compagnies.value.length / itemsPerPage));
const paginatedCompagnies = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  return compagnies.value.slice(start, start + itemsPerPage);
});
const nextPage = () => { if (currentPage.value < totalPages.value) currentPage.value++; };
const prevPage = () => { if (currentPage.value > 1) currentPage.value--; };

/* ----------------------- 🧾 MODAL & FORMULAIRE ----------------------- */
const isModalOpen = ref(false);
const selectedCompagnie = ref(null);
const modalStep = ref(1);
const placeStatus = ref(""); // plein | dispo | ""

const reservation = ref({
  trajet: "",
  id_loc: "",
  type_trajet: "",
  prix: "",
  id_hor: "",
  date: "",
  passager: "",
  nom: "",
  adresse_autre: "",
  telephone_autre: "",
  paiement: "",
  compte: "",
  titulaire: "",
});

/* ----------------------- 🧍 PASSAGER ----------------------- */
const showAutresFields = ref(false);
const checkPassager = () => {
  showAutresFields.value = reservation.value.passager === "autres";
};

/* ----------------------- 💳 PAIEMENT ----------------------- */
const showPopover = ref(false);
const openPaymentPopover = () => (showPopover.value = true);
const selectPayment = (mode) => {
  reservation.value.paiement = mode;
  showPopover.value = false;
};

/* ----------------------- 🔓 MODAL ----------------------- */
const openModal = (compagnie) => {
  selectedCompagnie.value = compagnie;
  reservation.value.id_comp = compagnie.id_comp;
  reservation.value.nom_comp = compagnie.nom_comp;
  isModalOpen.value = true;
  modalStep.value = 1;
};

const closeModal = () => {
  isModalOpen.value = false;
  reservation.value = {
    trajet: "",
    id_loc: "",
    type_trajet: "",
    prix: "",
    id_hor: "",
    date: "",
    passager: "",
    nom: "",
    adresse_autre: "",
    telephone_autre: "",
    paiement: "",
    compte: "",
    titulaire: "",
  };
  modalStep.value = 1;
};

/* ----------------------- ⏩ ÉTAPES ----------------------- */
const nextStep = () => {
  if (reservation.value.trajet && reservation.value.id_hor && reservation.value.date) {
    modalStep.value = 2;
  } else {
    showToast("⚠️ Veuillez remplir tous les champs requis.", "warning");
  }
};
const prevStep = () => (modalStep.value = 1);

/* ----------------------- 🌐 API CALLS ----------------------- */
onMounted(async () => {
  try {
    const [resTrajets, resComp] = await Promise.all([
      axios.get("http://localhost/projet/ionic/traitcli/api.php?action=affichertrajets"),
      axios.get("http://localhost/projet/ionic/traitcli/api.php?action=affichercompagnie"),
    ]);
    trajets.value = resTrajets.data;
    compagnies.value = resComp.data;
  } catch (error) {
    console.error("Erreur lors du chargement :", error);
    showToast("❌ Erreur de chargement des données", "danger");
  }
});

/* ----------------------- 🚏 DÉTAILS TRAJET ----------------------- */
const fetchDetails = async (event) => {
  const idTrajet = event.detail.value;
  try {
    const [resLoc, resHor, resHorLoc] = await Promise.all([
      axios.get(`http://localhost/projet/ionic/traitcli/api.php?action=local&id_trajet=${idTrajet}`),
      axios.get(`http://localhost/projet/ionic/traitcli/api.php?action=horaires&id_trajet=${idTrajet}`),
      axios.get(`http://localhost/projet/ionic/traitcli/api.php?action=horloc&id_trajet=${idTrajet}`),
    ]);

    localites.value = resLoc.data;
    horaires.value = resHor.data;
    horlocs.value = resHorLoc.data;

    // Supprime les doublons de localité
    localites.value = [...new Map(horlocs.value.map((h) => [h.id_loc, h])).values()];
  } catch (err) {
    console.error("Erreur fetchDetails:", err);
    showToast("⚠️ Impossible de charger les détails du trajet.", "danger");
  }
};

/* ----------------------- 💰 PRIX ----------------------- */
const updatePrix = () => {
  if (!reservation.value.id_loc || !reservation.value.type_trajet) return;
  const hl = horlocs.value.find((h) => h.id_loc === reservation.value.id_loc);
  if (!hl) return;
  reservation.value.prix = reservation.value.type_trajet === "aller" ? hl.prix_aller : hl.prix_aller_retour;
};

/* ----------------------- 🪑 DISPONIBILITÉ ----------------------- */
const checkDisponibilite = async () => {
  const { date, id_hor, id_loc } = reservation.value;
  if (!date || !id_hor || !id_loc) {
    placeStatus.value = "";
    return;
  }
  try {
    const response = await axios.post("http://localhost/projet/ionic/traitcli/api.php?action=check_place", { id_hor, id_loc, date });
    const result = response.data;
    placeStatus.value = result.success && result.places_restantes ? "dispo" : "plein";
  } catch (error) {
    console.error("Erreur vérif dispo:", error);
    placeStatus.value = "";
  }
};

/* ----------------------- 📤 ENVOI RÉSERVATION ----------------------- */
const submitReservation = async () => {
  try {
    const response = await axios.post(
      "http://localhost/projet/ionic/traitcli/api.php?action=reservation",
      { ...reservation.value },
      { withCredentials: true }
    );
    const result = response.data;

    if (result.success) {
       // 🚫 Cas d’erreur côté serveur (ex: heure dépassée)
      toastMessage.value = result.message || 'Réservation effectuée avec succès !';
      toastColor.value = 'success';
      // await showToast(`✅ Réservation réussie (ID: ${result.id_reserv})`, "success");
      //setTimeout(() => closeModal(), 2000);
    } else {
      showToast(`❌ Erreur : ${result.message}`, "danger");
    }
  } catch (error) {
    toastMessage.value = err.response?.data?.message || 'Erreur lors de la réservation.';
    toastColor.value = 'danger';
    console.error("Erreur réservation :", error);
    showToast("❌ Impossible d'enregistrer la réservation", "danger");
  }
};



/* ----------------------- 🔄 REFRESH ----------------------- */
const doRefresh = (event) => {
  setTimeout(() => {
    event.target.complete();
    showToast("🔄 Liste mise à jour !");
  }, 1000);
};

/* ----------------------- 🖼️ IMAGE PAIEMENT ----------------------- */
function getPaymentImage(mode) {
  const map = {
    "Orange Money": "/assets/orange.png",
    "Moov Money": "/assets/moov.png",
    "Sank Pay": "/assets/sank.png",
    "Coris Money": "/assets/coris.png",
  };
  return map[mode] || "/assets/default-payment.png";
}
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

.compagnie-card {
  margin: 15px 0;
  border-radius: 15px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}

.company-name {
  font-weight: bold;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-contact p {
  margin: 4px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.services-list {
  margin: 10px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.trajet p {
  margin: 5px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}


.modal-header {
  --background: linear-gradient(90deg, #6b8e23, #8db600);
  color: white;
}

.modal-content {
  --background: #f1fdf5;
  padding-bottom: 20px;
}

.info-compagnie {
  border-radius: 15px;
  margin-bottom: 20px;
  background: linear-gradient(90deg, #8db60033, #6b8e2333);
}

.info-compagnie ion-card-title {
  font-weight: bold;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-item {
  margin-top: 15px;
}


.btn-modal {
  margin-top: 20px;
  height: 44px;
  --border-radius: 12px;
  --background: linear-gradient(90deg, #6b8e23, #8db600);
  color: white;
  font-weight: bold;
}

ion-select-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

ion-select-option img {
  height: 20px;
  width: auto;
}

.payment-list {
  margin: 20px 0;
}

.payment-item {
  --background: #f9f9f9;
  border-radius: 12px;
  margin-bottom: 12px;
  padding: 10px 15px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.1);
  transition: all 0.2s;
}

.payment-item.ion-activated,
.payment-item:hover {
  --background: #e6ffed; /* survol ou sélection */
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
}

.payment-logo img {
  width: 35px;
  height: 35px;
  object-fit: contain;
}




</style>
