<template>
  <ion-page>
     <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Modifier Profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur" >
      <ion-card>
        <ion-card-header class="titre">Information à Modifier</ion-card-header>

        <ion-card-content>
          <ion-input
            v-model="nom"
            @ionBlur="nom = nom.toUpperCase()"
            label="Nom"
            type="text"
            label-placement="floating"
            fill="outline"
            placeholder="Entrez votre nom"
            class="form-field custom-focus"
          />

          <ion-input
            v-model="prenom"
            label="Prenom"
            type="text"
            label-placement="floating"
            fill="outline"
            placeholder="Entrez votre prénom"
           class="form-field custom-focus"
          />

          <ion-input
            v-model="email"
            label="Email"
            type="email"
            label-placement="floating"
            fill="outline"
            placeholder="exemple@mail.com"
           class="form-field custom-focus"
          />

          <ion-input
            :value="telephone"
            @input="formatPhone"
            label="Téléphone"
            type="text"
            label-placement="floating"
            fill="outline"
            placeholder="Numéro de téléphone ici"
           class="form-field custom-focus"
          />

          <ion-input
            v-model="mdp"
            label="Mot de passe"
            type="password"
            label-placement="floating"
            fill="outline"
            placeholder="Mot de passe"
           class="form-field custom-focus"
          />

          <ion-button expand="block" class="ion-margin-top btn-login" @click="mettreAJourProfil">
            Modifier
          </ion-button>

          <ion-toast
            :is-open="toastOpen"
            :message="toastMessage"
            :color="toastColor"
            :duration="3000"
            @didDismiss="toastOpen = false"
          />
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput,
  IonButton, IonButtons, IonToast, IonCard, IonCardHeader, IonCardContent,
  IonIcon
} from '@ionic/vue';
import axios from 'axios';
import { arrowBackOutline } from 'ionicons/icons';

const nom = ref('');
const prenom = ref('');
const email = ref('');
const telephone = ref('');
const mdp = ref('');

const toastOpen = ref(false);
const toastMessage = ref('');
const toastColor = ref('primary');

const showToast = (message: string, color = 'primary') => {
  toastMessage.value = message;
  toastColor.value = color;
  toastOpen.value = true;
};

// Charger les infos utilisateur au montage
onMounted(async () => {
  try {
    const response = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=profil', {
      withCredentials: true,
    });
    if (response.data.success) {
      nom.value = response.data.user.nom;
      prenom.value = response.data.user.prenom;
      email.value = response.data.user.email;
      telephone.value = formatNumero(response.data.user.tel);
    } else {
      showToast("Échec du chargement du profil", 'danger');
    }
  } catch (error) {
    showToast("Erreur lors du chargement", 'danger');
  }
});

// Format téléphone avec espaces : 12 34 56 78
function formatPhone(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  telephone.value = digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
}

function formatNumero(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  return digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
}

// Enregistrer
async function mettreAJourProfil() {
  if (!nom.value || !prenom.value || !email.value || !telephone.value) {
    showToast('Tous les champs doivent être remplis', 'danger');
    return;
  }

  try {
    const response = await axios.post('http://localhost/projet/ionic/traitcli/api.php?action=modifier_profil', {
      nom: nom.value,
      prenom: prenom.value,
      email: email.value,
      tel: telephone.value.replace(/\s/g, ''), // Retirer espaces
      mdp: mdp.value,
    }, {
      withCredentials: true
    });

    if (response.data.success) {
      showToast(response.data.message, 'success');
     
    } else {
      showToast(response.data.message, 'danger');
    }
  } catch (error) {
    showToast('Erreur de connexion au serveur.', 'danger');
  }
}
</script>

<style scoped>
.titre {
  font-weight: 600;
  font-size: 20px;
  color: #6B8E23;
  text-align: center;
}

.form-field {
  margin-bottom: 16px; color: #6B8E23; 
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


.background{
--background: #6b8e23;
  color: white;
}

.couleur { --background: #f1fdf5; }
ion-input.custom-focus { --highlight-color-focused: #6B8E23; --color-focused: #6B8E23; }
</style>
