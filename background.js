"use strict";

const state = {
  baseUrl: null,
  username: "root",
  password: null,
  token: null,
  connected: false,
  lastNotifications: [],
  seenIds: new Set(),
  pollTimer: null,
  pollIntervalMs: 15000,
  debugMode: false,
  lastError: null
};

const API_PATHS = {
  login: "/api/login",
  notifications: "/api/notifications"
};

// ---------------------------------------------
// Badge sur l'icône de l'extension
// ---------------------------------------------
async function updateBadge() {
  const count = state.lastNotifications.length;

  if (!state.connected || count === 0) {
    await browser.browserAction.setBadgeText({ text: "" });
    return;
  }

  await browser.browserAction.setBadgeText({ text: String(count) });
  await browser.browserAction.setBadgeBackgroundColor({ color: "#eb5f33" });
  if (browser.browserAction.setBadgeTextColor) {
    await browser.browserAction.setBadgeTextColor({ color: "#ffffff" });
  }
}

// ---------------------------------------------
// Authentification
// ---------------------------------------------
async function doLogin() {
  const url = `${state.baseUrl}${API_PATHS.login}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: state.username, password: state.password })
  });

  const rawText = await resp.text();
  if (!resp.ok) throw new Error(`Login échoué (HTTP ${resp.status}) : ${rawText}`);

  let data;
  try { data = JSON.parse(rawText); }
  catch (e) { throw new Error("Réponse login non-JSON : " + rawText); }

  if (!data.token) throw new Error("Aucun token dans la réponse : " + rawText);

  state.token = data.token;
  return data.token;
}

async function apiFetch(path, options = {}) {
  if (!state.token) await doLogin();

  const attempt = (token) =>
    fetch(`${state.baseUrl}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`
      }
    });

  let resp = await attempt(state.token);
  if (resp.status === 401) {
    await doLogin();
    resp = await attempt(state.token);
  }
  return resp;
}

// ---------------------------------------------
// Notifications
// ---------------------------------------------
async function fetchNotificationsRaw() {
  const resp = await apiFetch(API_PATHS.notifications);
  const text = await resp.text();
  if (!resp.ok) throw new Error(`Erreur notifications (HTTP ${resp.status}) : ${text}`);
  return text;
}

function parseNotificationsList(rawText) {
  let data;
  try { data = JSON.parse(rawText); }
  catch (e) { throw new Error("Réponse notifications non-JSON : " + rawText); }

  if (Array.isArray(data)) return data;
  return data.notifications || [];
}

async function sendTestNotification() {
  const resp = await apiFetch(API_PATHS.notifications, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      level: 0,
      message: "Notification de test depuis PineAlert",
      module_name: "pinealert"
    })
  });
  const text = await resp.text();
  if (!resp.ok) throw new Error(`Erreur envoi test (HTTP ${resp.status}) : ${text}`);
  return JSON.parse(text);
}

async function deleteNotification(id) {
  const resp = await apiFetch(`${API_PATHS.notifications}/${id}`, { method: "DELETE" });
  const text = await resp.text();
  if (!resp.ok) throw new Error(`Erreur suppression (HTTP ${resp.status}) : ${text}`);
  return JSON.parse(text);
}

async function deleteAllNotifications() {
  const resp = await apiFetch(API_PATHS.notifications, { method: "DELETE" });
  const text = await resp.text();
  if (!resp.ok) throw new Error(`Erreur suppression totale (HTTP ${resp.status}) : ${text}`);
  return JSON.parse(text);
}

// ---------------------------------------------
// Onglet actif = Pineapple ?
// ---------------------------------------------
async function isPineappleTabActive() {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tabs.length || !tabs[0].url) return false;
    const base = new URL(state.baseUrl);
    const active = new URL(tabs[0].url);
    return active.hostname === base.hostname;
  } catch (e) {
    return false;
  }
}

async function levelToLabel(level) {
  switch (level) {
    case 0: return await t("levelInfo");
    case 1: return await t("levelWarning");
    case 2: return await t("levelCritical");
    default: return `Level ${level}`;
  }
}

async function showBrowserNotification(notif) {
  const id = `pinealert-${notif.id}-${Date.now()}`;
  const levelLabel = await levelToLabel(notif.level);
  const appName = await t("appName");

  browser.notifications.create(id, {
    type: "basic",
    iconUrl: browser.runtime.getURL("icons/icon128.png"),
    title: notif.module_name ? `${notif.module_name} — ${levelLabel}` : appName,
    message: notif.message || ""
  });
}

// ---------------------------------------------
// Boucle de vérification
// ---------------------------------------------
async function checkNotifications() {
  if (!state.connected) return;

  try {
    const rawText = await fetchNotificationsRaw();
    const list = parseNotificationsList(rawText);
    state.lastNotifications = list;
    state.lastError = null;

    await updateBadge();

    const onPineappleTab = await isPineappleTabActive();
    const shouldSuppress = onPineappleTab && !state.debugMode;

    for (const notif of list) {
      const notifId = String(notif.id);
      const isNew = !state.seenIds.has(notifId);

      if (isNew) {
        state.seenIds.add(notifId);
        if (!shouldSuppress) {
          await showBrowserNotification(notif);
        }
      }
    }
  } catch (err) {
    console.error("PineAlert:", err.message);
    state.lastError = err.message;
  }
}

function startPolling() {
  if (state.pollTimer) clearInterval(state.pollTimer);
  state.pollTimer = setInterval(checkNotifications, state.pollIntervalMs);
  checkNotifications();
}

function stopPolling() {
  if (state.pollTimer) clearInterval(state.pollTimer);
  state.pollTimer = null;
}

// ---------------------------------------------
// Clic sur notification navigateur -> focus onglet Pineapple
// ---------------------------------------------
browser.notifications.onClicked.addListener(async (notificationId) => {
  if (!state.baseUrl) return;
  const base = new URL(state.baseUrl);
  const tabs = await browser.tabs.query({});
  const existing = tabs.find(t => t.url && t.url.includes(base.hostname));

  if (existing) {
    await browser.tabs.update(existing.id, { active: true });
    await browser.windows.update(existing.windowId, { focused: true });
  } else {
    await browser.tabs.create({ url: state.baseUrl });
  }
  browser.notifications.clear(notificationId);
});

// ---------------------------------------------
// Messages depuis le popup
// ---------------------------------------------
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message).then(sendResponse);
  return true;
});

async function handleMessage(message) {
  switch (message.type) {

    case "CONNECT": {
      state.baseUrl = message.baseUrl.replace(/\/$/, "");
      state.username = message.username || "root";
      state.password = message.password;
      state.token = null;

      try {
        await doLogin();
        state.connected = true;
        startPolling();
        return { success: true };
      } catch (err) {
        state.connected = false;
        return { success: false, error: err.message };
      }
    }

    case "DISCONNECT": {
      state.connected = false;
      state.token = null;
      state.password = null;
      state.lastNotifications = [];
      state.seenIds.clear();
      stopPolling();
      await updateBadge();
      return { success: true };
    }

    case "SET_DEBUG": {
      state.debugMode = !!message.value;
      return { success: true, debugMode: state.debugMode };
    }

    case "GET_STATE": {
      return {
        connected: state.connected,
        baseUrl: state.baseUrl,
        username: state.username,
        lastNotifications: state.lastNotifications,
        lastError: state.lastError,
        debugMode: state.debugMode
      };
    }

    case "REFRESH": {
      try {
        await checkNotifications();
        return { success: true, notifications: state.lastNotifications };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    case "SEND_TEST": {
      try {
        await sendTestNotification();
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    case "DELETE_NOTIFICATION": {
      try {
        await deleteNotification(message.id);
        state.lastNotifications = state.lastNotifications.filter(
          n => String(n.id) !== String(message.id)
        );
        await updateBadge();
        return { success: true, notifications: state.lastNotifications };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    case "DELETE_ALL": {
      try {
        await deleteAllNotifications();
        state.lastNotifications = [];
        state.seenIds.clear();
        await updateBadge();
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    case "GET_RAW_DEBUG": {
      try {
        const raw = await fetchNotificationsRaw();
        return { success: true, raw };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    default:
      return { success: false, error: "Message inconnu" };
  }
}