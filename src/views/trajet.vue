<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Page Trajet</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding couleur">

      <!-- Trajets -->
      <ion-card v-for="(trajet, index) in paginatedTrajets" :key="trajet.id_trajet" class="trajet-card">
        <ion-card-header>
          <ion-card-title>{{ trajet.depart_trajet }} → {{ trajet.arrive_trajet }} </ion-card-title>
        </ion-card-header>

        <ion-card-content>
          <p><strong>Distance :</strong> {{ trajet.distance + " Km" }}</p>
          <ion-button expand="block" size="small" class="btn-login" @click="openModal(trajet)">
            Réserver
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Pagination -->
      <ion-grid>
        <ion-row class="ion-justify-content-center ion-align-items-center">
          <ion-col size="auto">
            <ion-button :disabled="currentPage === 1" @click="prevPage" class="btn-login">⬅</ion-button>
            <span>Page {{ currentPage }} / {{ totalPages }}</span>
          </ion-col>
          <ion-col size="auto">
            <ion-button :disabled="currentPage === totalPages" @click="nextPage" class="btn-login">➡</ion-button>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- Modal Réservation -->
      <ion-modal :is-open="showModal" @didDismiss="closeModal">
        <ion-header>
          <ion-toolbar class="background">
            <ion-title>Détails de la réservation</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="closeModal">X</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding couleur">
          <ion-card>
            <ion-card-header>
              <ion-card-title>🚌 Réservation</ion-card-title>
            </ion-card-header>

            <ion-card-content>
              <ion-list lines="full">
                <ion-item>
                  <ion-label>
                    <strong>Trajet :</strong> {{ selectedTrajet.depart_trajet }} → {{ selectedTrajet.arrive_trajet }} ({{ selectedTrajet.distance + " Km" }})
                  </ion-label>
                </ion-item>
              </ion-list>

              <!-- Sélection de l'heure -->
              <ion-select 
                v-model="selectedHoraire" 
                @ionChange="chargerLocalites" 
                label="Sélectionner l'heure" 
                label-placement="floating" 
                fill="outline" 
                class="form-field custom-focus green-select" 

                interface="popover">
                <ion-select-option 
                  v-for="heure in heures" 
                  :key="heure.id_hor" 
                  :value="heure.id_hor">
                  {{ formatHeure(heure.heure) }}
                </ion-select-option>
              </ion-select>

              <!-- Sélection de la localité -->
                <div v-if="localitesFiltres.length > 0">
              <ion-select 
                v-model="selectedLocalite"
                
                label="Localite" 
                label-placement="floating" 
                fill="outline" 
                class="form-field custom-focus green-select" 

                interface="popover">
                <ion-select-option v-for="loc in localitesFiltres" :key="loc.id_loc" :value="loc.id_loc">
                    {{ loc.nom_loc+" : "+loc.distance }}
                </ion-select-option>
              </ion-select>
              </div>
           

              <!-- Date -->
              <ion-input
                v-model="selectedTrajet.date"
                type="date" 
                label="Date"
                label-placement="floating"
                fill="outline"
                class="form-field custom-focus green-select" />

              <!-- Bouton confirmer -->
              <ion-button expand="block" class="mt-3 btn-login" @click="confirmReservation">
                Confirmer la réservation
              </ion-button>
            </ion-card-content>
          </ion-card>
          <ion-loading 
  :is-open="showLoading" 
  message="Chargement des localités..." 
  spinner="crescent" 
  duration="0">
</ion-loading>

        </ion-content>
      </ion-modal>

    </ion-content>
  </ion-page>
</template>

<script setup>
import { 
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonModal,
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonInput,
  IonGrid,
  IonRow,
  IonCol,IonLoading 
} from '@ionic/vue';
import { ref, computed, onMounted } from 'vue'
import { arrowBackOutline } from 'ionicons/icons'
import axios from 'axios';

const showLoading = ref(false);
const trajets = ref([])
const heures = ref([])
const showModal = ref(false)
const selectedTrajet = ref({})
const selectedHoraire = ref(null)

const selectedLocalite = ref(null)
const localitesFiltres = ref([])

// Pagination
const currentPage = ref(1)
const itemsPerPage = 3
const totalPages = computed(() => Math.ceil(trajets.value.length / itemsPerPage))
const paginatedTrajets = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return trajets.value.slice(start, start + itemsPerPage)
})
const nextPage = () => { if(currentPage.value < totalPages.value) currentPage.value++ }
const prevPage = () => { if(currentPage.value > 1) currentPage.value-- }

// Modal
const openModal = (trajet) => {
  selectedTrajet.value = { ...trajet, date: '' } // pour réinitialiser la date
  selectedHoraire.value = null
  selectedLocalite.value = null
  localitesFiltres.value = []
  showModal.value = true
}
const closeModal = () => showModal.value = false

// Confirmation réservation
const confirmReservation = () => {
  if(!selectedHoraire.value || !selectedLocalite.value || !selectedTrajet.value.date){
    alert('Veuillez remplir tous les champs !')
    return
  }
  alert(`Réservation confirmée pour le trajet ${selectedTrajet.value.depart_trajet} → ${selectedTrajet.value.arrive_trajet}`)
  closeModal()
}


// Chargement trajets et heures
onMounted(async () => {
  try {
    const resTrajets = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=affichertrajets')
    trajets.value = resTrajets.data
  } catch (error) {
    console.error(error)
  }

  try {
    const resHeures = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=afficherheures')
    heures.value = resHeures.data
  } catch (error) {
    console.error(error)
  }
})

// Charger localités selon l'horaire et le trajet
async function chargerLocalites() {
  console.log("⚡ ionChange déclenché avec id_hor =", selectedHoraire.value, "id_trajet =", selectedTrajet.value?.id_trajet)

  if (!selectedHoraire.value || !selectedTrajet.value.id_trajet) {
    localitesFiltres.value = []
    selectedLocalite.value = null
    return
  }

  showLoading.value = true  

  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php', {
      params: {
        action: 'localites_par_horaire_trajet',
        id_hor: selectedHoraire.value,   // 👉 ici tu envoies juste l’ID
        id_trajet: selectedTrajet.value.id_trajet
      }
    })
    console.log("✅ Réponse API localités :", res.data)
    localitesFiltres.value = res.data
    selectedLocalite.value = null
  } catch (error) {
    console.error("❌ Erreur API localités :", error)
  } finally {
    showLoading.value = false
  }
}



// Format heure (ex: "06:00:00" → "6H")
const formatHeure = val => val ? `${parseInt(val.split(':')[0])}H` : ''
</script>


<style scoped>
.background {
  --background: #6B8E23;
  color: white;
}

.couleur {
  --background: #f1fdf5;
}

.trajet-card {
  border-radius: 16px;
  background: #fff;
  padding: 10px;
  box-shadow: 0 6px 15px rgba(0,0,0,0.1);
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.trajet-card:hover {
  transform: scale(1.02);
  box-shadow: 0 8px 20px rgba(0,0,0,0.15);
}

ion-card-title {
  font-weight: bold;
  font-size: 1.1rem;
}

small {
  color: #555;
}

.btn-login {
  margin-top: 10px;
  height: 44px;
  --border-radius: 12px;
  --padding-start: 20px;
  --padding-end: 20px;
  font-weight: bold;
  letter-spacing: 0.5px;
  --background: linear-gradient(135deg, #6B8E23, #4e6b1d);
  color: #fff;
  text-transform: uppercase;
}

ion-card-content p {
  color: #444;
  margin: 6px 0;
  font-size: 0.95rem;
}

ion-card-content strong {
  color: #000;   /* Labels encore plus foncés */
}

ion-card-header ion-card-title {

  color: #2c3e50;
  font-weight: 600;
  font-size: 1.2rem;
}

.form-field {
   color: #6B8E23;
   margin-bottom: 18px;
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

ion-input, ion-select {
  --border-radius: 10px;
  --background: #fff;
  --padding-start: 12px;
  --padding-end: 12px;
}

ion-input.custom-focus, ion-select.custom-focus {
  --highlight-color-focused: #6B8E23;
  --color-focused: #6B8E23;
}
.pagination {
  margin-top: 15px;
  display: flex;
  justify-content: center;
  gap: 15px;
  align-items: center;
  font-weight: bold;
}

.green-select {
     /* fond vert clair */
  --color: #2e7d32;            /* texte vert foncé */
  --placeholder-color: #2e7d32; /* couleur du placeholder */
  --border-radius: 10px;
  --padding-start: 12px;
  --padding-end: 12px;
}

.green-select .select-interface {
  --background: #6B8E23;
}

.green-select .select-text {
  color: #2e7d32;
  font-weight: bold;
}


</style>
