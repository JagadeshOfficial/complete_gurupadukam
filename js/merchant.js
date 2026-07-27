/* ============================================================
   GURUPADUKAM — MERCHANT CONTROL & QUOTATION MODULE
   ============================================================ */

const MOCK_RFQS = [
  {
    id: "rfq-101",
    pooja: "Griha Pravesh Pooja",
    client: "Rajesh Kumar (Mylapore)",
    distance: "2.4 km",
    items: ["Turmeric powder (100g)", "Kumkum (100g)", "Mango leaves (25 pcs)", "Panchapatra brass set"],
    status: "pending"
  },
  {
    id: "rfq-102",
    pooja: "Satyanarayana Pooja Materials",
    client: "Srinivas Rao (Adyar)",
    distance: "5.1 km",
    items: ["Coconut (2 pcs)", "Betel leaves (50 pcs)", "Prasadam wheat ravva (1kg)", "Kalasam brass pot"],
    status: "quoted"
  }
];

function renderMerchantRFQs() {
  const container = document.getElementById("merchant-rfq-container");
  if (!container) return;

  container.innerHTML = MOCK_RFQS.map(rfq => `
    <div class="order-card hover-lift" id="card-${rfq.id}">
      <div class="order-card-header">
        <span class="font-bold text-serif">${rfq.pooja}</span>
        <span class="badge ${rfq.status === 'pending' ? 'badge-warning' : 'badge-success'}">
          ${rfq.status === 'pending' ? 'Action Required' : 'Quotation Submitted'}
        </span>
      </div>
      <div class="order-card-body">
        <p class="text-xs text-muted">Devotee: ${rfq.client} • 📍 ${rfq.distance} away</p>
        <ul class="text-sm text-secondary mt-2 mb-4" style="list-style-type: square; padding-left: var(--sp-4);">
          ${rfq.items.map(item => `<li>${item}</li>`).join("")}
        </ul>
        
        ${rfq.status === 'pending' ? `
          <div class="flex gap-2">
            <input type="number" class="input flex-1" placeholder="Enter Quote Price (₹)" id="price-${rfq.id}" style="min-height: 38px;">
            <button class="btn btn-primary btn-sm" onclick="submitMerchantQuote('${rfq.id}')">Submit Quote</button>
          </div>
        ` : `
          <p class="text-xs text-success font-semibold">✓ Offered pricing at ₹1,250 with delivery within 2 hours.</p>
        `}
      </div>
    </div>
  `).join("");
}

function submitMerchantQuote(rfqId) {
  const price = document.getElementById(`price-${rfqId}`).value;
  if (!price || price <= 0) {
    showToast("Please enter a valid price quote", "error");
    return;
  }

  const rfq = MOCK_RFQS.find(r => r.id === rfqId);
  if (rfq) {
    rfq.status = "quoted";
    showToast(`Quote of ₹${price} submitted successfully!`, "success");
    renderMerchantRFQs();
  }
}
