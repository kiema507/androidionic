<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Réserver un ticket</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur">
      <!-- Étape 1 : Informations utilisateur -->
      <ion-card v-if="step === 1" class="login-card">
        <div id="header">
          <h1>TICKET EXPRESS</h1>
          <span>Réserver un ticket</span>
        </div>

        <ion-card-content>
         <!-- Sélecteur des compagnies -->
  <ion-select
    v-model="id_comp"
    label="Sélectionner la compagnie"
    label-placement="floating"
    fill="outline"
    class="form-field custom-focus green-select"
    interface="popover"
    @ionChange="chargerTrajetClients"
  >
    <ion-select-option
      v-for="c in compagnies"
      :key="c.id_comp"
      :value="c.id_comp"
    >
      {{ c.nom_comp }}
    </ion-select-option>
  </ion-select>

  <!-- Sélecteur des trajets -->
  <ion-select
    v-if="trajets.length > 0"
    v-model="id_trajet"
    label="Sélectionner le trajet"
    label-placement="floating"
    fill="outline"
    class="form-field custom-focus green-select"
    interface="popover"
    @ionChange="chargerLocalites"
  >
    <ion-select-option
      v-for="t in trajets"
      :key="t.id_trajet"
      :value="t.id_trajet"
    >
      {{ t.depart_trajet }} → {{ t.arrive_trajet }}
    </ion-select-option>
  </ion-select>

          <!-- Sélecteur des localités -->
           <div  v-if="localites.length > 0">
          <ion-select
            v-model="id_loc"
            label="Sélectionner destination" 
            label-placement="floating" 
            fill="outline" 
            class="form-field custom-focus green-select"
            interface="popover"  @ionChange="chargerHeuresLocalite" 
          >
            <ion-select-option
              v-for="l in localites"
              :key="l.id_loc"
              :value="l.id_loc"
            >
              {{ l.nom_loc }}
            </ion-select-option>
          </ion-select>
          </div> 

                     <ion-select
            v-model="type_billet"
            label="Sélectionner le type du billet"
            label-placement="floating"
            fill="outline"
            interface="popover"
            class="form-field custom-focus green-select"
            @ionChange="chargerPrix"
          >
            <ion-select-option value="aller">Aller</ion-select-option>
            <ion-select-option value="aller_retour">Aller-Retour</ion-select-option>
          </ion-select>

                    <!-- Prix automatiquement mis à jour -->
          <ion-input
            v-model="prix"
            type="number"
            label="Prix du ticket"
            label-placement="floating"
            fill="outline"
            readonly
            class="form-field custom-focus"
          ></ion-input>
    <!-- Bouton final -->

           <ion-select
             v-if="heures.length > 0"
             v-model="id_hor"
            label="Sélectionner l'heure de depart" 
            label-placement="floating" 
            fill="outline" 
            class="form-field custom-focus green-select"
            interface="popover"  >
            <ion-select-option
    v-for="h in heures"
    :key="h"
    :value="h"
  >
    {{ h }}
  </ion-select-option>
          </ion-select>

          <ion-input type="date" label="Date du Voyage" label-placement="floating" fill="outline" class="form-field custom-focus green-select" />



         
          <!-- Bouton suivant -->
          <ion-button
            expand="block"
            class="ion-margin-top btn-login"
            @click="goToReservation"
          >
            Suivant
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Étape 2 : Informations de réservation -->
    <ion-card v-if="step === 2" class="reservation-card">
  <div id="header">
    <h2>Informations de réservation</h2>
  </div>

  <ion-card-content>
    <!-- Sélecteur du type de billet -->
    


    <ion-button
      expand="block"
      class="ion-margin-top btn-login"
      @click="enregistrerReservation"
    >
      Confirmer la réservation
    </ion-button>

    <!-- Retour -->
    <ion-button
      expand="block"
      fill="outline"
      color="medium"
      class="ion-margin-top"
      @click="step = 1"
    >
      Retour
    </ion-button>
  </ion-card-content>
</ion-card>
      <!-- Toast -->
      <ion-toast
        :is-open="toastOpen"
        :message="toastMessage"
        :color="toastColor"
        :duration="3000"
        @didDismiss="toastOpen = false"
      />
    </ion-content>
  </ion-page>
</template>


<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import useVuelidate from '@vuelidate/core';
import { required } from '@vuelidate/validators';
import { arrowBackOutline } from 'ionicons/icons';
import { toastController } from '@ionic/vue';

// --- Ionic components ---
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonIcon, IonCard, IonCardContent, IonSelect,
  IonSelectOption, IonInput, IonToast
} from '@ionic/vue';

// ======= Références =======
const step = ref(1);
const id_comp = ref(null);
const id_trajet = ref(null);
const id_loc = ref(null);
const id_hor = ref(null);
const type_billet = ref(null);
const prix = ref(0);
const compagnies = ref([]);
const trajets = ref([]);
const localites = ref([]);
const heures = ref([]);

// ======= Toast =======
const toastOpen = ref(false);
const toastMessage = ref('');
const toastColor = ref('primary');

const showToast = async (message, color = 'primary') => {
  const toast = await toastController.create({
    message,
    duration: 2000,
    color
  });
  toast.present();
};

// ======= Validation =======
const rules = {
  id_comp: { required },
  id_trajet: { required },
  id_loc: { required }
};
const v$ = useVuelidate(rules, { id_comp, id_trajet, id_loc });

// ======= Charger les compagnies =======
const chargerCompagnies = async () => {
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=compagnies');
    compagnies.value = res.data;
  } catch (err) {
    console.error(err);
    showToast('Erreur lors du chargement des compagnies', 'danger');
  }
};

// ======= Charger les trajets d’une compagnie =======
const chargerTrajetClients = async () => {
  if (!id_comp.value) return;
  try {
    const res = await axios.get(
      `http://localhost/projet/ionic/traitcli/api.php?action=trajetclients&id_comp=${id_comp.value}`
    );
    trajets.value = res.data;
  } catch (err) {
    console.error(err);
    showToast('Erreur lors du chargement des trajets', 'danger');
  }
};

// ======= Charger les localités d’un trajet =======
const chargerLocalites = async () => {
  if (!id_trajet.value) return;
  try {
    const response = await axios.get(
      `http://localhost/projet/ionic/traitcli/api.php?action=localitereses&id_trajet=${id_trajet.value}`
    );
    console.log('✅ Données localités :', response.data);
    localites.value = response.data.data ?? response.data ?? [];
  } catch (err) {
    console.error(err);
    showToast('Erreur lors du chargement des localités', 'danger');
  }
};



// ======= Charger les heures d’une localité =======
const chargerHeuresLocalite = async () => {
  if (!id_loc.value) return;

  try {
    const res = await axios.get(
      `http://localhost/projet/ionic/traitcli/api.php?action=heures_localite&id_loc=${id_loc.value}`
    );

    console.log('🕒 Réponse heures :', res.data);

    // ✅ On s'assure que ce soit toujours un tableau
    if (Array.isArray(res.data)) {
      heures.value = res.data;
    } else if (res.data && Array.isArray(res.data.data)) {
      heures.value = res.data.data;
    } else {
      heures.value = [];
    }

    console.log('✅ Heures chargées :', heures.value);

    // On recalcule le prix seulement si les heures sont bien là
    if (heures.value.length > 0) {
      chargerPrix();
    } else {
      showToast('Aucune heure disponible pour cette localité', 'warning');
    }

  } catch (err) {
    console.error('❌ Erreur lors du chargement des heures :', err);
    showToast('Erreur lors du chargement des heures', 'danger');
    heures.value = [];
  }
};

// ======= Charger le prix selon le type de billet =======
const chargerPrix = () => {
  console.log('🔍 type_billet:', type_billet.value, 'id_loc:', id_loc.value);

  const loc = localites.value.find(l => l.id_loc == id_loc.value);
  console.log('✅ Localité trouvée :', loc);

  if (!loc) {
    showToast('Aucune donnée de prix trouvée pour cette localité', 'warning');
    prix.value = 0;
    return;
  }

  if (type_billet.value === 'aller') {
    prix.value = loc.prix_aller ?? 0;
  } else if (type_billet.value === 'aller_retour') {
    prix.value = loc.prix_aller_retour ?? 0;
  }

  console.log('💰 Prix calculé :', prix.value);
};


// ======= Étapes =======
const goToReservation = async () => {
  await v$.value.$validate();
  if (v$.value.$invalid) {
    showToast('Veuillez remplir correctement toutes les informations.', 'danger');
    return;
  }
  step.value = 2;
};

// ======= Initialisation =======
onMounted(() => {
  chargerCompagnies();
});
</script>


<style scoped>
.background {
  --background: linear-gradient(#6b8e23, #6b8e23);
  color: white;
}

.couleur {
  --background: #f1fdf5;
}

#header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}
h1 {
  font-weight: 900;
  font-size: 26px;
  color: #6b8e23;
}
span {
  font-weight: 700;
  font-size: 20px;
  color: #6b8e23;
}
.form-field {
  margin-bottom: 16px;
  color: #6b8e23;
}
.login-card {
  margin-top: 60px;
}
.btn-login {
  margin-bottom: 20px;
  height: 44px;
  --border-radius: 10px;
  font-weight: bold;
  letter-spacing: 0.5px;
  --background: linear-gradient(#6b8e23, #6b8e23);
}
ion-input.custom-focus,
ion-select.custom-focus {
  --highlight-color-focused: #6b8e23;
  --color-focused: #6b8e23;
}
.green-select {
  --color: #2e7d32;
  --placeholder-color: #2e7d32;
  --border-radius: 10px;
}
</style>
