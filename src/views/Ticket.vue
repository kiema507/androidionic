<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Reserver un ticket</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur">
         <ion-card class="login-card">
        <div id="header">
          <h1>TICKET EXPRESS</h1>
          <span>Reserver un ticket</span>
        </div>

        <ion-card-content>
          <ion-input
            v-model="nom_util"
            type="text"
        
            @blur="v$.nom_util.$touch()"
            label="Nom utilisateur"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre nom de famille ici"
            class="form-field custom-focus"
            autocomplete="username"
            :class="{ 'ion-invalid': v$.nom_util.$error && v$.nom_util.$dirty }"
          />
          <ion-text color="danger" v-if="v$.nom_util.$error && v$.nom_util.$dirty">
            <p v-if="v$.nom_util.required.$invalid">Le nom est requis.</p>
          </ion-text>

          <ion-input
            v-model="prenom_util" type="text" @blur="v$.nom_util.$touch()" label="Prenom utilisateur"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre prenom ici"
            class="form-field custom-focus"
            autocomplete="username"
            :class="{ 'ion-invalid': v$.prenom_util.$error && v$.prenom_util.$dirty }"
          />
          <ion-text color="danger" v-if="v$.prenom_util.$error && v$.prenom_util.$dirty">
            <p v-if="v$.prenom_util.required.$invalid">Le prenom est requis.</p>
          </ion-text>

          <ion-input
            v-model="formattedPhone"
            type="tel"
        
            @blur="v$.tel.$touch()"
            label="Numéro de téléphone"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre numéro de téléphone ici"
            class="form-field custom-focus"
            autocomplete="username"
            :class="{ 'ion-invalid': v$.tel.$error && v$.tel.$dirty }"
          />
          <ion-text color="danger" v-if="v$.tel.$error && v$.tel.$dirty">
            <p v-if="v$.tel.required.$invalid">Le numéro de téléphone est requis.</p>
          </ion-text>

            <ion-input
            v-model="email_util" type="email" @blur="v$.email_util.$touch()" label="Email utilisateur"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre email ici"
            class="form-field custom-focus"
            autocomplete="username"
            :class="{ 'ion-invalid': v$.email_util.$error && v$.email_util.$dirty }"
          />
          <ion-text color="danger" v-if="v$.email_util.$error && v$.email_util.$dirty">
            <p v-if="v$.email_util.required.$invalid">L'email est requis.</p>
          </ion-text>

          <ion-text color="danger" v-if="v$.email_util.$error && v$.email_util.$dirty">
            <p v-if="v$.email_util.email.$invalid">Email invalide.</p>
          </ion-text>
  <ion-input
    v-model="num_cnib"
    type="text"
    @blur="v$.num_cnib.$touch()"
    label="Numero CNIB"
    label-placement="floating"
    fill="outline"
    placeholder="Saisir votre numero CNIB ici"
    class="form-field custom-focus"
    autocomplete="username"
    :class="{ 'ion-invalid': v$.num_cnib.$error && v$.num_cnib.$dirty }"
    @ionInput="formatCNIB"
    @ionBlur="autoCompleteCNIB"
    maxlength="9"
  />
          <ion-text color="danger" v-if="v$.num_cnib.$error && v$.num_cnib.$dirty">
            <p v-if="v$.num_cnib.required.$invalid">La cnib est requis.</p>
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



          <ion-button expand="block" class="ion-margin-top btn-login" @click="login">
            Enregistrer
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

import {
  IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
  IonCard, IonCardContent, IonInput, IonButton, IonIcon, IonText, IonToast,IonButtons
} from '@ionic/vue'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { eyeOutline, eyeOffOutline,arrowBackOutline} from 'ionicons/icons'
import useVuelidate from '@vuelidate/core'
import { required, minLength, maxLength,email } from '@vuelidate/validators'

// Données
const tel = ref('');
const password = ref('');
const showPassword = ref(false);
const router = useRouter();
const nom_util = ref('');
const prenom_util = ref('');
const email_util = ref('');
const num_cnib = ref('');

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
  nom_util:{required,minLength: minLength(2)},
  prenom_util:{required,minLength: minLength(3),maxLength:maxLength(60)},
  tel: { required },
  email_util:{ required,email},
  num_cnib:{required},
  password: { required, minLength: minLength(4), maxLength: maxLength(12) }
}
const v$ = useVuelidate(rules, { tel, password ,nom_util,prenom_util,email_util,num_cnib})

// Toggle mot de passe
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

// Format en direct pendant la saisie
const formatCNIB = (event) => {
  let value = (event.detail.value || "").toUpperCase();

  // Supprimer tout ce qui n'est pas chiffre, sauf la première lettre
  if (!value.startsWith("B")) {
    // Si le premier caractère n'est pas B, on le remplace par B
    value = "B" + value.replace(/[^0-9]/g, "");
  } else {
    // Si ça commence par B, on garde B + uniquement les chiffres derrière
    value = "B" + value.substring(1).replace(/[^0-9]/g, "");
  }

  // Limiter à B + 7 chiffres
  value = value.substring(0, 8);

  num_cnib.value = value;
};

// Complète avec des zéros au blur
const autoCompleteCNIB = () => {
  const match = num_cnib.value.match(/^B(\d{1,8})$/);
  if (match) {
    num_cnib.value = "B" + match[1].padStart(8, "0");
  }
};

// Connexion
async function login() {
  v$.value.$touch()
  const valid = await v$.value.$validate()
  if (!valid) {
    showToast('Veuillez remplir correctement tous les champs.', 'danger')
    return
  }

    try {
    const response = await axios.post(
      'http://localhost/projet/ionic/traitement/api.php?action=connecter',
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
      router.push('/menupage'); // redirection si besoin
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
  --background: linear-gradient(#6B8E23,#6B8E23);;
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
  font-weight: 700;
  font-size: 20px;
  color: #6B8E23;
}
img {
  margin-top: 10px;
  width: 160px;
  height: 160px;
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
.btn-login {
  margin-bottom: 20px;
  height: 44px;
  --border-radius: 10px;
  --padding-start: 24px;
  --padding-end: 24px;
  font-weight: bold;
  letter-spacing: 0.5px;
  --background:linear-gradient(#6B8E23,#6B8E23);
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
