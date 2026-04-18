const sidebar = document.querySelector(".sidebar");
const sidebarToggler = document.querySelector(".sidebar-toggler");
const menuToggler = document.querySelector(".menu-toggler");
const main = document.querySelector(".section");

const collapsedSidebarHeight = "56px";
const fullSidebarHeight = "calc(100vh - 32px)";

sidebarToggler.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  main.classList.toggle("active");
});

const toggleMenu = (isMenuAction) => {
  sidebar.style.height = isMenuAction ? `${sidebar.scrollHeight}px` : collapsedSidebarHeight;
  menuToggler.querySelector("span").innerHTML = isMenuAction ? "close" : "menu";
};

menuToggler.addEventListener("click", () => {
  toggleMenu(sidebar.classList.toggle("menu-active"));
});

window.addEventListener("resize", () => {
  if (window.innerHeight >= 800) {
    sidebar.style.height = fullSidebarHeight;
  } else {
    sidebar.classList.remove("collapsed");
    toggleMenu(sidebar.classList.contains("menu-active"));
  }
});

const timeElement = document.querySelector(".time");
const dateElement = document.querySelector(".date");

function formatTimeClock(date) {
  const hours = date.getHours();
  const mins = date.getMinutes();
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
}

function formatDateClock(date) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
}

setInterval(() => {
  const now = new Date();
  timeElement.textContent = formatTimeClock(now);
  dateElement.textContent = formatDateClock(now);
}, 200);

let currentPatient = { id: 1, name: "Patient" };

function renderGreeting() {
  const hour = new Date().getHours();
  let greeting = "Good Morning!";
  if (hour >= 12 && hour < 17) greeting = "Good Afternoon!";
  else if (hour >= 17) greeting = "Good Evening!";

  document.getElementById("pd-greeting-msg").textContent = greeting;
  document.getElementById("pd-patient-name").textContent = currentPatient.name;
}

function renderNextAppointment() {
  const container = document.getElementById("pd-next-appt-body");
  const appointments = HMS.getAppointments()
    .filter((appointment) => {
      return (
        appointment.patientId === currentPatient.id &&
        appointment.date >= HMS.getTodayStr() &&
        appointment.status === "scheduled"
      );
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (!appointments.length) {
    container.innerHTML = `<p class="pd-no-data">No upcoming appointments. <a href="../AppointmentForm/index.html">Book one</a></p>`;
    return;
  }

  const next = appointments[0];
  const dateObj = new Date(next.date + "T00:00:00");
  container.innerHTML = `
    <div class="pd-appt-detail">
      <div class="pd-appt-date-badge">
        <span class="pd-appt-day">${dateObj.getDate()}</span>
        <span class="pd-appt-month">${dateObj.toLocaleString("en-US", { month: "short" })}</span>
      </div>
      <div class="pd-appt-info">
        <p class="pd-appt-doctor">${next.doctorName}</p>
        <p class="pd-appt-time"><span class="material-symbols-rounded" style="font-size:16px;vertical-align:middle;">schedule</span> ${next.time} - ${next.endTime}</p>
        <p class="pd-appt-reason">${next.reason}</p>
        <span class="pd-appt-dept-badge">${next.department}</span>
      </div>
    </div>
  `;
}

function renderVitalsChart() {
  const vitals = HMS.getPatientVitals();
  if (!vitals || !vitals.dates) return;

  const chart = new ApexCharts(document.getElementById("pd-vitals-chart"), {
    chart: { type: "line", height: 220, toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "Montserrat, sans-serif" },
    series: [
      { name: "Systolic BP", data: vitals.bloodPressureSystolic },
      { name: "Heart Rate", data: vitals.heartRate },
      { name: "Weight (kg)", data: vitals.weight },
    ],
    colors: ["#e74c3c", "#e67e22", "#3498db"],
    stroke: { width: 2.5, curve: "smooth" },
    markers: { size: 4, strokeWidth: 0 },
    xaxis: { categories: vitals.dates, labels: { style: { fontSize: "11px" } } },
    yaxis: { show: false },
    grid: { borderColor: "rgba(0,0,0,0.06)", padding: { top: -10, bottom: 0 } },
    legend: { position: "top", fontSize: "11px", markers: { width: 8, height: 8 } },
    tooltip: { shared: true, intersect: false },
    dataLabels: { enabled: false },
  });
  chart.render();
}

function renderPrescriptions() {
  const container = document.getElementById("pd-prescriptions-list");
  const prescriptions = HMS.getPrescriptions().filter((entry) => entry.patientId === currentPatient.id);

  if (!prescriptions.length) {
    container.innerHTML = `<p class="pd-no-data">No active prescriptions.</p>`;
    return;
  }

  container.innerHTML = prescriptions
    .map((rx) => {
      const medsHtml = rx.medications
        .map((medication) => {
          return `
            <div class="pd-med-row">
              <span class="pd-med-drug">${medication.drug}</span>
              <span class="pd-med-dosage">${medication.unit} x ${medication.dosage}/day</span>
            </div>`;
        })
        .join("");

      const pdfLink = rx.pdfUrl
        ? `<p class="pd-rx-diagnosis"><a href="${rx.pdfUrl}" target="_blank" rel="noopener noreferrer">Open Prescription PDF</a></p>`
        : "";

      return `
        <div class="pd-rx-card">
          <div class="pd-rx-header">
            <strong>${rx.doctorName}</strong>
            <span class="pd-rx-date">${rx.date}</span>
          </div>
          <p class="pd-rx-diagnosis">Diagnosis: ${rx.diagnosis}</p>
          ${medsHtml}
          ${pdfLink}
        </div>
      `;
    })
    .join("");
}

function renderRecentVisits() {
  const container = document.getElementById("pd-recent-visits");
  const appointments = HMS.getAppointments()
    .filter((appointment) => appointment.patientId === currentPatient.id && appointment.date <= HMS.getTodayStr())
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  if (!appointments.length) {
    container.innerHTML = `<p class="pd-no-data">No recent visits.</p>`;
    return;
  }

  container.innerHTML = `
    <table class="pd-visit-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Doctor</th>
          <th>Department</th>
          <th>Reason</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${appointments
          .map((appointment) => `
            <tr>
              <td>${appointment.date}</td>
              <td>${appointment.doctorName}</td>
              <td>${appointment.department}</td>
              <td>${appointment.reason}</td>
              <td><span class="pd-status-badge pd-status-${appointment.status}">${appointment.status}</span></td>
            </tr>`)
          .join("")}
      </tbody>
    </table>
  `;
}

async function initializePatientDashboard() {
  await HMSAuth.requireRole("patient", "../Landing page/index.html");
  HMSAuth.wireLogoutLinks("../Landing page/index.html");
  await HMS.ready();

  const firebaseUser = window.HMSFirebase?.auth?.currentUser;
  if (firebaseUser) {
    const patients = HMS.getPatients();
    const linkedPatient = patients.find((patient) => {
      return (
        (patient.uid && patient.uid === firebaseUser.uid) ||
        (patient.email && firebaseUser.email && patient.email.toLowerCase() === firebaseUser.email.toLowerCase())
      );
    });
    if (linkedPatient) {
      currentPatient = linkedPatient;
      HMS.setCurrentPatientId(linkedPatient.id);
    }
  }

  currentPatient = currentPatient || HMS.getCurrentPatient();
  renderGreeting();
  renderNextAppointment();
  renderVitalsChart();
  renderPrescriptions();
  renderRecentVisits();
}

initializePatientDashboard().catch((error) => {
  console.error("Patient dashboard failed to initialize:", error);
});
