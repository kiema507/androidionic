<template>
  <ion-page>
    <!-- Header -->
<ion-header :translucent="true">
  <ion-toolbar class="header-toolbar">
    <div class="header-left">
      <img src="/assets/avatar.jpg" alt="avatar" class="user-avatar" />
      <div>
        <h2>Bonjour 👋</h2>
        <p>{{ user.prenom }} {{ user.nom }}</p>
      </div>
    </div>
    <ion-buttons slot="end">
      <ion-button id="user-menu-button" color="light">
        <ion-icon :icon="ellipsisVertical" slot="icon-only"></ion-icon>
      </ion-button>
    </ion-buttons>

    <ion-popover
      trigger="user-menu-button"
      trigger-action="click"
      @didDismiss="popoverOpen = false"
    >
      <ion-content>
        <ion-list lines="none">
          <ion-item button @click="modifierProfil">
            <ion-icon :icon="pencilOutline" slot="start" color="primary"></ion-icon>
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
              <ion-button expand="block" color="warning" class="cta-btn" @click="router.push('/tabs/ticket')">
                Réserver maintenant
              </ion-button>
            </div>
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
                      <ion-button expand="block" fill="outline" color="primary" @click="router.push('/tabs/ticket')">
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
    <div class="icon-circle">
      <ion-icon :icon="busOutline"></ion-icon>
    </div>
    <h3>Choix varié</h3>
    <p>Plus de {{totalCompagnies }} compagnies partenaires pour tous vos trajets</p>
  </ion-col>

<ion-col size="12" size-md="4">
  <div class="icon-circle red-circle">
    <ion-icon :icon="shieldCheckmarkOutline"></ion-icon>
  </div>
  <h3>Sécurisé</h3>
  <p>Paiements sécurisés et garantie de remboursement</p>
</ion-col>

  <!-- 3️⃣ Jaune -->
  <ion-col size="12" size-md="4">
    <div class="icon-circle yellow-circle">
      <ion-icon :icon="timeOutline"></ion-icon>
    </div>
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
  saveSharp,busOutline, shieldCheckmarkOutline, timeOutline,callOutline,airplaneOutline
} from 'ionicons/icons';

import { ref,onMounted,watch } from 'vue'
import { useRouter } from 'vue-router';
import axios from 'axios';
import Swal from 'sweetalert2'


const user = ref({ prenom: '', nom: '' });
const router = useRouter();
const popoverOpen = ref(false);
const villeDepart = ref('');
const date = ref('');
const compagnie = ref('');
const trajet = ref(''); // pour le select de trajet
const totalCompagnies = ref(0);
const results = ref([]);
const totalReservations = ref(0);
const pointsTotal = ref(0)

const stats = ref([
  { icon: bus, value: 0, label: 'Compagnies' },
  { icon: time, value: '24/7', label: 'Service' },
  { icon: shieldCheckmark, value:  pointsTotal, label: 'Sécurité' },
  { icon: airplaneOutline, value: totalReservations, label: 'Voyages/an' }, // à mettre à jour
])


function modifierProfil() {
  popoverOpen.value = false;
  window.location.href = '/profile';
}


async function deconnecter() {
  try {
    await axios.get(
      'http://localhost/projet/ionic/traitcli/api.php?action=deconnecter',
      { withCredentials: true } // Important pour envoyer les cookies
    );


     window.location.href = '/home';  // Remplace par ta route login exacte
  } catch (error) {
    console.error('Erreur de déconnexion', error);
    alert("Erreur lors de la déconnexion");
  }
}

watch(totalCompagnies, (val) => {
  stats.value[0].value = val; // mise à jour réactive
});

function envoyerSOS() {
  // Pour SMS d’urgence :
  window.location.href = "sms:+22603278534?body=J'ai besoin d'aide immédiatement via Ticket Express";


}

// --- Pull-to-refresh ---
const doRefresh = (event) => {
  console.log('Page rafraîchie !');
  setTimeout(() => {
    event.target.complete(); // termine l'animation de rafraîchissement
  }, 1000);
  window.location.href="/tabs/card";
};


const chargerNombreCompagnies = async () => {
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=nombrecompagnies');
    if (res.data && res.data.total !== undefined) {
      totalCompagnies.value = res.data.total; // total depuis l'API
    } else {
      totalCompagnies.value = 0;
    }
  } catch (err) {
    console.error("❌ Erreur lors du chargement des compagnies :", err);
    totalCompagnies.value = 0;
  }
};

const chargerNombreReservations = async () => {
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=nombrereservations');
   if (res.data && res.data.total !== undefined) {
  totalReservations.value = res.data.total;
  stats.value[3].value = totalReservations.value;
} else {
  totalReservations.value = 0;
  stats.value[3].value = 0;
}
  } catch (err) {
    console.error("❌ Erreur lors du chargement des réservations :", err);
    totalReservations.value = 0;
    stats.value[3].value = 0;
  }
};



// Fonction pour charger le nombre de réservations
const chargerUtilisateur = async () => {
  try {
    const res = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=user', {
      withCredentials: true
    });
    if (res.data && res.data.prenom && res.data.nom) {
      user.value = res.data;
    }
  } catch (err) {
    console.error("Erreur lors du chargement de l'utilisateur :", err);
  }
};


const afficherpoints = async () => {
  try {
    const res = await axios.get("http://localhost/projet/ionic/traitcli/api.php?action=get_points_utilisateur", {
      withCredentials: true
    });

    if (res.data?.points_total !== undefined) {
      pointsTotal.value = res.data.points_total;

      // Notification des points actuels
      await Swal.fire({
        icon: "success",
        title: "🎉 Points de fidélité",
        text: `Vous avez actuellement ${pointsTotal.value} points !`,
        timer: 3000,
        showConfirmButton: false
      });

      // Récompense spéciale
      if (pointsTotal.value >= 10000) {
        await Swal.fire({
          icon: "gift",
          title: "🎁 Félicitations !",
          text: "Vous avez atteint 10 000 points ! Réduction de 10 % sur votre prochaine réservation ou un gadget offert !"
        });
      }
    }
  } catch (err) {
    console.error("Erreur chargement points :", err);
    Swal.fire("Erreur", "Impossible de charger vos points de fidélité.", "error");
  }
};


onMounted(() => {
  chargerNombreCompagnies();
  chargerNombreReservations();
  chargerUtilisateur(); // <-- Ajouté ici
  afficherpoints();
});



</script>

<style scoped>


.background {
  --background: linear-gradient(90deg, #6B8E23 0%, #4e7017 100%);
  color: white;
  font-weight: bold;
}

ion-title {
  letter-spacing: 0.5px;
}

.couleur {
  --background: #f1fdf5;
}

/* HERO */

.hero {
  text-align: center;
  padding: 3rem 1rem;
  background: 
  linear-gradient(rgba(107,142,35,0.8), rgba(107,142,35,0.8)),
    url('/assets/route.jpg') center/cover no-repeat;
  border-radius: 18px;
  color: white;
  margin-bottom: 2rem;
   box-shadow: 0 10px 25px rgba(0,0,0,0.25);
  animation: fadeInHero 1s ease;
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
  margin-top: 1.5rem;
  font-weight: bold;
  --background: #ffc107;
  --color: #333;
  --border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.cta-btn:hover {
  transform: scale(1.03);
  box-shadow: 0 6px 14px rgba(0,0,0,0.3);
}

ion-page {
  display: flex;
  flex-direction: column;
}

ion-content {
  flex: 1;
}

.icon-circle {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 70px;
  height: 70px;
  border-radius: 50%;
  background-color: #28a745; /* vert */
  margin-bottom: 15px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.icon-circle ion-icon {
  color: #fff; /* icône blanche */
  font-size: 32px;
}


/* 🔴 Cercle rouge pour "Sécurisé" */
.icon-circle.red-circle {
  background-color: #dc3545; /* rouge Bootstrap */
}



.yellow-circle {
  background-color: #ffc107; /* jaune */
}


@keyframes fadeInHero {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}


.header-toolbar {
  --background: linear-gradient(135deg, #6B8E23, #4e7017);
  color: white;
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid white;
  object-fit: cover;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.header-left h2 {
  font-size: 0.9rem;
  margin: 0;
  opacity: 0.8;
}

.header-left p {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}



</style>

