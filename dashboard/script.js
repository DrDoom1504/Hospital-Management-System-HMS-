/* ═══════════════════════════════════════════════
   Staff Dashboard — script.js
   ═══════════════════════════════════════════════ */

/* ── Sidebar toggle ────────────────────────── */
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
  sidebar.style.height = isMenuAction
    ? `${sidebar.scrollHeight}px`
    : collapsedSidebarHeight;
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

/* ── Live date / time ──────────────────────── */
const timeElement = document.querySelector(".time");
const dateElement = document.querySelector(".date");

function formatTimeClock(date) {
  const hours = date.getHours();
  const mins = date.getMinutes();
  return `${hours.toString().padStart(2, "0")}:${mins
    .toString()
    .padStart(2, "0")}`;
}

function formatDateClock(date) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const mon = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec",
  ];
  return `${days[date.getDay()]} ${date.getDate()} ${mon[date.getMonth()]}`;
}

setInterval(() => {
  const now = new Date();
  timeElement.textContent = formatTimeClock(now);
  dateElement.textContent = formatDateClock(now);
}, 200);

/* ══════════════════════════════════════════════
   DYNAMIC DATA — powered by localStorage (HMS)
   ══════════════════════════════════════════════ */

/* ── Stat cards ────────────────────────────── */
function renderStatCards() {
  const stats = HMS.getDashboardStats();
  const todayAppts = HMS.getTodaysAppointments();

  document.getElementById("monthly-patients-count").textContent =
    (stats.monthlyPatients || 0).toLocaleString();
  document.getElementById("daily-appointments-count").textContent =
    todayAppts.length;
}

/* ── Area Chart ────────────────────────────── */
const getCSSVariable = (variable, fallback) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim() || fallback;

const colorPrimary = getCSSVariable("--color-primary", "#3498db");
const colorLabel = getCSSVariable("--color-label", "#7f8c8d");
const fontFamily = getCSSVariable("--font-family", "Arial, sans-serif");

const sharedStyles = { fontFamily, colors: colorLabel };

function renderAreaChart() {
  const stats = HMS.getDashboardStats();
  const chartData = stats.weeklyChartData || [15, 50, 18, 90];
  const chartLabels = stats.weeklyLabels || ["Week 1", "Week 2", "Week 3", "Week 4"];

  const areaChartOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      zoom: { enabled: false },
      width: "100%",
      height: 180,
      offsetY: 18,
    },
    dataLabels: { enabled: false },
    tooltip: {
      enabled: true,
      style: { fontFamily: sharedStyles.fontFamily },
      y: { formatter: (value) => `${value.toLocaleString()}` },
    },
    series: [{ name: "Patients", data: chartData }],
    colors: [colorPrimary],
    fill: {
      type: "gradient",
      gradient: {
        type: "vertical",
        opacityFrom: 1,
        opacityTo: 0,
        stops: [0, 100],
        colorStops: [
          { offset: 0, opacity: 0.2, color: colorPrimary },
          { offset: 100, opacity: 0, color: colorPrimary },
        ],
      },
    },
    stroke: { colors: [colorPrimary], lineCap: "round" },
    grid: {
      borderColor: "rgba(0, 0, 0, 0)",
      padding: { top: -30, right: 0, bottom: -8, left: 20 },
    },
    markers: { strokeColors: colorPrimary },
    yaxis: { show: false },
    xaxis: {
      labels: {
        show: true,
        floating: true,
        style: { colors: sharedStyles.colors, fontFamily: sharedStyles.fontFamily },
      },
      axisBorder: { show: false },
      crosshairs: { show: false },
      categories: chartLabels,
      tickPlacement: "on",
    },
  };

  const el = document.querySelector(".area-chart");
  if (el) {
    const chart = new ApexCharts(el, areaChartOptions);
    chart.render();
  }
}

/* ── Schedule / Appointments (right panel) ── */
const borderColors = ["#74b9ff", "#55efc4", "#fab1a0", "#a29bfe", "#ffeaa7", "#fd79a8"];
const typeClasses = ["meeting", "event", "holiday"];

function renderScheduleAppointments(filterDate) {
  const list = document.getElementById("schedule-appointment-list");
  if (!list) return;

  const dateStr = filterDate
    ? filterDate.toISOString().split("T")[0]
    : HMS.getTodayStr();

  const appointments = HMS.getAppointments().filter((a) => a.date === dateStr);

  if (appointments.length === 0) {
    list.innerHTML = `<p style="color:#999; padding:10px;">No appointments for this day.</p>`;
    return;
  }

  list.innerHTML = appointments
    .map((appt, i) => {
      const cls = typeClasses[i % typeClasses.length];
      return `
      <div class="appointment ${cls}">
        <div class="patient_name">${appt.patientName}</div>
        <div class="time">${appt.time} - ${appt.endTime}</div>
        <div class="details">Appointment with ${appt.doctorName}<br><em>${appt.reason}</em></div>
      </div>`;
    })
    .join("");
}

/* ── Date Picker ───────────────────────────── */
const datePicker = document.querySelector(".date-picker");
let currentDate = new Date();
let selectedDate = null;

function formatDatePicker(date) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${days[date.getDay()]} ${date.getDate()}`;
}

function createDatePicker(centerDate) {
  datePicker.innerHTML = "";

  for (let i = -2; i <= 2; i++) {
    const date = new Date(centerDate);
    date.setDate(centerDate.getDate() + i);

    const dateElement = document.createElement("div");
    dateElement.textContent = formatDatePicker(date);
    dateElement.classList.add("dateNew");

    if (selectedDate === null && i === 0) {
      dateElement.classList.add("current-date");
    } else if (
      selectedDate &&
      date.toDateString() === selectedDate.toDateString()
    ) {
      dateElement.classList.add("current-date");
    }

    dateElement.addEventListener("click", () => {
      document.querySelectorAll(".dateNew").forEach((el) => {
        el.classList.remove("current-date");
      });
      dateElement.classList.add("current-date");
      selectedDate = date;
      renderScheduleAppointments(date);
    });

    datePicker.appendChild(dateElement);
  }
}

function checkForDateChange() {
  setInterval(() => {
    const now = new Date();
    if (
      now.toDateString() !== currentDate.toDateString() &&
      selectedDate === null
    ) {
      currentDate = now;
      createDatePicker(currentDate);
      renderScheduleAppointments();
    }
  }, 1000);
}

async function initializeDashboard() {
  await HMSAuth.requireRole("staff", "../Landing page/index.html");
  HMSAuth.wireLogoutLinks("../Landing page/index.html");
  await HMS.ready();
  renderStatCards();
  renderAreaChart();
  renderScheduleAppointments();
  createDatePicker(currentDate);
  checkForDateChange();
}

initializeDashboard().catch((error) => {
  console.error("Dashboard failed to initialize:", error);
});
