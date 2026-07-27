/* ============================================================
   GURUPADUKAM — PANCHANGAM & CALENDAR ENGINE
   ============================================================ */

function initPanchangamCalendar() {
  const container = document.getElementById("calendar-grid-container");
  if (!container) return;

  // Render a 30-day block representing current month
  let html = "";
  
  // Day headers
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  days.forEach(d => {
    html += `<div class="day-header">${d}</div>`;
  });

  // Empty cells for alignment (mock offset)
  for (let i = 0; i < 3; i++) {
    html += `<div class="cal-day" style="opacity: 0.25;"></div>`;
  }

  // Auspicious lunar cycles
  const auspiciousDays = [5, 11, 15, 23, 27];

  for (let date = 1; date <= 28; date++) {
    const isAuspicious = auspiciousDays.includes(date);
    const isToday = date === 10;
    
    html += `
      <div class="cal-day ${isAuspicious ? 'auspicious' : ''} ${isToday ? 'today' : ''}" onclick="selectCalendarDate(${date})">
        <div class="cal-day-num">${date}</div>
        <div class="cal-day-tithi">${isAuspicious ? '✨ Shubh' : 'Prathama'}</div>
      </div>
    `;
  }

  container.innerHTML = html;
}

function selectCalendarDate(date) {
  showToast(`Selected date: ${date} July 2026`, "info");
  
  document.querySelectorAll(".cal-day").forEach(el => el.classList.remove("selected"));
  event.currentTarget.classList.add("selected");
}
