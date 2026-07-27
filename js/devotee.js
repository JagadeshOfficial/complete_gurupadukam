/* ============================================================
   GURUPADUKAM — DEVOTEE CONTROLLER WITH DYNAMIC MARKETING
   ============================================================ */

const DEEP_MARKETPLACE = {
  samagri: {
    label: "Pooja Samagri",
    subs: ["All", "Standard Pooja Kits", "Homam Wood", "Traditional Herbs", "Navadhanya Mix"],
    items: [
      { name: "Satyanarayana Standard Kit", price: "₹1,250", img: "🌸", desc: "All essential herbs, powder & items" },
      { name: "Premium Dry Homam Wood Bundle", price: "₹450", img: "🪵", desc: "Pure Mango wood pieces dry-cured" },
      { name: "Panchamrutha Herbs Set", price: "₹180", img: "🍯", desc: "Traditional organic elements" }
    ]
  },
  gifting: {
    label: "Gifting (Gold/Silver)",
    subs: ["All", "Gold Coins", "Silver Coins", "Silver Kalasam", "Brass Return Gifts"],
    items: [
      { name: "24K Laxmi Gold Coin 1g", price: "₹7,200", img: "🪙", desc: "99.9% Pure gold certified" },
      { name: "Vedic Silver Kalasam (Small)", price: "₹2,800", img: "🥛", desc: "925 Sterling Silver hallmarked" },
      { name: "Brass Ganesha Shubh Return Gift", price: "₹350", img: "🎁", desc: "Handcrafted brass decor pack" }
    ]
  },
  flowers: {
    label: "Flowers",
    subs: ["All", "Fresh Garlands", "Loose Flowers", "Lotus Buds", "Door Torans"],
    items: [
      { name: "Premium Jasmine Door Toran (5ft)", price: "₹490", img: "🌿", desc: "Fresh hand-knotted floral hangings" },
      { name: "Sacred Red Lotus Bud Pair", price: "₹150", img: "🪷", desc: "Freshly plucked for Homam use" },
      { name: "Saffron Marigold Garland (Thick)", price: "₹280", img: "🌼", desc: "Standard temple-grade garland" }
    ]
  },
  nadaswaram: {
    label: "Nadaswaram & Music",
    subs: ["All", "Standard Duo Duo", "Premium Troupe", "Royal Temple Band"],
    items: [
      { name: "Traditional Nadaswaram Duo Team", price: "₹12,000", img: "🎺", desc: "2 Artists playing Nadaswaram + Thavil" },
      { name: "Premium Marriage Music Troupe", price: "₹25,000", img: "🥁", desc: "4 Artists with live classical setups" }
    ]
  }
};

let currentMarketCategory = "samagri";
let currentMarketSub = "All";

function switchMarketCategory(catKey) {
  currentMarketCategory = catKey;
  currentMarketSub = "All";
  
  document.querySelectorAll(".market-nav-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  event.currentTarget.classList.add("active");

  renderMarketSubcategories();
  renderMarketItems();
}

function renderMarketSubcategories() {
  const container = document.getElementById("market-subcategories-container");
  if (!container) return;

  const cat = DEEP_MARKETPLACE[currentMarketCategory];
  container.innerHTML = cat.subs.map(sub => `
    <span class="market-sub-chip ${sub === currentMarketSub ? 'active' : ''}" onclick="selectMarketSub('${sub}')">
      ${sub}
    </span>
  `).join("");
}

function selectMarketSub(sub) {
  currentMarketSub = sub;
  renderMarketSubcategories();
  renderMarketItems();
}

function renderMarketItems() {
  const container = document.getElementById("market-items-grid");
  if (!container) return;

  const cat = DEEP_MARKETPLACE[currentMarketCategory];
  container.innerHTML = cat.items.map(item => `
    <div class="product-card hover-lift" onclick="showToast('${item.name} added to booking list!', 'success')">
      <div class="product-img">${item.img}</div>
      <div class="product-body">
        <h4 class="product-name">${item.name}</h4>
        <p class="text-xs text-muted mb-2">${item.desc}</p>
        <div class="flex justify-between items-center">
          <span class="product-price">${item.price}</span>
          <button class="btn btn-outline-gold btn-sm">+ Add</button>
        </div>
      </div>
    </div>
  `).join("");
}

function toggleFavPurohit(element, purohitId) {
  element.classList.toggle("active");
  if (element.classList.contains("active")) {
    showToast("Added to Favorites list!", "success");
  } else {
    showToast("Removed from Favorites", "info");
  }
  event.stopPropagation();
}

function openShareProfileModal(purohitId) {
  const modal = document.getElementById("share-profile-modal");
  modal.classList.add("open");
  
  // Customise modal link details
  document.getElementById("share-link-url").value = `https://gurupadukam.com/purohit/${purohitId}`;
  document.getElementById("qr-id-label").innerText = `Pandit ID: GP-PUR-9982`;
}

function closeShareModal() {
  document.getElementById("share-profile-modal").classList.remove("open");
}

function copyShareLink() {
  const linkInput = document.getElementById("share-link-url");
  linkInput.select();
  document.execCommand("copy");
  showToast("Profile link copied successfully!", "success");
}

function renderComparisonMatrix() {
  const matrix = document.getElementById("quotes-matrix-element");
  if (!matrix) return;

  // Real comparison layout matching price, distance, delivery times, and protections
  matrix.innerHTML = `
    <table class="quote-comparison-matrix">
      <thead>
        <tr>
          <th>Store Vendor</th>
          <th>Total Cost</th>
          <th>ETA / Delivery</th>
          <th>Rating / Protection</th>
          <th>Choice</th>
        </tr>
      </thead>
      <tbody>
        <tr class="selected" onclick="selectVendorQuote(this, 1250)">
          <td><b>Sri Sai Pooja Stores</b></td>
          <td>₹1,250</td>
          <td>45 Mins (Fastest)</td>
          <td>4.8 ★ / Escrow Protected</td>
          <td><input type="radio" name="vendorQuote" checked></td>
        </tr>
        <tr onclick="selectVendorQuote(this, 1100)">
          <td><b>Lakshmi Sacred Traders</b></td>
          <td>₹1,100</td>
          <td>2 Hours</td>
          <td>4.6 ★ / Protected</td>
          <td><input type="radio" name="vendorQuote"></td>
        </tr>
        <tr onclick="selectVendorQuote(this, 1380)">
          <td><b>Kailash Devotee Materials</b></td>
          <td>₹1,380</td>
          <td>1 Hour</td>
          <td>4.9 ★ / Escrow Protected</td>
          <td><input type="radio" name="vendorQuote"></td>
        </tr>
      </tbody>
    </table>
  `;
}

function selectVendorQuote(row, price) {
  document.querySelectorAll(".quote-comparison-matrix tr").forEach(r => r.classList.remove("selected"));
  row.classList.add("selected");
  row.querySelector("input").checked = true;
  showToast(`Selected vendor. Materials price updated to ₹${price}`, "info");
}

function renderDetailedBookingModal(bookingId) {
  const modal = document.getElementById("booking-detail-modal");
  
  // Custom configuration inside Detailed view sheets
  document.getElementById("b-detail-bkg-id").innerText = `Booking Unique ID: ${bookingId}`;
  document.getElementById("b-detail-pur-id").innerText = `Purohit Registration ID: GP-PUR-7382`;
  document.getElementById("b-detail-dev-id").innerText = `Devotee ID: GP-DEV-1008`;
  document.getElementById("b-detail-loc").innerText = `Mylapore Shivalaya Marg, Chennai (Tamil Nadu)`;
  
  modal.classList.add("open");
}

function closeBookingDetailModal() {
  document.getElementById("booking-detail-modal").classList.remove("open");
}
