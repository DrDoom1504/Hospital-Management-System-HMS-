/* ═══════════════════════════════════════════════
   Appointment List — script.js
   Dynamically renders cards from localStorage
   and handles search/select/details with event delegation.
   ═══════════════════════════════════════════════ */

/* ── Render appointment cards ──────────────── */
function renderAppointmentCards() {
  const list = document.getElementById("appointment-card-list");
  if (!list) return;

  const todayAppts = HMS.getTodaysAppointments();
  const patients = HMS.getPatients();

  if (todayAppts.length === 0) {
    list.innerHTML = `<p style="padding:20px;color:#999;">No appointments for today.</p>`;
    return;
  }

  list.innerHTML = todayAppts
    .map((appt) => {
      const patient = patients.find((p) => p.id === appt.patientId) || {};
      const photoSrc = patient.photo || "photo1.jpg";
      const age = patient.age || "--";

      return `
      <div class="appointment-card" data-status="${appt.status}" data-id="${appt.id}">
        <label class="select-checkbox-wrapper">
          <input type="checkbox" class="select-checkbox" />
        </label>
        <div class="card-header">
          <div class="patient-info">
            <img src="${photoSrc}" alt="${appt.patientName}" class="patient-photo" />
            <h4>${appt.patientName}</h4>
            <p id="age">Age : ${age}yrs</p>
          </div>
          <p id="time">${appt.time}</p>
        </div>
        <div class="card-details">
          <p id="fontt"><strong>Doctor:</strong> ${appt.doctorName}</p>
          <p id="fontt"><strong>Reason:</strong> ${appt.reason}</p>
          <p id="fontt"><strong>Contact:</strong> ${patient.contact || "N/A"}</p>
          <p id="fontt"><strong>Department:</strong> ${appt.department}</p>
          <br />
        </div>
        <button class="toggle-details">View Details</button>
      </div>`;
    })
    .join("");
}

/* ── Select / Remove logic (event delegation) ── */
const selectButton = document.getElementById("select-button");
const selectedCountEl = document.getElementById("selected-count");
const listContainer = document.getElementById("appointment-card-list");

selectButton.addEventListener("click", async function () {
  const isSelecting = selectButton.classList.toggle("active");
  const cards = listContainer.querySelectorAll(".appointment-card");

  if (isSelecting) {
    selectButton.textContent = "Submit Selection";
    cards.forEach((card) => {
      card.classList.add("shrinked");
      card.querySelector(".select-checkbox-wrapper").style.display = "block";
    });
  } else {
    let selectedCount = 0;
    const appointments = HMS.getAppointments();

    cards.forEach((card) => {
      const checkbox = card.querySelector(".select-checkbox");
      if (checkbox.checked) {
        const id = parseInt(card.dataset.id, 10);
        // Mark as completed in localStorage
        const idx = appointments.findIndex((a) => a.id === id);
        if (idx !== -1) appointments[idx].status = "completed";
        card.remove();
        selectedCount++;
      }
    });

    await HMS.saveAppointments(appointments);
    selectedCountEl.textContent = `Selected Items: ${selectedCount}`;
    if (selectedCount) alert(`${selectedCount} appointment(s) marked as completed.`);

    // Reset remaining cards
    listContainer.querySelectorAll(".appointment-card").forEach((card) => {
      card.classList.remove("shrinked");
      card.querySelector(".select-checkbox-wrapper").style.display = "none";
    });
    selectButton.textContent = "Select Completed/Canceled";
  }
});

// Update selected count dynamically
listContainer.addEventListener("change", function (e) {
  if (e.target.classList.contains("select-checkbox")) {
    const checkedCount = listContainer.querySelectorAll(
      ".select-checkbox:checked"
    ).length;
    selectedCountEl.textContent = `Selected Items: ${checkedCount}`;
  }
});

/* ── Toggle details (event delegation) ─────── */
listContainer.addEventListener("click", function (e) {
  if (e.target.classList.contains("toggle-details")) {
    const card = e.target.closest(".appointment-card");
    const details = card.querySelector(".card-details");
    const isVisible = details.style.display === "block";
    details.style.display = isVisible ? "none" : "block";
    e.target.textContent = isVisible ? "View Details" : "Hide Details";
  }
});

/* ── Search ─────────────────────────────────── */
document.getElementById("search-bar").addEventListener("input", function () {
  const query = this.value.toLowerCase();
  listContainer.querySelectorAll(".appointment-card").forEach((card) => {
    const name = card.querySelector(".patient-info h4").textContent.toLowerCase();
    card.style.display = name.includes(query) ? "block" : "none";
  });
});

(async function initializeAppointmentPage() {
  await HMSAuth.requireRole("staff", "../Landing page/index.html");
  HMSAuth.wireLogoutLinks("../Landing page/index.html");
  await HMS.ready();
  renderAppointmentCards();
})().catch((error) => {
  console.error("Appointment page failed to initialize:", error);
});
