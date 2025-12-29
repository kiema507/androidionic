<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">

        <ion-title>Page de Connexion</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur" >
      <ion-card class="login-card">
        <div id="header">
          <h1>TICKET EXPRESS</h1>
          <span>Couper un billet sans se déplacer</span>
          <img src="/assets/logo.jpg" alt="Illustration de connexion" />
        </div>

        <ion-card-content>
          <ion-input
            v-model="formattedPhone" type="tel" @blur="v$.tel.$touch()"
            label="Numéro de téléphone"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre numéro de téléphone ici"
            class="form-field custom-focus"
            autocomplete="username"
            :class="{ 'ion-invalid': v$.tel.$error && v$.tel.$dirty }"
            maxlength="11"
          />
          <ion-text color="danger" v-if="v$.tel.$error && v$.tel.$dirty">
            <p v-if="v$.tel.required.$invalid">Le numéro de téléphone est requis.</p>
          </ion-text>

          <div style="position: relative;">
            <ion-input
              v-model="password"
              label="Mot de passe"
              label-placement="floating"
              :type="showPassword ? 'text' : 'password'"
              fill="outline"
              placeholder="Saisir votre mot de passe"
              class="form-field custom-focus"
              @blur="v$.password.$touch()"
              autocomplete="current-password"
              :class="{ 'ion-invalid': v$.password.$error && v$.password.$dirty }"
            />
            <ion-button
              fill="clear"
              size="small"
              @click="togglePassword"
              style="position: absolute; top: 10px; right: 10px; z-index: 2;"
              :aria-label="showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
              class="coul"
            >
              <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline" />
            </ion-button>
          </div>
          <ion-text color="danger" v-if="v$.password.$error && v$.password.$dirty">
            <p v-if="v$.password.required.$invalid">Le mot de passe est requis.</p>
            <p v-if="v$.password.minLength.$invalid">Minimum 4 caractères requis.</p>
            <p v-if="v$.password.maxLength.$invalid">Maximum 12 caractères requis.</p>
          </ion-text>


<ion-text color="medium" 
          style="display: flex; justify-content: space-between; margin-top: -8px; margin-bottom: 16px; font-size: 14px;">
  <a @click.prevent="goToRegister" href="#">S’inscrire</a>
  <a @click.prevent="goToResetPassword" href="#">Mot de passe oublié ?</a>
</ion-text>

          <ion-button expand="block" class="ion-margin-top btn-login" @click="login">
            Se connecter
          </ion-button>

          <!-- Toast pour feedback -->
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
import axios from 'axios'
import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonCard, IonCardContent, IonInput, IonButton, IonIcon, IonText, IonToast
,IonButtons} from '@ionic/vue'

import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { eyeOutline, eyeOffOutline, arrowBackOutline } from 'ionicons/icons'
import useVuelidate from '@vuelidate/core'
import { required, minLength, maxLength } from '@vuelidate/validators'

// Données
const tel = ref('')
const password = ref('')
const showPassword = ref(false)
const router = useRouter()

// Toast
const toastOpen = ref(false)
const toastMessage = ref('')
const toastColor = ref('primary')
const showToast = (message: string, color = 'primary') => {
  toastMessage.value = message
  toastColor.value = color
  toastOpen.value = true
}

// Format téléphone : affichage formaté mais on envoie sans espace
const formattedPhone = computed({
  get: () => tel.value.replace(/\D/g, '').replace(/(.{2})/g, '$1 ').trim(),
  set: (val: string) => {
    tel.value = val.replace(/\D/g, '').slice(0, 8)
  }
})

// Validation
const rules = {
  tel: { required },
  password: { required, minLength: minLength(4), maxLength: maxLength(12) }
}
const v$ = useVuelidate(rules, { tel, password })

// Toggle mot de passe
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

// Connexion
async function login() {
  v$.value.$touch()
  const valid = await v$.value.$validate()
  if (!valid) {
    showToast('Veuillez remplir correctement tous les champs.', 'danger')
    return
  }

    try {
      //  router.push('/tabs/card');
    const response = await axios.post(
      'http://localhost/projet/ionic/traitcli/api.php?action=connecter',
      {
        nom: tel.value,
        password: password.value
      },
      {
        withCredentials: true // 👈 obligatoire pour que PHP reçoive/envoie la session
      }
    );

    if (response.data.success) {
      // ✅ utilisateur connecté, session créée côté PHP
      router.push('/tabs/card'); // redirection si besoin
    } else {
      showToast(response.data.message || 'Identifiants incorrects.', 'danger')
    }
  } catch (err) {
    showToast('Erreur de connexion au serveur.', 'danger')
  }


}


const goToResetPassword = () => {
  // router.push('/reset_password')
  window.location.href='/reset_password';
}

  const goToRegister=()=> {
    // Rediriger vers la page d'inscription
     window.location.href='/inscription';
  }


</script>

<style scoped>
.background {
  --background: linear-gradient(#6B8E23,#6B8E23); 
  color: white;
}

.couleur{
  --background: #f1fdf5 ;
}


.coul{
  color: #6B8E23;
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
  color: #6B8E23;
}
span {
  font-weight: 400;
  font-size: 14px;
  color: #6B8E23;
  font-style: italic;
}
#header img {
  margin-top: 15px;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  border: 5px solid #6B8E23;
  object-fit: cover;
  transition: transform 0.3s ease;
}
#header img:hover {
  transform: scale(1.05) rotate(3deg);
}
img {
  margin-top: 10px;
  width: 90px;
  height: 90px;
  border-radius: 50%;
  border: 7px solid #6B8E23;
  object-fit: cover;
}
.form-field {
  margin-bottom: 16px;
  color: #6B8E23;
}
ion-input.ion-invalid {
  --highlight-color-focused: red;
  --border-color: red;
}
.login-card {
  margin-top: 60px;
  padding: 20px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(8px);
  transition: transform 0.2s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.15);
}

ion-text a {
  text-decoration: none;
  font-weight: 500;
  color: #6B8E23;
  transition: color 0.3s ease;
}
ion-text a:hover {
  color: #6B8E23;
  text-decoration: none;
}
ion-text.ion-text-end {
  text-align: right;
}
/* .btn-login {
  margin-bottom: 20px;
  height: 44px;
  --border-radius: 10px;
  --padding-start: 24px;
  --padding-end: 24px;
  font-weight: bold;
  letter-spacing: 0.5px;
  --background:linear-gradient(#6B8E23,#6B8E23);;
} */

.btn-login {
  --background: linear-gradient(135deg, #7cb342, #558b2f);
  color: white;
  font-weight: 600;
  border-radius: 12px;
  transition: transform 0.2s ease, box-shadow 0.3s ease;
}

.btn-login:hover {
  transform: scale(1.02);
  box-shadow: 0 6px 16px rgba(107, 142, 35, 0.3);
}


/* Supprimer le bleu par défaut sur le focus */
ion-input {
  --highlight-color-focused: transparent; /* pas de bordure bleue */
  --color-focused: inherit; /* texte garde la couleur normale */
}

/* Si tu veux mettre une couleur personnalisée au focus */
/* ion-input.custom-focus {
  --highlight-color-focused: #6B8E23;
  --color-focused: #6B8E23; 
} */

 ion-input.custom-focus {
  --background: #ffffff;
  --border-color: #6B8E23;
  --border-radius: 8px;
  --highlight-color-focused: #7cb342;
  --padding-start: 12px;
  --padding-end: 12px;
  transition: all 0.2s ease;
}


</style>
