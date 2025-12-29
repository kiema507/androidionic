<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/home" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Page Inscription</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur">
      <ion-card class="login-card">
        <div id="header">
          <h1>TICKET EXPRESS</h1>
          <span>Inscription</span>
        </div>

        <ion-card-content>
          <!-- NOM -->
          <ion-input
            v-model="nom_util"
            type="text"
            @blur="v$.nom_util.$touch()"
            label="Nom utilisateur"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre nom de famille"
            class="form-field custom-focus"
            autocomplete="username"
            @input="toUpperCaseNom"
            :class="{ 'ion-invalid': v$.nom_util.$error && v$.nom_util.$dirty }"
          />
          <ion-text color="danger" v-if="v$.nom_util.$error && v$.nom_util.$dirty">
            <p v-if="v$.nom_util.required.$invalid">Le nom est requis.</p>
          </ion-text>

          <!-- PRÉNOM -->
          <ion-input
            v-model="prenom_util"
            type="text"
            @blur="v$.prenom_util.$touch()"
            label="Prénom utilisateur"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre prénom"
            class="form-field custom-focus"
            autocomplete="username"
            @input="capitalizePrenom"
            :class="{ 'ion-invalid': v$.prenom_util.$error && v$.prenom_util.$dirty }"
          />
          <ion-text color="danger" v-if="v$.prenom_util.$error && v$.prenom_util.$dirty">
            <p v-if="v$.prenom_util.required.$invalid">Le prénom est requis.</p>
          </ion-text>

          <!-- TÉLÉPHONE -->
          <ion-input
            v-model="formattedPhone"
            type="tel"
            @blur="v$.tel.$touch()"
            label="Numéro de téléphone"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre numéro de téléphone"
            class="form-field custom-focus"
            autocomplete="tel"
            maxlength="11"
            :class="{ 'ion-invalid': v$.tel.$error && v$.tel.$dirty }"
          />
          <ion-text color="danger" v-if="v$.tel.$error && v$.tel.$dirty">
            <p v-if="v$.tel.required.$invalid">Le numéro de téléphone est requis.</p>
          </ion-text>

          <!-- EMAIL -->
          <ion-input
            v-model="email_util"
            type="email"
            @blur="v$.email_util.$touch()"
            label="Email utilisateur"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre email"
            class="form-field custom-focus"
            autocomplete="email"
            :class="{ 'ion-invalid': v$.email_util.$error && v$.email_util.$dirty }"
          />
          <ion-text color="danger" v-if="v$.email_util.$error && v$.email_util.$dirty">
            <p v-if="v$.email_util.required.$invalid">L'email est requis.</p>
            <p v-if="v$.email_util.email.$invalid">Email invalide.</p>
          </ion-text>

          <!-- CNIB -->
          <ion-input
            v-model="num_cnib"
            type="text"
            @ionInput="formatCNIB"
            @keypress="onlyDigitsAfterB"
            @ionBlur="autoCompleteCNIB"
            @blur="v$.num_cnib.$touch()"
            label="Numéro CNIB"
            label-placement="floating"
            fill="outline"
            placeholder="Saisir votre numéro CNIB"
            class="form-field custom-focus"
            autocomplete="off"
            maxlength="9"
            :class="{ 'ion-invalid': v$.num_cnib.$error && v$.num_cnib.$dirty }"
          />
          <ion-text color="danger" v-if="v$.num_cnib.$error && v$.num_cnib.$dirty">
            <p v-if="v$.num_cnib.required.$invalid">La CNIB est requise.</p>
            <p v-if="v$.num_cnib.cnibFormat.$invalid">Format invalide (ex: B12345678).</p>
          </ion-text>

          <!-- MOT DE PASSE -->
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
              autocomplete="new-password"
              :class="{ 'ion-invalid': v$.password.$error && v$.password.$dirty }"
            />
            <ion-button
              fill="clear"
              size="small"
              @click="togglePassword"
              style="position: absolute; top: 10px; right: 10px;"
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

          <!-- BOUTON -->
          <ion-button expand="block" class="ion-margin-top btn-login" @click="register">
            Enregistrer
          </ion-button>

          <!-- TOAST -->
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
  IonCard, IonCardContent, IonInput, IonButton, IonIcon, IonText, IonToast, IonButtons
} from '@ionic/vue'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { eyeOutline, eyeOffOutline, arrowBackOutline } from 'ionicons/icons'
import useVuelidate from '@vuelidate/core'
import { required, minLength, maxLength, email, helpers } from '@vuelidate/validators'
import axios from "axios"

const router = useRouter()

/* ----------------------------------------------
   🧾 Données
---------------------------------------------- */
const nom_util = ref('')
const prenom_util = ref('')
const tel = ref('')
const email_util = ref('')
const num_cnib = ref('')
const password = ref('')
const showPassword = ref(false)
const cnibFormat = helpers.regex(/^B\d{8}$/)

/* ----------------------------------------------
   📱 Toasts
---------------------------------------------- */
const toastOpen = ref(false)
const toastMessage = ref('')
const toastColor = ref('primary')
const showToast = (message: string, color = 'primary') => {
  toastMessage.value = message
  toastColor.value = color
  toastOpen.value = true
}

/* ----------------------------------------------
   📞 Format téléphone
---------------------------------------------- */
const formattedPhone = computed({
  get: () => tel.value.replace(/\D/g, '').replace(/(.{2})/g, '$1 ').trim(),
  set: (val: string) => {
    tel.value = val.replace(/\D/g, '').slice(0, 11)
  }
})

/* ----------------------------------------------
   ✅ Vuelidate
---------------------------------------------- */
const rules = {
  nom_util: { required, minLength: minLength(2) },
  prenom_util: { required, minLength: minLength(3), maxLength: maxLength(60) },
  tel: { required },
  email_util: { required, email },
  num_cnib: { required, cnibFormat },
  password: { required, minLength: minLength(4), maxLength: maxLength(12) }
}
const v$ = useVuelidate(rules, { nom_util, prenom_util, tel, email_util, num_cnib, password })

/* ----------------------------------------------
   👁️ Gestion mot de passe
---------------------------------------------- */
const togglePassword = () => { showPassword.value = !showPassword.value }

/* ----------------------------------------------
   🔢 CNIB
---------------------------------------------- */
const onlyDigitsAfterB = (event: any) => {
  const value = num_cnib.value || ''
  if (value.length === 0 && event.key.toUpperCase() !== 'B') {
    event.preventDefault()
    num_cnib.value = 'B'
    return
  }
  if (value.length >= 1 && !/[0-9]/.test(event.key)) event.preventDefault()
  if (value.length >= 9) event.preventDefault()
}

const formatCNIB = (event: any) => {
  let value = (event.detail.value || '').toUpperCase()
  if (!value.startsWith('B')) value = 'B' + value.replace(/[^0-9]/g, '')
  else value = 'B' + value.substring(1).replace(/[^0-9]/g, '')
  num_cnib.value = value.substring(0, 9)
}

const autoCompleteCNIB = () => {
  const match = num_cnib.value.match(/^B(\d{1,8})$/)
  if (match) num_cnib.value = 'B' + match[1].padStart(8, '0')
}

/* ----------------------------------------------
   ✍️ Format Nom & Prénom
---------------------------------------------- */
const toUpperCaseNom = (event: any) => {
  nom_util.value = event.target.value.toUpperCase()
}
const capitalizePrenom = (event: any) => {
  prenom_util.value = event.target.value
    .toLowerCase()
    .replace(/\b\w/g, (char: string) => char.toUpperCase())
}

/* ----------------------------------------------
   💾 Enregistrement
---------------------------------------------- */
async function register() {
  v$.value.$touch()
  if (!(await v$.value.$validate())) {
    showToast('Veuillez remplir correctement tous les champs.', 'danger')
    return
  }

  const formData = {
    nom_util: nom_util.value,
    prenom_util: prenom_util.value,
    email_util: email_util.value,
    tel: tel.value,
    num_cnib: num_cnib.value,
    password: password.value
  }

  try {
    const response = await axios.post(
      'http://localhost/projet/ionic/traitcli/api.php?action=enregistrer',
      formData
    )
    if (response.data.success) {
      showToast(response.data.message, 'success')
      nom_util.value = prenom_util.value = email_util.value = tel.value = num_cnib.value = password.value = ''
      v$.value.$reset()
    } else {
      showToast(response.data.message, 'danger')
    }
  } catch (error) {
    showToast('Erreur réseau ou serveur : ' + error, 'danger')
  }
}
</script>

<style scoped>
.background { --background: linear-gradient(#6B8E23, #6B8E23); color: white; }
.couleur { --background: #f1fdf5; }
.coul { color: #6B8E23; }
#header { display: flex; flex-direction: column; align-items: center; margin-bottom: 20px; }
h1 { font-weight: 900; font-size: 26px; color: #6B8E23; }
span { font-weight: 700; font-size: 20px; color: #6B8E23; }
.form-field { margin-bottom: 16px; color: #6B8E23; }
ion-input.ion-invalid { --highlight-color-focused: red; --border-color: red; }
.login-card { margin-top: 60px; }
.btn-login { margin-bottom: 20px; height: 44px; --border-radius: 10px; font-weight: bold; --background: linear-gradient(#6B8E23, #6B8E23); }
ion-input.custom-focus { --highlight-color-focused: #6B8E23; --color-focused: #6B8E23; }
</style>
