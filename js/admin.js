/* ============================================================
   GURUPADUKAM — ADMIN APPROVAL & CMS WORKFLOWS
   ============================================================ */

const MOCK_APPLICATIONS = [
  { id: "app-201", name: "Pandit Hrishikesh Shastri", location: "Varanasi", Veda: "Yajurveda", exp: 18, status: "Pending Verification" },
  { id: "app-202", name: "Sri Venkata Ramana", location: "Tirupati", Veda: "Agama Shastra", exp: 25, status: "Pending Verification" }
];

function renderAdminAppQueue() {
  const container = document.getElementById("admin-approval-queue");
  if (!container) return;

  container.innerHTML = MOCK_APPLICATIONS.map(app => `
    <div class="booking-list-item hover-lift" id="app-card-${app.id}">
      <div class="avatar avatar-md avatar-ring">${app.name.charAt(0)}</div>
      <div class="flex-1">
        <h4 class="font-bold text-serif">${app.name}</h4>
        <p class="text-xs text-muted">📍 ${app.location} • 📖 ${app.Veda}</p>
        <p class="text-xs text-saffron font-semibold mt-1">Exp: ${app.exp} Years</p>
        
        <div class="flex gap-2 mt-3">
          <button class="btn btn-primary btn-sm flex-1" onclick="approvePurohitApplication('${app.id}')">Approve Profile</button>
          <button class="btn btn-secondary btn-sm" onclick="rejectPurohitApplication('${app.id}')">Reject</button>
        </div>
      </div>
    </div>
  `).join("");
}

function approvePurohitApplication(id) {
  showToast("Application approved. Purohit is now public!", "success");
  const card = document.getElementById(`app-card-${id}`);
  if (card) card.remove();
}

function rejectPurohitApplication(id) {
  showToast("Application marked as rejected", "warning");
  const card = document.getElementById(`app-card-${id}`);
  if (card) card.remove();
}
