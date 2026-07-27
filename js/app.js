/* ============================================================
   GURUPADUKAM — MAIN ENTRY POINT & GLOBAL CONTROLLER
   ============================================================ */

// Global State
const state = {
  currentRole: null, // devotee, purohit, merchant, admin
  language: "en",
  user: null,
  cart: [],
  selectedPurohit: null,
  activeBooking: null,
  notifications: [
    { id: 1, title: "Muhurtham Confirmed", desc: "Pooja scheduled for next Monday 8:30 AM", time: "2h ago", unread: true },
    { id: 2, title: "Profile Approved", desc: "Purohit certification verification complete", time: "1d ago", unread: false }
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

function initApp() {
  // Splash execution
  setTimeout(() => {
    router.navigate("screen-language");
  }, 2200);

  // Bind forms & navigation
  updateUILanguageStrings();
}

// Global UI helper functions
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "fade-down 0.3s ease forwards, fade-in 0.3s reverse forwards";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function selectLanguageAndContinue(langCode) {
  setLanguage(langCode);
  document.querySelectorAll(".lang-card").forEach(c => c.classList.remove("selected"));
  event.currentTarget.classList.add("selected");
  setTimeout(() => {
    router.navigate("screen-role");
  }, 300);
}

function selectRoleAndContinue(role) {
  state.currentRole = role;
  
  if (role === "admin") {
    router.navigate("screen-admin-dashboard");
    return;
  }
  
  router.navigate("screen-auth-login");
  
  // Customise auth screen metadata based on selected role
  const title = document.getElementById("auth-role-title");
  if (role === "purohit") {
    title.innerText = "Purohit Access Portal";
  } else if (role === "merchant") {
    title.innerText = "Merchant Partner Hub";
  } else {
    title.innerText = "Devotee Portal";
  }
}

function goBack() {
  router.goBack();
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  showToast(`Switched to ${next} mode`, "info");
}
