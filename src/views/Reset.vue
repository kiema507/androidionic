<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background ">
        <ion-title>Réinitialisation</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding couleur" :fullscreen="true">
      <ion-card class="reset-card">
        <ion-card-header>
          <ion-card-title class="titre ion-text-center">Réinitialiser mot de passe</ion-card-title>
        </ion-card-header>

        <ion-card-content>
          <div v-if="currentStep === 1">
            <ion-input
              v-model="email_util"
              label="Email"
              label-placement="floating"
              fill="outline"
              class="form-field custom-focus"
              type="email"
              @blur="v$.email_util.$touch()"
              :class="{ 'ion-invalid': v$.email_util.$error && v$.email_util.$dirty }"
              placeholder="Veuillez saisir votre email ici"
            />
            <ion-text color="danger" v-if="v$.email_util.$error && v$.email_util.$dirty">
              <p v-if="v$.email_util.required.$invalid">Email requis.</p>
              <p v-if="v$.email_util.email.$invalid">Email invalide.</p>
            </ion-text>

            <ion-text color="medium" class="ion-text-end " style="display: block; margin-top: -8px; margin-bottom: 16px;">
              <a @click.prevent="login" href="#" style="font-size: 14px;">Retour Login</a>
            </ion-text>

            <ion-button expand="block"  class="ion-margin-top btn-login" @click="submitReset">
              <ion-icon :icon="mailOutline"></ion-icon>
              Envoyer 
            </ion-button>
          </div>

          <div v-if="currentStep === 2">
            <ion-input
              v-model="token"
              label="Code de vérification (token)"
              label-placement="floating"
              fill="outline"
              class="form-field"
              type="text"
              @blur="v$.token.$touch()"
              :class="{ 'ion-invalid': v$.token.$error && v$.token.$dirty }"
              placeholder="Veuillez saisir le code reçu par email"
            />
            <ion-text color="danger" v-if="v$.token.$error && v$.token.$dirty">
              <p v-if="v$.token.required.$invalid">Code de vérification requis.</p>
            </ion-text>

            <ion-button expand="block" color="primary" class="ion-margin-top" @click="verifyToken">
              <ion-icon :icon="mailOutline"></ion-icon>
              Vérifier le code
            </ion-button>
          </div>

          <div v-if="currentStep === 3">
            <ion-input
              v-model="newPassword"
              label="Nouveau mot de passe"
              label-placement="floating"
              fill="outline"
              class="form-field"
              type="password"
              @blur="v$.newPassword.$touch()"
              :class="{ 'ion-invalid': v$.newPassword.$error && v$.newPassword.$dirty }"
              placeholder="Saisissez votre nouveau mot de passe"
            />
            <ion-text color="danger" v-if="v$.newPassword.$error && v$.newPassword.$dirty">
              <p v-if="v$.newPassword.required.$invalid">Nouveau mot de passe requis.</p>
              <p v-if="v$.newPassword.minLength.$invalid">Le mot de passe doit contenir au moins 6 caractères.</p>
            </ion-text>

            <ion-input
              v-model="confirmPassword"
              label="Confirmer le mot de passe"
              label-placement="floating"
              fill="outline"
              class="form-field"
              type="password"
              @blur="v$.confirmPassword.$touch()"
              :class="{ 'ion-invalid': v$.confirmPassword.$error && v$.confirmPassword.$dirty }"
              placeholder="Confirmez votre nouveau mot de passe"
            />
            <ion-text color="danger" v-if="v$.confirmPassword.$error && v$.confirmPassword.$dirty">
              <p v-if="v$.confirmPassword.required.$invalid">Confirmation du mot de passe requise.</p>
              <p v-if="v$.confirmPassword.sameAsPassword.$invalid">Les mots de passe ne correspondent pas.</p>
            </ion-text>

            <ion-button expand="block" color="primary" class="ion-margin-top" @click="updatePassword">
              <ion-icon :icon="mailOutline"></ion-icon>
              Reinitialiser
            </ion-button>
          </div>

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
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonInput, IonButton, IonText, IonToast, IonIcon, IonButtons
} from '@ionic/vue';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { arrowBackOutline, mailOutline } from 'ionicons/icons';
import useVuelidate from '@vuelidate/core';
import { required, email, minLength, sameAs } from '@vuelidate/validators';


// Données
const email_util = ref('');
const token = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const currentStep = ref(1); // 1: email, 2: token, 3: new password

const router = useRouter();

// Toast
const toastOpen = ref(false);
const toastMessage = ref('');
const toastColor = ref('primary');
const showToast = (message: string, color = 'primary') => {
  toastMessage.value = message;
  toastColor.value = color;
  toastOpen.value = true;
};

// Validation Rules
const rules = computed(() => {
  if (currentStep.value === 1) {
    return {
      email_util: { required, email },
    };
  } else if (currentStep.value === 2) {
    return {
      token: { required },
    };
  } else { // currentStep.value === 3
    return {
      newPassword: { required, minLength: minLength(6) },
      confirmPassword: { required, sameAsPassword: sameAs(newPassword),
      },
    };
  }
});

const v$ = useVuelidate(rules, { email_util, token, newPassword, confirmPassword });

// --- Step 1: Submit Email for Reset ---
const submitReset = async () => {
  v$.value.$touch();
  const valid = await v$.value.$validate();
  if (!valid) {
    showToast('Veuillez remplir correctement les champs.', 'danger');
    return;
  }

  try {
    const response = await axios.post('http://localhost/projet/ionic/traitement/api.php?action=resetpassword', {
      email_util: email_util.value
    });

    if (response.data.success) {
      showToast('Un code de vérification a été envoyé à votre email.', 'success');
      currentStep.value = 2; // Move to token verification step
      v$.value.$reset(); // Reset validation state for next step
    } else {
      showToast(response.data.message || 'Erreur lors de l\'envoi de l\'email.', 'danger');
    }
  } catch (error) {
    showToast('Erreur serveur. Veuillez réessayer plus tard.', 'danger');
  }
};

// --- Step 2: Verify Token ---
// const verifyToken = async () => {
//   v$.value.$touch();
//   const valid = await v$.value.$validate();
//   if (!valid) {
//     showToast('Veuillez saisir le code de vérification.', 'danger');
//     return;
//   }

//   try {
//     const response = await axios.post('http://localhost/projet/ionic/traitement/api.php?action=verifytoken', {
//       email_util: email_util.value,
//       token: token.value
//     });

//     if (response.data.success) {
//       showToast('Code vérifié avec succès. Vous pouvez maintenant définir un nouveau mot de passe.', 'success');
//       currentStep.value = 3; // Move to new password step
//       v$.value.$reset(); // Reset validation state for next step
//     } else {
//       showToast(response.data.message || 'Code de vérification invalide.', 'danger');
//     }
//   } catch (error) {
//     showToast('Erreur serveur lors de la vérification du code.', 'danger');
//   }
// };

// --- Step 3: Update Password ---
// const updatePassword = async () => {
//   v$.value.$touch();
//   const valid = await v$.value.$validate();
//   if (!valid) {
//     showToast('Veuillez vérifier les mots de passe saisis.', 'danger');
//     return;
//   }

//   try {
//     const response = await axios.post('http://localhost/projet/ionic/traitement/api.php?action=updatepassword', {
//       email_util: email_util.value,
//       token: token.value,
//       newPassword: newPassword.value
//     });

//     if (response.data.success) {
//       showToast('Votre mot de passe a été mis à jour avec succès. Vous pouvez maintenant vous connecter.', 'success');
//       setTimeout(() => router.push('/'), 2000);
//     } else {
//       showToast(response.data.message || 'Erreur lors de la mise à jour du mot de passe.', 'danger');
//     }
//   } catch (error) {
//     showToast('Erreur serveur lors de la mise à jour du mot de passe.', 'danger');
//   }
// };


const login = () => {
  window.location.href = '/';
};
</script>

<style scoped>
.reset-card {
  margin-top: 60px;
  border-radius: 18px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
  padding: 10px 6px;
}
.form-field {
  margin-bottom: 16px;
}
ion-input.ion-invalid {
  --highlight-color-focused: red;
  --border-color: red;
}

.titre{
  font-weight: 600;
  font-size: 18px;
  color: #6B8E23;
  text-align: center;
}

ion-text a:hover {
  color: #6B8E23;
  text-decoration: none;
}
ion-text.ion-text-end {
  text-align: right;
}

ion-text a {
  text-decoration: none;
  font-weight: 500;
  color: #6B8E23;
  transition: color 0.3s ease;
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
  --background:linear-gradient(#6B8E23,#6B8E23);;
}

.background {
  --background: linear-gradient(#6B8E23,#6B8E23); 
  color: white;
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
