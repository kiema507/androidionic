<template>
  <ion-page>
    <ion-header :translucent="true" class="ion-text-center">
      <ion-toolbar class="background">
        <ion-buttons slot="start">
          <ion-button href="/tabs/card" fill="clear">
            <ion-icon :icon="arrowBackOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
        <ion-title>Mes Réservations</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding couleur">
      <ion-card class="results-card">
        <ion-card-header>
          <ion-card-title>Mes réservations</ion-card-title>
        </ion-card-header>

        <ion-card-content>
          <!-- 🔎 Barre de recherche -->
          <ion-searchbar
            v-model="searchQuery"
            placeholder="Rechercher un trajet..."
            debounce="300"
          ></ion-searchbar>

          <!-- Message si aucune réservation -->
          <div v-if="filteredReservations.length === 0" class="no-reservations">
            Aucune réservation trouvée.
          </div>

          <ion-grid v-else>
            <!-- En-tête -->
            <ion-row class="ligne-titre">
              <ion-col size="3"><strong>Trajet</strong></ion-col>
              <ion-col size="3"><strong>Localité</strong></ion-col>
              <ion-col size="3"><strong>Montant</strong></ion-col>
              <ion-col size="3"><strong>Détail</strong></ion-col>
            </ion-row>

            <!-- Lignes paginées -->
            <ion-row
              v-for="(res, index) in paginatedReservations"
              :key="index"
              class="ligne-reservation"
            >
              <ion-col size="3">{{ res.depart}}->{{res.arrive }}</ion-col>
              <ion-col size="3">{{ res.localite_nom }}</ion-col>
              <ion-col size="3">{{ res.montant }} FCFA</ion-col>
              <ion-col size="3">
                <ion-button size="small" color="success" fill="outline" @click="openModal(res)">
                  <ion-icon :icon="eyeOutline"></ion-icon>
                </ion-button>

               
                
              </ion-col>
            </ion-row>
          </ion-grid>

          <!-- Pagination -->
          <ion-grid>
            <ion-row class="ion-justify-content-center ion-align-items-center">
              <ion-col size="auto">
                <ion-button :disabled="currentPage === 1" @click="prevPage" class="btn-login">
                  ⬅
                </ion-button>
              </ion-col>

              <ion-col size="auto" class="ion-text-center">
                <span class="pagination-text">
                  Page {{ currentPage }} / {{ totalPages }}
                </span>
              </ion-col>

              <ion-col size="auto">
                <ion-button :disabled="currentPage === totalPages" @click="nextPage" class="btn-login">
                  ➡
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>

      <!-- Modal détails réservation -->
<ion-modal :is-open="showModal" @didDismiss="closeModal">
  <ion-header>
    <ion-toolbar class="background">
      <ion-title>Détail de la réservation</ion-title>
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
            <ion-label><strong>Trajet :</strong> {{ selectedRes?.depart }} → {{ selectedRes?.arrive }}</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Localité :</strong> {{ selectedRes?.localite_nom }} ({{ selectedRes?.distance }} km)</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Date :</strong> {{ selectedRes?.date_reserv }}</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Heure :</strong> {{ selectedRes?.heure }}</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Montant :</strong> {{ selectedRes?.montant }} FCFA</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Compagnie :</strong> {{ selectedRes?.compagnie }}</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Passager :</strong> {{ selectedRes?.nom }} {{ selectedRes?.prenom }}</ion-label>
          </ion-item>

          <ion-item>
            <ion-label><strong>Facture :</strong> {{ selectedRes?.numero_facture }}</ion-label>
          </ion-item>

          <!-- ✅ QR Code avec fallback -->
          <ion-item lines="none">
            <ion-label><strong>QR Code :</strong></ion-label>
          </ion-item>

          <div class="qr-container">



          <img v-if="selectedRes?.id_reserv"
     :src="`http://localhost/projet/ionic/traitcli/get_qr.php?id=${selectedRes.id_reserv}`"
     alt="QR Code"
     class="qr-image"
     @error="onImageError"
/>

            <div v-else class="no-qr">
              🚫 Aucun QR Code disponible
            </div>
          </div>
        </ion-list>

        <!-- Boutons -->
        <div class="ion-text-center mt-4">
          <ion-button color="primary" fill="solid" @click="imprimer(selectedRes.id_reserv)">
            <ion-icon name="print-outline" slot="start"></ion-icon>
            Imprimer
          </ion-button>

          <ion-button color="warning" fill="outline" @click="editReservation(selectedRes)">
            <ion-icon name="create-outline" slot="start"></ion-icon>
            Modifier
          </ion-button>
        </div>
      </ion-card-content>
    </ion-card>
  </ion-content>
</ion-modal>

    </ion-content>
  </ion-page>
</template>

<script setup>
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonModal, IonGrid, IonRow, IonCol,
  IonList, IonItem, IonLabel, IonSearchbar
} from '@ionic/vue'
import { arrowBackOutline, eyeOutline, createOutline } from 'ionicons/icons'
import axios from 'axios'
import { ref, computed, onMounted } from 'vue';
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import moment from 'moment'

const reservations = ref([]);

const searchQuery = ref("");


// URL de base de ton serveur PHP
const API_URL = "http://localhost/projet/ionic/traitcli";

const getImageUrl = (path) => {
  if (!path || typeof path !== "string" || !path.trim()) return "assets/default.png";

  path = path.trim(); // retire les espaces autour

  try {
    // Si path commence par http ou https, retourne tel quel
    if (/^https?:\/\//.test(path)) return path;

    // Sinon, concatène avec ton API_URL
    return `${API_URL}/${encodeURIComponent(path)}`;
  } catch {
    return "assets/default.png";
  }
};

const onImageError = (event) => {
  event.target.src = "assets/default.png";
};



const filteredReservations = computed(() => {
  if (!searchQuery.value) return reservations.value;

  const query = searchQuery.value.toLowerCase();
  console.log('Requête de recherche:', query);

  return reservations.value.filter(reservation => {
    const matchDepart = reservation.depart && reservation.depart.toLowerCase().includes(query);
    const matchArrive = reservation.arrive && reservation.arrive.toLowerCase().includes(query);
    const matchMontant = reservation.montant && reservation.montant.toString().toLowerCase().includes(query);
    const matchLocalite = reservation.localite_nom && reservation.localite_nom.toLowerCase().includes(query);

    console.log('Correspondances:', { matchDepart, matchArrive, matchMontant, matchLocalite });

    return matchDepart || matchArrive || matchMontant || matchLocalite;
  });
});



const currentPage = ref(1)
const perPage = 10

const totalPages = computed(() =>
  Math.ceil(filteredReservations.value.length / perPage)
)

const paginatedReservations = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredReservations.value.slice(start, start + perPage)
})

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}
function prevPage() {
  if (currentPage.value > 1) currentPage.value--
}

const showModal = ref(false)
const selectedRes = ref({})

function openModal(res) {
  selectedRes.value = res
console.log("URL QR Code :", getImageUrl(selectedRes.qr_code));
  showModal.value = true
}
function closeModal() {
  showModal.value = false
}

// Chargement des données depuis l’API
onMounted(async () => {
  try {
    const response = await axios.get('http://localhost/projet/ionic/traitcli/api.php?action=afficherreservation',{ withCredentials: true })
    if (response.data.success) {
      reservations.value = response.data.data
    } else {
      console.error("Erreur API :", response.data.message)
    }
  } catch (error) {
    console.error("Erreur lors du chargement des réservations :", error)
  }
})


function editReservation(reservation) {
    this.selectedRes = { ...reservation }; // créer une copie pour l'édition
    this.showEditModal = true; // ouvre le modal de modification
    
  }

// ---------------------- Fonction Impression ----------------------

const imprimer = async (id_reserv) => {
  try {
    if (!id_reserv) return alert("ID réservation manquant.");

    // --- Récupération des données de la réservation ---
    const response = await axios.get('http://localhost/projet/ionic/traitcli/api.php', {
      params: { action: 'listerreser', id_reserv },
      withCredentials: true
    });

    const data = response.data;

    if (!data.success || !data.reservation) {
      return alert(data.message || "Réservation introuvable.");
    }

    const res = data.reservation;

    // --- Formatage des dates ---
    const dateReserv = res.date_reserv ? moment(res.date_reserv).format("DD/MM/YYYY") : "";
    const datePaiement = res.date_paie ? moment(res.date_paie).format("DD/MM/YYYY") : "";
    const heure = res.heure || "";

    // --- Création du document PDF ---
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, 180] });
    const image = new Image();
    image.src = '/assets/logo.jpg';

    image.onload = () => {
      const pageWidth = doc.internal.pageSize.getWidth();
      let z = 5;
      const sectionSpacing = 5;

      const imgWidth = 25;
      const ratio = image.height / image.width;
      const imgHeight = imgWidth * ratio;
      const xCenter = (pageWidth - imgWidth) / 2;

      // --- LOGO ---
      doc.addImage(image, "JPEG", xCenter, z, imgWidth, imgHeight);
      doc.setFontSize(12);
      doc.text("TICKET DE RÉSERVATION", pageWidth / 2, z + imgHeight + 6, { align: "center" });
      z += imgHeight + 12;

      // --- PASSAGER ---
      doc.setFontSize(10);
      doc.rect(4, z, pageWidth - 8, 20, 'D');
      doc.text("PASSAGER", 6, z + 5);
      doc.setFontSize(9);
      doc.text(`Nom: ${res.nom_pass || "-"}`, 6, z + 10);
      doc.text(`Prénom: ${res.prenom_pass || "-"}`, 6, z + 14);
      doc.text(`Tel: ${res.telephone_pass || "-"}`, 6, z + 18);
      doc.text(`N° Facture: ${res.num_fact || "-"}`, pageWidth - 6, z + 18, { align: "right" });
      z += 20 + sectionSpacing;

      // --- RÉSERVATION ---
      doc.setFontSize(10);
      doc.rect(4, z, pageWidth - 8, 26, 'D');
      doc.text("RÉSERVATION ET COMPAGNIE", 6, z + 5);
      doc.setFontSize(9);
      doc.text(`Date: ${dateReserv}`, 6, z + 10);
      doc.text(`Heure: ${heure}`, 45, z + 10);
      doc.text(`Trajet: ${res.depart_trajet || "-"} - ${res.arrive_trajet || "-"}`, 6, z + 14);
      doc.text(`Localité: ${res.nom_loc || "-"}`, 45, z + 14);
      doc.text(`Compagnie: ${res.nom_comp || "-"}`, 6, z + 18);
      doc.text(`Bus: ${res.numero_bus || "-"}`, 45, z + 18);
      doc.text(`Billet: ${res.billet || "-"}`, 6, z + 22);
      doc.text(`Statut: ${res.statut || "-"}`, 45, z + 22);
      z += 26 + sectionSpacing;

      // --- PAIEMENT ---
      doc.setFontSize(10);
      doc.rect(4, z, pageWidth - 8, 18, 'D');
      doc.text("PAIEMENT", 6, z + 5);
      doc.setFontSize(9);
      doc.text(`Montant: ${res.montant_paie || "-"} XOF`, 6, z + 10);
      doc.text(`Date: ${datePaiement}`, 45, z + 10);
      doc.text(`Mode: ${res.mode_paie || "-"}`, 6, z + 14);
      z += 18 + sectionSpacing;

      // --- QR CODE ---
      const qrPath = res.qr_code?.trim();
      const savePDF = () => {
        doc.setFontSize(9);
        doc.text("Merci de votre confiance", pageWidth / 2, z + 5, { align: "center" });
        doc.save(`Reservation_${id_reserv}.pdf`);
      };

      if (qrPath) {
        const qrImage = new Image();
        qrImage.crossOrigin = "use-credentials";
        qrImage.src = `http://localhost/projet/ionic/traitcli/get_qr.php?id=${id_reserv}`;

        qrImage.onload = () => {
          const qrWidth = 45;
          const xQr = (pageWidth - qrWidth) / 2;
          doc.addImage(qrImage, "PNG", xQr, z, qrWidth, qrWidth);
          z += qrWidth + 2;
          savePDF();
        };

        qrImage.onerror = savePDF;
      } else {
        savePDF();
      }
    };
  } catch (error) {
    console.error("Erreur impression :", error);
    alert("Erreur lors de l'impression.");
  }
};

</script>

<style scoped>
.background {
  --background: #6B8E23;
  color: white;
}
.ligne-titre {
  font-weight: bold;
  background: #dff6dd;
  border-radius: 8px;
  padding: 6px 0;
}
.ligne-reservation {
  border-bottom: 1px solid #dcdcdc;
  padding: 6px 4px;
}
.results-card {
  border-radius: 12px;
  box-shadow: 0px 4px 10px rgba(0,0,0,0.1);
}
.results-card ion-card-header {
  background: #6b8e23;
  color: white;
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  text-align: center;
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
  --background: linear-gradient(#6B8E23,#6B8E23);
}


.no-reservations {
  text-align: center;
  padding: 20px;
  color: #555;
  font-weight: bold;
  font-size: 1rem;
}



.qr-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 15px 0;
  padding: 10px;
  background: #f8fff4;
  border-radius: 10px;
  border: 1px solid #d3e8b1;
}

.qr-image {
  width: 140px;
  height: 140px;
  border: 2px solid #6B8E23;
  border-radius: 10px;
  object-fit: contain;
}

.no-qr {
  color: #888;
  font-style: italic;
  text-align: center;
  font-size: 0.9rem;
}

</style>
