<template>
  <ion-page>
    <!-- Header -->
    <ion-header :translucent="true">
      <ion-toolbar class="background">
        <ion-title class="ion-text-center">Page Accueil</ion-title>
        <ion-buttons slot="end">
          <ion-button id="user-menu-button">
            <ion-icon :icon="ellipsisVertical" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>

        <!-- Popover -->
        <ion-popover
          trigger="user-menu-button"
          trigger-action="click"
          @didDismiss="popoverOpen = false"
        >
          <ion-content>
            <ion-list lines="none">
              <ion-item button @click="modifierProfil">
                <ion-icon :icon="pencilOutline" slot="start"></ion-icon>
                <ion-label>Modifier le profil</ion-label>
              </ion-item>
              <ion-item button @click="deconnecter">
                <ion-icon :icon="logInOutline" slot="start" color="danger"></ion-icon>
                <ion-label color="danger">Déconnexion</ion-label>
              </ion-item>
            </ion-list>
          </ion-content>
        </ion-popover>
      </ion-toolbar>
    </ion-header>

    <!-- Contenu -->
    <ion-content class="ion-padding couleur">
        <!-- Refresher -->
   <ion-refresher slot="fixed" @ionRefresh="doRefresh">
    <ion-refresher-content
      pulling-text="Tirer pour actualiser"
      refreshing-spinner="circles"
      refreshing-text="Mise à jour..."
    ></ion-refresher-content>
  </ion-refresher>

      <ion-grid>
        <!-- Hero -->
        <ion-row>
          <ion-col size="12">
            <div class="hero">
              <h1>
                Voyagez à <br />
                à travers le <span class="highlight">Burkina Faso avec TICKET EXPRESS</span>
              </h1>
              <p>
                Réservez vos billets de bus en ligne pour tous vos déplacements à travers le pays des hommes intègres
              </p>
              <ion-button expand="block" color="warning" class="cta-btn" @click="router.push('/ticket')">
                Réserver maintenant
              </ion-button>
            </div>
          </ion-col>
        </ion-row>

        <!-- Statistiques -->
        <ion-row>
          <ion-col v-for="(stat, index) in stats" :key="index" size="6" size-md="3">
            <ion-card class="stat-card">
              <ion-card-content class="stat-content">
                <ion-icon :icon="stat.icon" class="stat-icon"></ion-icon>
                <strong>{{ stat.value }}</strong>
                <small>{{ stat.label }}</small>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>

        <!-- Actions rapides -->
        <ion-row>
          <ion-col size="12">
            <ion-card class="stat-card action-card">
              <ion-card-header>
                <ion-card-title>Actions rapides</ion-card-title>
              </ion-card-header>
              <ion-card-content>
                <ion-grid class="no-padding">
                  <ion-row>
                    <ion-col size="12" size-md="6" class="mb-2">
                      <ion-button expand="block" fill="outline" color="primary" @click="router.push('/ticket')">
                        <ion-icon :icon="add" slot="start"></ion-icon>
                        Réserver un ticket
                      </ion-button>
                    </ion-col>
                    <ion-col size="12" size-md="6" class="mb-2">
                      <ion-button expand="block" fill="outline" color="success" @click="router.push('/tabs/reservation')">
                        <ion-icon :icon="add" slot="start"></ion-icon>
                        Mes Réservations
                      </ion-button>
                    </ion-col>
                    <ion-col size="12" size-md="6" offset-md="3" class="mb-2">
                      <ion-button expand="block" fill="outline" color="tertiary" @click="router.push('/nouvelutil')">
                        <ion-icon :icon="add" slot="start"></ion-icon>
                        Nous Contacter
                      </ion-button>
                    </ion-col>
                    <ion-col size="12" size-md="6" class="mb-2">
                      <ion-button expand="block" fill="solid" color="danger" @click="envoyerSOS">
                        <ion-icon :icon="callOutline" slot="start"></ion-icon>
                        SOS Assistance
                      </ion-button>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>

        <!-- Pourquoi choisir -->
        <ion-row>
          <ion-col size="12">
            <h2 class="ion-text-center title">Pourquoi choisir notre plateforme ?</h2>
            <p class="ion-text-center subtitle">
              Nous facilitons vos voyages avec un service de qualité et des options adaptées à tous vos besoins
            </p>
          </ion-col>
        </ion-row>

        <ion-row class="ion-text-center">
          <ion-col size="12" size-md="4">
            <ion-icon :icon="busOutline" class="icon red"></ion-icon>
            <h3>Choix varié</h3>
            <p>Plus de 15 compagnies partenaires pour tous vos trajets</p>
          </ion-col>
          <ion-col size="12" size-md="4">
            <ion-icon :icon="shieldCheckmarkOutline" class="icon green"></ion-icon>
            <h3>Sécurisé</h3>
            <p>Paiements sécurisés et garantie de remboursement</p>
          </ion-col>
          <ion-col size="12" size-md="4">
            <ion-icon :icon="timeOutline" class="icon yellow"></ion-icon>
            <h3>Disponible 24/7</h3>
            <p>Réservez vos billets à tout moment, où que vous soyez</p>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- Footer full width -->
      <ion-footer>
        <ion-toolbar class="footer-toolbar">
          <ion-grid class="no-padding">
            <ion-row>
              <ion-col size="12" size-md="6" class="footer-section">
                <h3>Ticket Express</h3>
                <p>Votre Partenaire de confiance pour tous vos voyages au Burkina Faso</p>
              </ion-col>
              <ion-col size="12" size-md="6" class="footer-section">
                <h3>Destination Populaire</h3>
                <ul>
                  <li>Ouagadougou</li>
                  <li>Bobo Djoulasso</li>
                  <li>Koudougou</li>
                </ul>
              </ion-col>
              <ion-col size="12" size-md="6" class="footer-section">
                <h3>Services</h3>
                <ul>
                  <li>Réservation en ligne</li>
                  <li>Service client</li>
                  <li>Remboursement</li>
                  <li>Horaires en temps réel</li>
                </ul>
              </ion-col>
              <ion-col size="12" size-md="6" class="footer-section">
                <h3>Contact</h3>
                <ul>
                  <li><a href="tel:+22603278534">📞 +226 03 27 85 34</a></li>
                  <li><a href="mailto:ticketexpress226@gmail.com">✉️ ticketexpress226@gmail.com</a></li>
                  <li>
                    <a href="https://ticketsexpressbf.com" target="_blank" rel="noopener noreferrer">
                      🌐 ticketsexpressbf.com
                    </a>
                  </li>
                </ul>
              </ion-col>
            </ion-row>
            <ion-row>
              <ion-col size="12" class="ion-text-center">
                <hr />
                <p class="copyright">© 2025 Ticket Express. Tous droits réservés.</p>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-toolbar>
      </ion-footer>
    </ion-content>
  </ion-page>
</template>


<script setup>
import {
  IonPage, IonContent, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonPopover, IonList, IonItem, IonLabel, IonCard, IonCardHeader,
  IonCardTitle, IonCardSubtitle, IonCardContent, IonGrid, IonRow, IonCol,
  IonSelect, IonSelectOption, IonInput,  IonRefresher,
  IonRefresherContent,
} from '@ionic/vue'

import {
  bus, time, shieldCheckmark, star, person,
  pencilOutline, logInOutline, ellipsisVertical, searchOutline,
  saveSharp,busOutline, shieldCheckmarkOutline, timeOutline,callOutline 
} from 'ionicons/icons';

import { ref } from 'vue'
import { useRouter } from 'vue-router';

const router = useRouter();
const popoverOpen = ref(false);
const villeDepart = ref('');
const date = ref('');
const compagnie = ref('');
const trajet = ref(''); // pour le select de trajet

const results = ref([]);


const stats = [
  { icon: bus, value: '15+', label: 'Compagnies' },
  { icon: time, value: '24/7', label: 'Service' },
  { icon: shieldCheckmark, value: '100%', label: 'Sécurité' },
  { icon: star, value: '4.5+', label: 'Note' },
];

function modifierProfil() {
  popoverOpen.value = false;
  window.location.href = '/profil';
}


function deconnecter() {
  popoverOpen.value = false;
  window.location.href = '/home';
}


function envoyerSOS() {
  // Pour SMS d’urgence :
  window.location.href = "sms:+22603278534?body=J'ai besoin d'aide immédiatement via Ticket Express";

  // 👉 ou pour appel direct :
  // window.location.href = "tel:+22603278534";
}

// --- Pull-to-refresh ---
const doRefresh = (event) => {
  console.log('Page rafraîchie !');
  setTimeout(() => {
    event.target.complete(); // termine l'animation de rafraîchissement
  }, 1000);
  window.location.href="/tabs/card";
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

/* HERO */
.hero {
  text-align: center;
  padding: 1rem;
  background: linear-gradient(rgba(107,142,35,0.8), rgba(107,142,35,0.8)), url('/assets/route.jpg') center/cover no-repeat;
  border-radius: 12px;
  color: white;
  margin-bottom: 1.5rem;
}

.hero h1 {
  font-size: clamp(1.8rem, 5vw, 2.3rem);
  font-weight: bold;
  margin-bottom: 0.8rem;
  line-height: 1.2;
}

.hero .highlight {
  color: #ffc107;
}

.hero p {
  font-size: clamp(0.9rem, 2.5vw, 1rem);
  line-height: 1.6;
  max-width: 500px;
  margin: 0 auto;
}

/* STATS CARDS */
.stat-card {
  text-align: center;
  border-radius: 15px;
  background: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.15);
}

.stat-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
}

.stat-icon {
  color: #6b8e23 !important;
  font-size: 2rem;
  transition: transform 0.3s ease;
}

.stat-card:hover .stat-icon {
  transform: scale(1.2);
}

strong {
  font-size: 1.4rem;
  color: #333;
}

small {
  color: #777;
}

/* Footer */
.footer-toolbar {
  --background: #6B8E23;
  color: #fff;
  width: 100%;
  text-align: center;
  padding: 20px 0;
}

.footer-toolbar ion-grid {
  padding: 0;
  margin: 0;
}

.footer-section h3, 
.footer-section p, 
.footer-section li {
  color: #fff;
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-section li {
  margin: 4px 0;
  font-size: 0.9rem;
}

.footer-toolbar a {
  color: #fff;
  text-decoration: none;
}

.footer-toolbar a:hover {
  text-decoration: underline;
}

hr {
  border: 0;
  border-top: 1px solid rgba(255,255,255,0.5);
  margin: 15px 0;
}

.cta-btn {
  margin-top: 1rem;
  --border-radius: 12px;
  font-weight: bold;
}

ion-page {
  display: flex;
  flex-direction: column;
}

ion-content {
  flex: 1;
}


</style>

