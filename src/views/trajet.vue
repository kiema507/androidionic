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

        <!-- ETAPE 1 : Sélection -->
        <div v-if="reservationStep === 1">
          <ion-list lines="full">
            <ion-item>
              <ion-label>
                <strong>Trajet :</strong> {{ selectedTrajet.depart_trajet }} → {{ selectedTrajet.arrive_trajet }} ({{ selectedTrajet.distance + " Km" }})
              </ion-label>
            </ion-item>
          </ion-list>
          
          <ion-select 
            v-model="selectedLocalite" 
            @ionChange="(ev) => ChargerCompagnie(ev.detail.value, selectedTrajet.id_trajet)"
            label="Sélectionner la localité" 
            label-placement="floating" 
            fill="outline" 
            class="form-field custom-focus green-select"
            interface="popover"
          >
            <ion-select-option 
              v-for="loc in localitesFiltres"
              :key="loc.id_loc"
              :value="loc.id_loc"
            >
              {{ loc.nom_loc }} ({{ loc.distance }} Km)
            </ion-select-option>
          </ion-select>

          <div v-if="compagnieFiltres.length > 0">
            <ion-select v-model="selectedCompagnie" label="Sélectionner la compagnie" 
              label-placement="floating" 
              fill="outline" 
              class="form-field custom-focus green-select"
              interface="popover"  @ionChange="loadHoraires">
              <ion-select-option 
                v-for="comp in compagnieFiltres" 
                :key="comp.id_comp" 
                :value="comp"
              >
                {{ comp.nom_comp }}
              </ion-select-option>
            </ion-select>
          </div>   

          <div v-if="selectedCompagnie">
            <ion-select 
              v-model="selectedTypeBillet" 
              @ionChange="afficherPrix" 
              label="Type de billet" 
              label-placement="floating" 
              fill="outline"
              class="form-field custom-focus green-select"
              interface="popover"
            >
              <ion-select-option :value="'aller'">
                Aller {{ selectedCompagnie.prix_aller }} 
              </ion-select-option>
              <ion-select-option :value="'aller_retour'">
                Aller-retour {{ selectedCompagnie.prix_aller_retour }} 
              </ion-select-option>
            </ion-select>
          </div>

          <div v-if="selectedPrix !== null">
            <ion-input
              v-model="selectedPrix"
              label="Prix"
              label-placement="floating"
              fill="outline"
              class="form-field custom-focus green-select"
              readonly
            />
          </div>

          <ion-select 
            v-model="selectedHoraire" 
            label="Sélectionner l'heure" 
            label-placement="floating" 
            fill="outline" 
            class="form-field custom-focus green-select"
            interface="popover"
          >
            <ion-select-option 
              v-for="heure in heures" 
              :key="heure.id_hor" 
              :value="heure.id_hor"
            >
              🕓 {{ formatHeure(heure.heure) }}
            </ion-select-option>
          </ion-select>

          <ion-input
            v-model="selectedTrajet.date"
            @ionChange="verifierDate"
            type="date"
            label="Date"
            label-placement="floating"
            fill="outline"
            class="form-field custom-focus green-select"
          />

          <div v-if="disponibilite !== null" class="dispo-message">
            <span v-if="disponibilite" style="color:green;">
              ✅ Place disponible
            </span>
            <span v-else style="color:red;">
              ❌ Plus de place disponible
            </span>
          </div>

          <ion-button expand="block" class="mt-3 btn-login" @click="goToStep2">
            Suivant
          </ion-button>
        </div>

        <!-- ETAPE 2 : Confirmation -->
        <div v-else-if="reservationStep === 2">
           <ion-select v-model="passager"  label="Type de passager"  label-placement="floating"
                      fill="outline"
                      class="form-field custom-focus green-select"
                      interface="popover"
                      @ionChange="checkPassager">
            <ion-select-option value="moi">Moi</ion-select-option>
            <ion-select-option value="autres">Autres</ion-select-option>
          </ion-select>


          <!-- Champs qui apparaissent si "Autres" est sélectionné -->
          <div v-if="showAutresFields" class="autres-fields">
              <ion-input v-model="nom" @ionInput="toUppercaseNom" label="Nom complet" label-placement="floating" fill="outline" class="form-field custom-focus green-select"></ion-input>
              <ion-input v-model="adresse_autre" @ionInput="capitalizePrenom" label="Prenom" label-placement="floating" fill="outline" class="form-field custom-focus green-select"></ion-input>
              <ion-input v-model="telephone_autre" @ionInput="formatTelephone"  label="Numero de telephone" label-placement="floating" fill="outline" class="form-field custom-focus green-select"></ion-input>
          </div>


          <ion-item button @click="openPaymentPopover">
  <ion-label>Mode de paiement</ion-label>
  <ion-note slot="end">{{ paiement }}</ion-note>
</ion-item>

<ion-popover :is-open="showPopover" @did-dismiss="showPopover=false">
  <ion-list>
    <ion-radio-group v-model="paiement">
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


<!-- Détails selon le mode de paiement choisi -->
  <div v-if="paiement" class="payment-details" :style="{ backgroundColor: getPaymentColor(paiement) }">
    <ion-item lines="none" class="payment-item">
      <ion-avatar slot="start">
        <img :src="getPaymentImage(paiement)" :alt="paiement" />
      </ion-avatar>
      <ion-label>
        <h2>{{ paiement }}</h2>
        <p>{{ getPaymentText(paiement) }}</p>
      </ion-label>
    </ion-item>

    <div class="ussd-code">
      <strong>{{ getPaymentCode(paiement) }}</strong>
    </div>
  </div>

<!-- Champs ion-input pour chaque mode de paiement -->
<div v-if="paiement === 'Orange Money' || 
           paiement === 'Moov Money' || 
           paiement === 'Sank Pay' || 
           paiement === 'Coris Money'" class="payment-details">


<!-- 
<div v-if="['Orange Money', 'Moov Money', 'Sank Pay', 'Coris Money'].includes(paiement)" class="payment-details">
      <ion-item lines="none">
    <ion-avatar slot="start" class="payment-avatar">
      <img :src="getPaymentImage(paiement)" alt="Logo {{ paiement }}" />
    </ion-avatar>
    <ion-label class="payment-label">
      <h2>{{ paiement }}</h2>
      <p class="subtitle">Mode de paiement choisi</p>
    </ion-label>
  </ion-item>
      
</div> -->
<br>
    <ion-input @ionInput="formatPhoneNumber" v-model="compte" label="Numero de telephone" label-placement="floating" fill="outline" class="form-field custom-focus green-select"  maxlength="11"></ion-input>

    <ion-input v-model="titulaire" label="Code OTP" label-placement="floating" fill="outline" class="form-field custom-focus green-select"></ion-input>


</div>

          <ion-button expand="block" class="mt-3 btn-login" @click="reservation">
            Confirmer la réservation
          </ion-button>

          <ion-button expand="block" class="mt-2 btn-login" color="medium" @click="reservationStep = 1">
            Retour
          </ion-button>
        </div>

      </ion-card-content>
    </ion-card>

    <ion-loading 
      :is-open="showLoading" 
      message="Chargement..." 
      spinner="crescent" 
      duration="0">
    </ion-loading>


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
  IonCol,IonLoading,IonToast,
} from '@ionic/vue';

import { arrowBackOutline } from 'ionicons/icons'
import { ref, computed, onMounted } from 'vue'
import axios from 'axios';

const reservationStep = ref(1)
const showLoading = ref(false)
const trajets = ref([])
const heures = ref([])
const showModal = ref(false)
const selectedTrajet = ref({})
const selectedLocalite = ref(null) // id localité
const selectedLocaliteNom = ref(null) // optionnel, pour le nom
const localitesFiltres = ref([])
const compagnieFiltres = ref([])
const selectedCompagnie = ref(null) // objet complet
const selectedTypeBillet = ref(null)
const selectedPrix = ref(null)
const selectedHoraire = ref(null)
const disponibilite = ref(null); // null = pas encore vérifié
const passager = ref('moi'); // par défaut "moi"
const showAutresFields = ref(false);
const  paiement=ref('');
const titulaire=ref('');
const compte=ref('');

// Champs supplémentaires pour le cas "autres"
const nom = ref('');
const adresse_autre = ref('');
const telephone_autre = ref('');

const showToast = ref(false);
const toastMessage = ref('');
const toastColor = ref('success'); // 'success', 'danger', 'warning', etc.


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
const checkPassager = () => {
  showAutresFields.value = passager.value === "autres";
};

/* ----------------------- 💳 PAIEMENT ----------------------- */
const showPopover = ref(false);
const openPaymentPopover = () => (showPopover.value = true)


const selectPayment = (mode) => {
  paiement.value = mode;  // ✅ Utiliser .value pour modifier le ref
  showPopover.value = false;
};

const closeModal = () => showModal.value = false

const toUppercaseNom = (event) => {
  nom.value = event.target.value.toUpperCase();
};

// Charger localités selon le trajet (API)
const chargerLocalitesTrajet = async (id_trajet) => {
  showLoading.value = true
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php', {
      params: {
        action: 'localites',
        id_trajet
      }
    })
    localitesFiltres.value = res.data // [{id_loc, nom_loc, distance}, ...]
  } catch (error) {
    console.error(error)
    localitesFiltres.value = []
  } finally {
    showLoading.value = false
  }
}

const ChargerCompagnie = async (id_loc, id_trajet) => {
  showLoading.value = true
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php', {
      params: {
        action: 'compagnie',
        id_loc,
        id_trajet,
      }
    })
    // Stocker les compagnies récupérées
    compagnieFiltres.value = res.data // [{nom_comp}, ...]
  } catch (error) {
    console.error(error)
    compagnieFiltres.value = []
  } finally {
    showLoading.value = false
  }
}
// Confirmation réservation
const confirmReservation = () => {
  if(!selectedLocaliteNom.value || !selectedTrajet.value.date){
    alert('Veuillez remplir tous les champs !')
    return
  }

  alert(`Réservation confirmée pour le trajet ${selectedTrajet.value.depart_trajet} → ${selectedTrajet.value.arrive_trajet} vers la localité ${selectedLocaliteNom.value}`)
  closeModal()
}

// Charger trajets et horaires
onMounted(async () => {
  try {
    const resTrajets = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=affichertrajets')
    trajets.value = resTrajets.data
  } catch (error) {
    console.error(error)
  }
})

// Fonction qui récupère le prix par requête
const afficherPrix = async () => {
  if (!selectedCompagnie.value || !selectedTypeBillet.value) return

  showLoading.value = true
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php', {
      params: {
        action: 'prix',
        id_comp: selectedCompagnie.value.id_comp,
        id_loc: selectedLocalite.value,  // ou selectedLocaliteNom selon ton v-model
        id_trajet: selectedTrajet.value.id_trajet,
        type: selectedTypeBillet.value     // aller ou aller_retour
      }
    })
    // ton API retournera un seul prix
    selectedPrix.value = res.data.prix 
  } catch (error) {
    console.error(error)
    selectedPrix.value = null
  } finally {
    showLoading.value = false
  }
}


const capitalizePrenom = (event) => {
  const value = event.target.value
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase()); // majuscule après chaque espace
  adresse_autre.value = value;
};


const verifierDate = async () => {
  if (!selectedHoraire.value || !selectedTrajet.value.date) return;

  try {
    const res = await axios.post('http://localhost/projet/ionic/traitcli/api.php?action=verifier_date', {
      id_hor: selectedHoraire.value,
      date_depart: selectedTrajet.value.date
    });

    // stocker le résultat dans une variable reactive
    disponibilite.value = res.data.disponible;
    console.log(res.data.message);

  } catch (error) {
    disponibilite.value = false;
    if (error.response && error.response.status === 422) {
      alert(error.response.data.message);
    } else {
      console.error(error);
    }
  }
};


const loadHoraires = async () => {
  if (!selectedCompagnie.value) return;

  try {
    const response = await axios.get(
      `http://localhost/projet/ionic/traitcli/api.php?action=compagniclientes&id_comp=${selectedCompagnie.value.id_comp}`,
      { withCredentials: true }
    );
    heures.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des horaires:', error);
  }
};



// Format heure (ex: "06:00:00" → "6H")
const formatHeure = val => val ? `${parseInt(val.split(':')[0])}H` : ''

const goToStep2 = () => {
  if(!selectedLocalite.value || !selectedTrajet.value.date || !selectedCompagnie.value || !selectedTypeBillet.value || !selectedHoraire.value){
    alert('Veuillez remplir tous les champs avant de passer à la confirmation !')
    return
  }

  // Trouver le nom de la localité pour affichage
  const loc = localitesFiltres.value.find(l => l.id_loc === selectedLocalite.value)
  selectedLocaliteNom.value = loc ? loc.nom_loc : ''

  reservationStep.value = 2
}

// Réinitialiser l'étape à l'ouverture
const openModal = async (trajet) => {
  selectedTrajet.value = { ...trajet, date: '' }
  selectedLocalite.value = null
  selectedLocaliteNom.value = null
  localitesFiltres.value = []
  compagnieFiltres.value = []
  selectedCompagnie.value = null
  selectedTypeBillet.value = null
  selectedPrix.value = null
  selectedHoraire.value = null
  disponibilite.value = null
  reservationStep.value = 1

  showModal.value = true
  await chargerLocalitesTrajet(trajet.id_trajet)
}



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


// 🔹 Retourne le code USSD à afficher
const getPaymentCode = (mode) => {
  switch (mode) {
    case 'Orange Money':
      return '*144*48*566#'
    case 'Moov Money':
      return '*555*1*1#'
    case 'Sank Pay':
      return '*123#'
    case 'Coris Money':
      return '*555*4#'
    default:
      return ''
  }
}

// 🔹 Retourne une couleur différente par service
const getPaymentColor = (mode) => {
  switch (mode) {
    case 'Orange Money':
      return '#ff8800' // orange vif
    case 'Moov Money':
      return '#00b050' // vert Moov
    case 'Sank Pay':
      return '#003399' // bleu foncé
    case 'Coris Money':
      return '#c71f25' // rouge coris
    default:
      return '#f4f4f4'
  }
}


const formatPhoneNumber = (event) => {
  let value = event.target.value.replace(/\D/g, ''); // supprime tout sauf les chiffres
  if (value.length > 8) value = value.substring(0, 8); // limite à 8 chiffres

  // formate en paires : "55667676" → "55 66 76 76"
  const formatted = value.replace(/(\d{2})(?=\d)/g, '$1 ').trim();

  compte.value = formatted; // met à jour le modèle
};

// 🔹 Texte d’accompagnement
const getPaymentText = (mode) => {
  switch (mode) {
    case 'Orange Money':
      return 'Composez le code suivant pour valider votre paiement :'
    case 'Moov Money':
      return 'Utilisez ce code sur Moov Money :'
    case 'Sank Pay':
      return 'Effectuez votre paiement via Sank Pay avec ce code :'
    case 'Coris Money':
      return 'Paiement disponible via Coris Money :'
    default:
      return ''
  }
}

const reservation = async () => {
  // Vérifier que tous les champs obligatoires sont remplis
  if (
    !selectedTrajet.value?.id_trajet ||
    !selectedLocalite.value ||
    !selectedCompagnie.value?.id_comp ||
    !selectedTypeBillet.value ||
    !selectedHoraire.value ||
    !selectedTrajet.value.date ||
    !paiement.value ||
    !compte.value ||
    !titulaire.value
  ) {
    toastMessage.value = 'Veuillez remplir tous les champs obligatoires !';
    toastColor.value = 'danger';
    showToast.value = true;
    return;
  }

  const reservationData = {
    id_trajet: selectedTrajet.value.id_trajet,
    id_localite: selectedLocalite.value,
    compagnie: {
      id_comp: selectedCompagnie.value.id_comp,
      nom_comp: selectedCompagnie.value.nom_comp
    },
    type_billet: selectedTypeBillet.value,
    prix: selectedPrix.value,
    horaire: selectedHoraire.value,
    date_depart: selectedTrajet.value.date,
    passager: passager.value,
    nom: showAutresFields.value ? nom.value : 'Moi',
    adresse_autre: showAutresFields.value ? adresse_autre.value : null,
    telephone_autre: telephone_autre.value ? telephone_autre.value.replace(/\s/g, '') : null,
    paiement: paiement.value,
    compte: compte.value.replace(/\s/g, ''), // ✅ nettoie les espaces
    titulaire: titulaire.value,
  };

  showLoading.value = true;

try {
  const res = await axios.post(
    'http://localhost/projet/ionic/traitcli/api.php?action=confirmer_reservation',
    reservationData,
    { withCredentials: true }
  );

  if (res.data.success === false) {
    // 🚫 Cas d’erreur côté serveur (ex: heure dépassée)
    toastMessage.value = res.data.message || 'Une erreur est survenue.';
    toastColor.value = 'warning'; // ou 'danger'
  } else {
    // ✅ Succès
    toastMessage.value = res.data.message || 'Réservation effectuée avec succès !';
    toastColor.value = 'success';

    // Fermer modal et réinitialiser les champs
    closeModal();
    selectedTrajet.value = {};
    selectedLocalite.value = null;
    selectedLocaliteNom.value = null;
    selectedCompagnie.value = null;
    selectedTypeBillet.value = null;
    selectedPrix.value = null;
    selectedHoraire.value = null;
    disponibilite.value = null;
    passager.value = 'moi';
    showAutresFields.value = false;
    paiement.value = '';
    compte.value = '';
    titulaire.value = '';
    nom.value = '';
    adresse_autre.value = '';
    telephone_autre.value = '';
    reservationStep.value = 1;
  }

} catch (err) {
  console.error('❌ Erreur lors de la réservation :', err);
  toastMessage.value = err.response?.data?.message || 'Erreur lors de la réservation.';
  toastColor.value = 'danger';
} finally {
  showLoading.value = false;
  showToast.value = true;

  setTimeout(() => showToast.value = false, 2000);
}

};


const formatTelephone = (event) => {
  // Récupère la valeur, supprime tout sauf les chiffres
  let value = event.target.value.replace(/\D/g, '');

  // Limite à 8 chiffres (ou adapte selon ton format)
  value = value.substring(0, 8);

  // Ajoute un espace tous les 2 chiffres
  value = value.replace(/(\d{2})(?=\d)/g, '$1 ');

  // Met à jour la valeur dans le v-model
  telephone_autre.value = value;
};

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
