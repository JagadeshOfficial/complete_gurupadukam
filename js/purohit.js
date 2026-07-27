/* ============================================================
   GURUPADUKAM — PUROHIT SWAP BROADCASTING & LEAVE ENGINE
   ============================================================ */

const MOCK_SWAP_REQUESTS = [
  {
    id: "swap-808",
    ritualName: "Graha Pravesham (House Warming)",
    devoteeName: "Mr. Ramesh Kumar",
    devoteeId: "GP-DEV-9021",
    date: "13 July 2026",
    time: "8:30 AM",
    charges: "₹5,100",
    location: "Mylapore, Chennai (3.2 km away)",
    senderId: "GP-PUR-2201",
    senderName: "Pandit Hrishikesh",
    status: "active"
  }
];

function broadcastSwapOffer(bookingId) {
  // Transfer booking to Swap Board
  showToast("Swap request broadcasted to nearby verified Purohits!", "success");
  
  const swapBanner = document.getElementById("swap-broadcast-container");
  if (swapBanner) {
    swapBanner.innerHTML = `
      <div class="swap-alert-banner">
        <span class="radar-dot"></span>
        <h4 class="font-bold text-serif text-sm">Your Broadcast is Live</h4>
        <p class="text-xs text-secondary mt-1">Offering Griha Pravesh Pooja on 13 July (₹5,100). Reallocating to nearby Purohit...</p>
        <button class="btn btn-secondary btn-sm mt-3" onclick="cancelSwapBroadcast()">Cancel Broadcast</button>
      </div>
    `;
    swapBanner.classList.remove("hidden");
  }
}

function cancelSwapBroadcast() {
  showToast("Swap broadcast cancelled", "info");
  const swapBanner = document.getElementById("swap-broadcast-container");
  if (swapBanner) swapBanner.classList.add("hidden");
}

function renderSwapBoard() {
  const container = document.getElementById("purohit-swap-board-container");
  if (!container) return;

  container.innerHTML = MOCK_SWAP_REQUESTS.map(req => `
    <div class="swap-alert-banner mb-3" id="swap-card-${req.id}">
      <span class="radar-dot"></span>
      <h4 class="font-bold text-serif text-gold">${req.ritualName}</h4>
      <p class="text-xs text-secondary mt-1">📅 ${req.date} at ${req.time} • 💰 ${req.charges}</p>
      <p class="text-xs text-muted mt-2">📍 ${req.location}</p>
      <p class="text-xs text-saffron font-semibold mt-1">Sent by: ${req.senderName} (Emergency Swap)</p>
      
      <div class="flex gap-2 mt-4">
        <button class="btn btn-primary btn-sm flex-1" onclick="acceptSwapOffer('${req.id}')">Accept & Take Over</button>
        <button class="btn btn-ghost btn-sm" onclick="rejectSwapCard('${req.id}')">Dismiss</button>
      </div>
    </div>
  `).join("");
}

function acceptSwapOffer(reqId) {
  const req = MOCK_SWAP_REQUESTS.find(r => r.id === reqId);
  if (!req) return;

  showToast(`Accepted! You are now the assigned Purohit for ${req.devoteeName}. Devotee notified.`, "success");
  
  // Notification dispatch simulator
  setTimeout(() => {
    showToast(`SMS & WhatsApp details dispatched to devotee (${req.devoteeName}).`, "info");
  }, 1500);

  const card = document.getElementById(`swap-card-${reqId}`);
  if (card) card.remove();
}

function rejectSwapCard(reqId) {
  const card = document.getElementById(`swap-card-${reqId}`);
  if (card) card.remove();
}
