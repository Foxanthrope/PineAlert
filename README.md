<div align="center">
  <img src="icons/icon128.png" alt="PineAlert" width="128"/>

  <h1>PineAlert</h1>
  <p><strong>Real-Time Browser Notifications for WiFi Pineapple Mark 7</strong></p>

  <div align="center">
  <table>
    <tr>
      <td align="center" width="45%">
        <img src="screenshots\pinealert-en-login.png" width="100%"/>
        <br/>
        <sub>1️⃣ Login screen</sub>
      </td>
      <td align="center" width="10%">
        <span style="font-size: 24px;">→</span>
      </td>
      <td align="center" width="45%">
        <img src="screenshots\pinealert-en-notifications.png" width="100%"/>
        <br/>
        <sub>2️⃣ Notification center</sub>
      </td>
    </tr>
  </table>
</div>

  <br/>


  <div>
    <img src="https://img.shields.io/badge/version-1.1-eb5f33?style=for-the-badge&labelColor=0c0e17" alt="Version 1.1"/>
    <img src="https://img.shields.io/badge/license-PolyForm_NC_1.0.0-60a5fa?style=for-the-badge&labelColor=0c0e17" alt="PolyForm Noncommercial 1.0.0"/>
    <img src="https://img.shields.io/badge/browser-Firefox-e2e8f0?style=for-the-badge&labelColor=0c0e17" alt="Firefox"/>
    <img src="https://img.shields.io/badge/REST_API-Hak5-4ade80?style=for-the-badge&labelColor=0c0e17" alt="Hak5 REST API"/>
  </div>

  <br/><br/>

  🇫🇷 [Français](#-français) · 🇬🇧 [English](#-english) · [🔌 REST API](#-rest-api) · [🏗️ Architecture](#%EF%B8%8F-architecture) · [👥 Credits](#-crédits--credits) · [📄 Licence](#-licence--license)
</div>

---

# 🇫🇷 Français

## 🔒 Le Problème

Pour voir les notifications du WiFi Pineapple (handshake capturé, nouvelle connexion client, alerte système…), il faut garder l'interface web ouverte en permanence et surveiller la cloche de notifications manuellement.

## 💡 La Solution

**PineAlert** est une extension Firefox qui s'appuie entièrement sur la **[REST API officielle du WiFi Pineapple Mark 7](https://hak5.github.io/mk7-docs/docs/rest/rest/)** publiée par Hak5, pour transformer chaque nouvelle notification en alerte native du navigateur sans scraping, sans méthode non documentée.

- 🔔 **Notifications natives** dans le centre de notifications de votre OS
- 🎯 **Contextuel** : silencieux si vous êtes déjà sur l'onglet Pineapple
- 🔒 **Aucune donnée stockée** : mot de passe conservé en mémoire vive uniquement
- 🌍 **Bilingue** : détection automatique FR/EN, bascule manuelle

---

## 🚀 Démarrage rapide

**1. Installer** : Téléchargez le fichier `.xpi` depuis les [Releases](../../releases) et glissez-le dans une fenêtre Firefox.

**2. Accepter le certificat** : Ouvrez une fois `http://<ip-du-pineapple>:1471` dans un onglet classique et acceptez l'exception de sécurité (certificat auto-signé).

**3. Se connecter** : Cliquez sur l'icône 🍍 PineAlert dans la barre d'outils, renseignez l'utilisateur et le mot de passe root. Le champ IP est déjà pré-rempli avec l'adresse par défaut du Pineapple (`http://172.16.42.1:1471`) modifiez-le uniquement si votre appareil utilise une autre adresse. C'est prêt ✨

---

## 📋 Fonctionnalités

<table>
<tr><td>🔐</td><td><b>Authentification API</b></td><td>Token Bearer géré automatiquement</td></tr>
<tr><td>🔔</td><td><b>Notifications temps réel</b></td><td>Sondage périodique du Pineapple</td></tr>
<tr><td>🎯</td><td><b>Détection d'onglet</b></td><td>Silencieux si l'onglet actif est déjà celui du Pineapple</td></tr>
<tr><td>🐛</td><td><b>Mode debug</b></td><td>Force l'affichage même sur l'onglet Pineapple</td></tr>
<tr><td>🗑️</td><td><b>Suppression à distance</b></td><td>Effacer une ou toutes les notifications sans changer d'onglet</td></tr>
<tr><td>🔢</td><td><b>Badge compteur</b></td><td>Nombre de notifications affiché sur l'icône</td></tr>
<tr><td>⚡</td><td><b>Notification de test</b></td><td>Vérifier la connexion en un clic</td></tr>
<tr><td>🖱️</td><td><b>Clic → focus</b></td><td>Ramène directement à l'onglet Pineapple</td></tr>
<tr><td>🌍</td><td><b>Bilingue</b></td><td>FR/EN · détection automatique + bascule manuelle</td></tr>
<tr><td>🔒</td><td><b>Mémoire volatile</b></td><td>Identifiants effacés à chaque fermeture du navigateur</td></tr>
</table>

*Détail technique des endpoints utilisés → [section REST API](#-rest-api)*

---

## ❓ FAQ

<details>
<summary><b>Le mot de passe est-il stocké sur le disque ?</b></summary>
<br/>
Non. Conservé uniquement en mémoire vive. Fermer Firefox l'efface définitivement.
</details>

<details>
<summary><b>Sur quoi se base techniquement PineAlert ?</b></summary>
<br/>
Uniquement sur la <a href="https://hak5.github.io/mk7-docs/docs/rest/rest/">REST API officielle</a> Hak5. Aucun reverse engineering.
</details>

<details>
<summary><b>Pourquoi je n'ai pas de notification alors que je suis connecté ?</b></summary>
<br/>
Vérifiez que vous n'êtes pas sur l'onglet du Pineapple, ou activez le <b>mode debug</b> pour forcer l'affichage.
</details>

<details>
<summary><b>Ça fonctionne avec Chrome ?</b></summary>
<br/>
Le code utilise <code>browser.*</code> via le polyfill Mozilla. Un portage Manifest V3 est nécessaire pour Chrome.
</details>

<details>
<summary><b>Puis-je l'utiliser dans un cadre commercial ?</b></summary>
<br/>
Non, la licence PolyForm Noncommercial 1.0.0 l'interdit. Contactez l'auteur pour une autorisation spécifique.
</details>

---

# 🇬🇧 English

## 🔒 The Problem

To see WiFi Pineapple notifications (handshake captured, new client connection, system alert…), you have to keep the web interface open at all times and manually watch the notification bell.

## 💡 The Solution

**PineAlert** is a Firefox extension entirely built on the **[official WiFi Pineapple Mark 7 REST API](https://hak5.github.io/mk7-docs/docs/rest/rest/)** published by Hak5, turning every new notification into a native browser alert no scraping, no undocumented methods.

- 🔔 **Native notifications** in your OS notification center
- 🎯 **Context-aware** : stays silent if you're already on the Pineapple tab
- 🔒 **No stored data** : password kept in RAM only
- 🌍 **Bilingual** : automatic FR/EN detection, manual toggle

---

## 🚀 Quick Start

**1. Install** : Download the `.xpi` file from the [Releases](../../releases) page and drag it into a Firefox window.

**2. Accept the certificate** : Open `http://<pineapple-ip>:1471` once in a regular tab and accept the security exception (self-signed certificate).

**3. Connect** : Click the 🍍 PineAlert icon in the toolbar, then enter the username and root password. The IP field is already pre-filled with the Pineapple's default address (`http://172.16.42.1:1471`) only change it if your device uses a different one. You're all set ✨

---

## 📋 Features

<table>
<tr><td>🔐</td><td><b>API Authentication</b></td><td>Bearer token handled automatically</td></tr>
<tr><td>🔔</td><td><b>Real-time notifications</b></td><td>Periodic polling of the Pineapple</td></tr>
<tr><td>🎯</td><td><b>Tab detection</b></td><td>Stays silent when Pineapple tab is active</td></tr>
<tr><td>🐛</td><td><b>Debug mode</b></td><td>Force display even on the Pineapple tab</td></tr>
<tr><td>🗑️</td><td><b>Remote deletion</b></td><td>Clear one or all notifications without switching tabs</td></tr>
<tr><td>🔢</td><td><b>Badge counter</b></td><td>Notification count on the icon</td></tr>
<tr><td>⚡</td><td><b>Test notification</b></td><td>Verify the connection in one click</td></tr>
<tr><td>🖱️</td><td><b>Click → focus</b></td><td>Jumps straight to the Pineapple tab</td></tr>
<tr><td>🌍</td><td><b>Bilingual</b></td><td>FR/EN · auto-detection + manual toggle</td></tr>
<tr><td>🔒</td><td><b>Volatile memory</b></td><td>Credentials wiped on every browser close</td></tr>
</table>

*Technical endpoint details → [REST API section](#-rest-api)*

---

## ❓ FAQ

<details>
<summary><b>Is the password stored on disk?</b></summary>
<br/>
No. Only kept in RAM. Closing Firefox erases it permanently.
</details>

<details>
<summary><b>What does PineAlert rely on?</b></summary>
<br/>
Solely on the <a href="https://hak5.github.io/mk7-docs/docs/rest/rest/">official Hak5 REST API</a>. No reverse engineering.
</details>

<details>
<summary><b>Why am I not getting notifications while connected?</b></summary>
<br/>
Make sure you're not on the Pineapple tab, or enable <b>debug mode</b> to force display.
</details>

<details>
<summary><b>Does it work with Chrome?</b></summary>
<br/>
The code uses <code>browser.*</code> via Mozilla's polyfill. A Manifest V3 port is required for Chrome.
</details>

<details>
<summary><b>Can I use it commercially?</b></summary>
<br/>
No, the PolyForm Noncommercial 1.0.0 license forbids it. Contact the author for specific authorization.
</details>

---

# 🔌 REST API

PineAlert relies **exclusively** on the official **[Hak5 WiFi Pineapple Mark 7 REST API](https://hak5.github.io/mk7-docs/docs/rest/rest/)**. No other endpoint is called, and no data is sent to any third-party service.

| Method | Endpoint | Usage |
|---|---|---|
| `POST` | `/api/login` | Authentication - Bearer token retrieval |
| `GET` | `/api/notifications` | Fetch the notification list |
| `PUT` | `/api/notifications` | Send a test notification |
| `DELETE` | `/api/notifications/:id` | Delete a specific notification |
| `DELETE` | `/api/notifications` | Delete all notifications |

---

# 🏗️ Architecture

## Structure des fichiers / File Structure
```
📁 pinealert/
├─ 📁 icons/
│  ├─ 🖼️ icon.png
│  ├─ 🖼️ icon48.png        ← Toolbar icon
│  └─ 🖼️ icon128.png       ← Store icon
├─ ⚙️ manifest.json          ← Extension manifest
├─ 🧠 background.js          ← REST auth, polling, badge, memory state
├─ 🌍 i18n.js                ← FR/EN dictionary, language detection
├─ 🌐 popup.html             ← Popup interface
├─ 📜 popup.js               ← Popup logic, secure DOM rendering
├─ 🔗 browser-polyfill.js    ← Cross-browser compatibility (Mozilla)
├─ 📜 LICENSE                ← PolyForm Noncommercial 1.0.0
└─ 📖 README.md
```

## Modules JavaScript

| Module | Rôle / Role |
|---|---|
| `state` | État en mémoire · In-memory state |
| `doLogin` / `apiFetch` | Auth REST + gestion token Bearer · REST auth + Bearer token handling |
| `checkNotifications` | Boucle de polling · Polling loop |
| `sendTestNotification` | Notif de test · Test notification |
| `deleteNotification` / `deleteAllNotifications` | Suppression distante · Remote deletion |
| `updateBadge` | Compteur sur l'icône · Icon badge counter |
| `isPineappleTabActive` | Détection d'onglet · Tab detection |
| `showBrowserNotification` | Notif native OS · Native OS notification |
| `getLanguage` / `setLanguage` | Gestion de la langue · Language handling |
| `renderNotifications` | Rendu DOM sécurisé · Secure DOM rendering |

## 🎨 Palette

| | Hex | Usage |
|---|---|---|
| 🟧 | `#eb5f33` | Accent principal : bouton, badge, switch actif |
| 🔵 | `#60a5fa` | Niveau info (level 0) |
| 🟢 | `#4ade80` | Succès : connecté, confirmations |
| 🔴 | `#f87171` | Erreur : déconnexion, suppression |
| 🟠 | `#fb923c` | Niveau attention (level 1) |
| 🟣 | `#a78bfa` | Nom du module source de la notif |
| ⬛ | `#0c0e17` | Fond principal |

---

## 👥 Crédits / Credits

| | Rôle / Role | |
|:---:|---|---|
| 💡 | Idée originale / Original idea | [Foxanthrope](https://github.com/foxanthrope) |
| 🖼️ | Logo | [Foxanthrope](https://github.com/Foxanthrope) |
| 🤖 | Développement / Development | [Claude](https://claude.ai) |
| 🍯 | REST API officielle / Official REST API | [Hak5](https://hak5.org) - [Documentation](https://hak5.github.io/mk7-docs/docs/rest/rest/) |
| ❤️ | Philosophie / Philosophy | Développé avec le cœur / Built with heart |

---

## 📄 Licence / License

<table>
<tr>
<td width="100" align="center">
<img src="https://polyformproject.org/noncommercial.png" width="40" align="center"/>
</td>
<td>
<b>PolyForm Noncommercial License 1.0.0</b>
</td>
</tr>
</table>

**Vous êtes libre de / You are free to :**
- ✅ **Utiliser / adapter / redistribuer** le code original ou modifié · Use / adapt / redistribute the original or modified code

**Conditions / Terms :**
- 📛 **Attribution** : Conservez la mention de licence et de copyright / Keep the license and copyright notice
- 🚫 **NonCommercial** : Usage personnel et éducatif uniquement / Personal and educational use only

*Contrairement à CC BY-NC, cette licence est conçue spécifiquement pour le code source. / Unlike CC BY-NC, this license is specifically designed for source code.*

[Texte complet / Full license text →](https://polyformproject.org/licenses/noncommercial/1.0.0)

---

<div align="center">
<br/>

<img src="icons/icon128.png" alt="PineAlert" width="96"/>

<br/><br/>

**Powered by the official Hak5 REST API**

Built for the Hak5 community 🧡
</div>
