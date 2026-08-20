const loginForm = document.getElementById("loginForm");
const connectedPanel = document.getElementById("connectedPanel");
const statusMsg = document.getElementById("statusMsg");
const statusDot = document.getElementById("statusDot");
const notifList = document.getElementById("notifList");
const rawBox = document.getElementById("rawBox");
const debugCheckbox = document.getElementById("debugMode");
const langToggle = document.getElementById("langToggle");
const creditsEl = document.getElementById("credits");

const DEFAULT_PINEAPPLE_URL = "http://172.16.42.1:1471";
let currentLang = "en";

// ---------------------------------------------
// Traductions (texte uniquement, aucun HTML dynamique)
// ---------------------------------------------
async function applyTranslations() {
  currentLang = await getLanguage();
  const dict = I18N_STRINGS[currentLang];

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key] !== undefined) el.placeholder = dict[key];
  });

  langToggle.textContent = currentLang === "fr" ? "🇬🇧" : "🇫🇷";
  renderCredits();
}

langToggle.addEventListener("click", async () => {
  const newLang = currentLang === "fr" ? "en" : "fr";
  await setLanguage(newLang);
  await applyTranslations();
});

// ---------------------------------------------
// Crédits — construits via DOM, sans innerHTML
// ---------------------------------------------
function buildCreditLine(prefixText, linkText, url) {
  const p = document.createElement("p");
  p.appendChild(document.createTextNode(prefixText + " "));
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = linkText;
  p.appendChild(a);
  return p;
}

function renderCredits() {
  creditsEl.textContent = ""; // reset sûr

  const lines = currentLang === "fr"
    ? [
        buildCreditLine("💡 Idée par", "Foxanthrope", "https://github.com/foxanthrope"),
        buildCreditLine("🤖 Développé par", "Claude", "https://claude.ai"),
        buildCreditLine("🍯 Pour les appareils", "Hak5", "https://hak5.org")
      ]
    : [
        buildCreditLine("💡 Idea by", "Foxanthrope", "https://github.com/foxanthrope"),
        buildCreditLine("🤖 Built by", "Claude", "https://claude.ai"),
        buildCreditLine("🍯 For", "Hak5", "https://hak5.org")
      ];

  lines.forEach(line => creditsEl.appendChild(line));

  const heart = document.createElement("p");
  heart.className = "heart";
  heart.textContent = currentLang === "fr" ? "Créé avec ❤️" : "Built with ❤️";
  creditsEl.appendChild(heart);
}

// ---------------------------------------------
// Helpers UI
// ---------------------------------------------
function showMessage(text, type = "") {
  statusMsg.textContent = text;
  statusMsg.className = "status-text" + (type ? " " + type : "");
  statusMsg.classList.remove("hidden");
  if (type === "success") {
    setTimeout(() => statusMsg.classList.add("hidden"), 3000);
  }
}

function levelClass(level) {
  return `level-${level ?? 0}`;
}

// ---------------------------------------------
// Rendu des notifications — DOM sécurisé (pas d'innerHTML)
// ---------------------------------------------
function renderNotifications(list) {
  const dict = I18N_STRINGS[currentLang];
  notifList.textContent = ""; // reset sûr

  if (!list || list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = dict.emptyState;
    notifList.appendChild(empty);
    return;
  }

  list.slice().reverse().forEach(n => {
    const item = document.createElement("div");
    item.className = "notif-item";

    const dot = document.createElement("span");
    dot.className = `level-dot ${levelClass(n.level)}`;
    item.appendChild(dot);

    const content = document.createElement("div");
    content.className = "content";

    if (n.module_name) {
      const mod = document.createElement("div");
      mod.className = "module";
      mod.textContent = n.module_name; // textContent = échappement automatique
      content.appendChild(mod);
    }

    const msg = document.createElement("div");
    msg.className = "message";
    msg.textContent = n.message || ""; // sécurisé contre injection
    content.appendChild(msg);

    item.appendChild(content);

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "🗑";
    delBtn.title = "Delete";
    delBtn.dataset.id = n.id;
    delBtn.addEventListener("click", async () => {
      delBtn.disabled = true;
      const resp = await browser.runtime.sendMessage({ type: "DELETE_NOTIFICATION", id: n.id });
      if (resp.success) {
        renderNotifications(resp.notifications);
        showMessage(I18N_STRINGS[currentLang].msgDeleted, "success");
      } else {
        showMessage(resp.error, "error");
        delBtn.disabled = false;
      }
    });
    item.appendChild(delBtn);

    notifList.appendChild(item);
  });
}

async function refreshState() {
  const state = await browser.runtime.sendMessage({ type: "GET_STATE" });
  if (state.connected) {
    loginForm.classList.add("hidden");
    connectedPanel.classList.remove("hidden");
    statusDot.className = "status-dot connected";
    renderNotifications(state.lastNotifications);
    debugCheckbox.checked = state.debugMode;
    if (state.lastError) showMessage(state.lastError, "error");
  } else {
    loginForm.classList.remove("hidden");
    connectedPanel.classList.add("hidden");
    statusDot.className = "status-dot";
  }
}

// ---------------------------------------------
// Événements
// ---------------------------------------------
document.getElementById("connectBtn").addEventListener("click", async () => {
  const dict = I18N_STRINGS[currentLang];
  let baseUrl = document.getElementById("baseUrl").value.trim();
  const username = document.getElementById("username").value.trim() || "root";
  const password = document.getElementById("password").value;

  if (!baseUrl) {
    baseUrl = DEFAULT_PINEAPPLE_URL;
    document.getElementById("baseUrl").value = baseUrl;
  }

  if (!password) {
    showMessage(dict.msgFillFields, "error");
    return;
  }

  try {
    const url = new URL(baseUrl);
    const granted = await browser.permissions.request({
      origins: [`${url.protocol}//${url.hostname}/*`]
    });
    if (!granted) {
      showMessage(dict.msgPermissionDenied, "error");
      return;
    }
  } catch (e) {
    showMessage(dict.msgInvalidUrl, "error");
    return;
  }

  showMessage(dict.msgConnecting);
  const resp = await browser.runtime.sendMessage({ type: "CONNECT", baseUrl, username, password });

  if (resp.success) {
    showMessage(dict.msgConnected, "success");
    await refreshState();
  } else {
    statusDot.className = "status-dot error";
    showMessage(resp.error, "error");
  }
});

document.getElementById("refreshBtn").addEventListener("click", async () => {
  const dict = I18N_STRINGS[currentLang];
  const resp = await browser.runtime.sendMessage({ type: "REFRESH" });
  if (resp.success) {
    renderNotifications(resp.notifications);
    showMessage(dict.msgRefreshed, "success");
  } else {
    showMessage(resp.error, "error");
  }
});

document.getElementById("testBtn").addEventListener("click", async () => {
  const dict = I18N_STRINGS[currentLang];
  showMessage(dict.msgSendingTest);
  const resp = await browser.runtime.sendMessage({ type: "SEND_TEST" });
  if (resp.success) {
    showMessage(dict.msgTestSent, "success");
  } else {
    showMessage(resp.error, "error");
  }
});

document.getElementById("clearAllBtn").addEventListener("click", async () => {
  const dict = I18N_STRINGS[currentLang];
  const resp = await browser.runtime.sendMessage({ type: "DELETE_ALL" });
  if (resp.success) {
    renderNotifications([]);
    showMessage(dict.msgClearAllDone, "success");
  } else {
    showMessage(resp.error, "error");
  }
});

document.getElementById("disconnectBtn").addEventListener("click", async () => {
  const dict = I18N_STRINGS[currentLang];
  await browser.runtime.sendMessage({ type: "DISCONNECT" });
  showMessage(dict.msgDisconnected);
  await refreshState();
});

document.getElementById("debugBtn").addEventListener("click", async () => {
  const resp = await browser.runtime.sendMessage({ type: "GET_RAW_DEBUG" });
  rawBox.classList.remove("hidden");
  rawBox.textContent = resp.success ? resp.raw : "Erreur : " + resp.error;
});

debugCheckbox.addEventListener("change", async () => {
  await browser.runtime.sendMessage({ type: "SET_DEBUG", value: debugCheckbox.checked });
});

// ---------------------------------------------
// Démarrage
// ---------------------------------------------
(async () => {
  await applyTranslations();
  await refreshState();
})();