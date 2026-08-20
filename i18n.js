"use strict";

const I18N_STRINGS = {
  fr: {
    appName: "PineAlert",

    labelBaseUrl: "Adresse du Pineapple",
    placeholderBaseUrl: "http://172.16.42.1:1471",
    labelUsername: "Utilisateur",
    labelPassword: "Mot de passe",
    btnConnect: "Se connecter",
    hintMemoryOnly: "🔒 Le mot de passe reste en mémoire uniquement",

    toggleDebugTitle: "Mode debug",
    toggleDebugHint: "Notifier même sur l'onglet Pineapple",

    emptyState: "Aucune notification pour le moment",

    btnRefresh: "Rafraîchir",
    btnTest: "Test",
    btnDisconnect: "Déconnexion",
    btnClearAll: "Tout supprimer",

    advancedDebugSummary: "Debug avancé",
    btnViewJson: "Voir JSON brut",

    creditsIdea: '💡 Idée par <a href="https://github.com/foxanthrope" target="_blank" rel="noopener">Foxanthrope</a>',
    creditsDev: '🤖 Développé par <a href="https://claude.ai" target="_blank" rel="noopener">Claude</a>',
    creditsHak5: '🍯 Pour les appareils <a href="https://hak5.org" target="_blank" rel="noopener">Hak5</a> WiFi Pineapple',
    creditsHeart: "Créé avec ❤️",

    msgFillFields: "Merci de remplir l'adresse et le mot de passe.",
    msgPermissionDenied: "Permission refusée pour cette adresse.",
    msgInvalidUrl: "Adresse invalide.",
    msgConnecting: "Connexion en cours...",
    msgConnected: "Connecté avec succès",
    msgDisconnected: "Déconnecté",
    msgRefreshed: "Notifications à jour",
    msgSendingTest: "Envoi en cours...",
    msgTestSent: "Notification de test envoyée",
    msgDeleted: "Notification supprimée",
    msgClearAllDone: "Toutes les notifications supprimées",

    levelInfo: "Info",
    levelWarning: "Attention",
    levelCritical: "Critique"
  },

  en: {
    appName: "PineAlert",

    labelBaseUrl: "Pineapple address",
    placeholderBaseUrl: "http://172.16.42.1:1471",
    labelUsername: "Username",
    labelPassword: "Password",
    btnConnect: "Connect",
    hintMemoryOnly: "🔒 Password kept in memory only",

    toggleDebugTitle: "Debug mode",
    toggleDebugHint: "Notify even on the Pineapple tab",

    emptyState: "No notifications yet",

    btnRefresh: "Refresh",
    btnTest: "Test",
    btnDisconnect: "Disconnect",
    btnClearAll: "Clear all",

    advancedDebugSummary: "Advanced debug",
    btnViewJson: "View raw JSON",

    creditsIdea: '💡 Idea by <a href="https://github.com/foxanthrope" target="_blank" rel="noopener">Foxanthrope</a>',
    creditsDev: '🤖 Built by <a href="https://claude.ai" target="_blank" rel="noopener">Claude</a>',
    creditsHak5: '🍯 For <a href="https://hak5.org" target="_blank" rel="noopener">Hak5</a> WiFi Pineapple devices',
    creditsHeart: "Built with ❤️",

    msgFillFields: "Please fill in the address and password.",
    msgPermissionDenied: "Permission denied for this address.",
    msgInvalidUrl: "Invalid address.",
    msgConnecting: "Connecting...",
    msgConnected: "Connected successfully",
    msgDisconnected: "Disconnected",
    msgRefreshed: "Notifications up to date",
    msgSendingTest: "Sending...",
    msgTestSent: "Test notification sent",
    msgDeleted: "Notification deleted",
    msgClearAllDone: "All notifications cleared",

    levelInfo: "Info",
    levelWarning: "Warning",
    levelCritical: "Critical"
  }
};

// Détecte la langue : préférence sauvegardée > langue du navigateur > anglais par défaut
async function getLanguage() {
  const { language } = await browser.storage.local.get("language");
  if (language === "fr" || language === "en") return language;

  const uiLang = (browser.i18n && browser.i18n.getUILanguage)
    ? browser.i18n.getUILanguage()
    : (typeof navigator !== "undefined" ? navigator.language : "en");

  return (uiLang && uiLang.toLowerCase().startsWith("fr")) ? "fr" : "en";
}

async function setLanguage(lang) {
  await browser.storage.local.set({ language: lang });
}

async function t(key) {
  const lang = await getLanguage();
  return I18N_STRINGS[lang][key] || I18N_STRINGS.en[key] || key;
}