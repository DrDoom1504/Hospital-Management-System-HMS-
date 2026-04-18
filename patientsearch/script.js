function updateDateTime() {
  const now = new Date();
  const date = now.toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase();
  document.getElementById("currentDate").textContent = `${date} ${now.getDate()}`;
  document.getElementById("currentTime").textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

updateDateTime();
setInterval(updateDateTime, 60000);

document.addEventListener("DOMContentLoaded", function () {
  HMSAuth.requireRole("staff", "../Landing page/index.html").catch(function (error) {
    console.error("Auth check failed:", error);
  });
  HMSAuth.wireLogoutLinks("../Landing page/index.html");

  const sidebar = document.querySelector(".sidebar");
  const sidebarToggler = document.querySelector(".sidebar-toggler");
  const menuToggler = document.querySelector(".menu-toggler");
  const content = document.querySelector(".content");

  const collapsedSidebarHeight = "56px";
  const fullSidebarHeight = "calc(100vh - 32px)";

  sidebarToggler.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    content.style.marginLeft = sidebar.classList.contains("collapsed") ? "110px" : "300px";
  });

  const toggleMenu = (isMenuAction) => {
    sidebar.style.height = isMenuAction ? `${sidebar.scrollHeight}px` : collapsedSidebarHeight;
    menuToggler.querySelector("span").innerHTML = isMenuAction ? "close" : "menu";
  };

  menuToggler.addEventListener("click", () => {
    toggleMenu(sidebar.classList.toggle("menu-active"));
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 800) {
      sidebar.style.height = fullSidebarHeight;
      sidebar.classList.remove("menu-active");
      content.style.marginLeft = sidebar.classList.contains("collapsed") ? "110px" : "300px";
    } else {
      sidebar.classList.remove("collapsed");
      content.style.marginLeft = "0";
      toggleMenu(sidebar.classList.contains("menu-active"));
    }
  });

  let patients = [];
  let previousSearches = JSON.parse(localStorage.getItem("hms_previous_searches") || "[]");
  previousSearches = previousSearches.slice(0, 8);
  localStorage.setItem("hms_previous_searches", JSON.stringify(previousSearches));

  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchButton");
  const searchResults = document.getElementById("searchResults");
  const previousSearchResults = document.getElementById("previousSearchResults");

  function savePreviousSearches() {
    localStorage.setItem("hms_previous_searches", JSON.stringify(previousSearches));
  }

  function resolvePatientPhoto(photo) {
    if (!photo) return "../appointment/photo1.jpg";
    if (["Ayush.jpeg", "Nigam.jpeg", "bhoomika.jpg"].includes(photo)) {
      return `./${photo}`;
    }
    return `../appointment/${photo}`;
  }

  function openPatientDashboard(patientId) {
    HMS.setCurrentPatientId(patientId);
    window.location.href = "../patientdashboard/dashboard.html";
  }

  window.performSearch = performSearch;

  function updatePreviousSearches(results) {
    results.forEach((patient) => {
      if (!previousSearches.some((entry) => entry.id === patient.id)) {
        previousSearches.unshift(patient);
      }
    });
    previousSearches = previousSearches.slice(0, 8);
    savePreviousSearches();
    displayPreviousSearches();
  }

  function displayResults(results) {
    if (!results.length) {
      searchResults.innerHTML = "<p>No patients found.</p>";
      return;
    }

    searchResults.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Date of Birth</th>
            <th>Last Visit</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${results
            .map(
              (patient) => `
              <tr>
                <td>${patient.name}</td>
                <td>${patient.dob || "N/A"}</td>
                <td>${patient.lastVisit || "N/A"}</td>
                <td>
                  <button class="view-history-btn" onclick="openPatientDashboard(${patient.id})">Open Dashboard</button>
                </td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  function displayPreviousSearches() {
    previousSearchResults.innerHTML = "";
    if (!previousSearches.length) {
      previousSearchResults.innerHTML = "<p>No previous searches yet.</p>";
      return;
    }

    previousSearches.forEach((patient) => {
      const patientCard = document.createElement("button");
      patientCard.className = "patient-card";
      patientCard.type = "button";
      patientCard.innerHTML = `
        <img src="${resolvePatientPhoto(patient.photo)}" alt="${patient.name}" />
        <h3>${patient.name}</h3>
        <p>Age: ${patient.age || "N/A"}</p>
        <p>Blood Type: ${patient.bloodType || "N/A"}</p>
        <p>Last Diagnosis: ${patient.lastDiagnosis || "N/A"}</p>
      `;
      patientCard.addEventListener("click", () => openPatientDashboard(patient.id));
      previousSearchResults.appendChild(patientCard);
    });
  }

  let searchDebounce;
  function performSearch() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    if (searchTerm.length < 2) {
      searchResults.innerHTML = "<p>Please enter at least 2 characters to search.</p>";
      return;
    }

    const results = patients.filter((patient) => {
      return (
        (patient.name && patient.name.toLowerCase().includes(searchTerm)) ||
        String(patient.id).includes(searchTerm)
      );
    });

    displayResults(results);
    if (results.length) {
      updatePreviousSearches(results);
    }
  }

  searchButton.addEventListener("click", performSearch);
  searchInput.addEventListener("keypress", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      performSearch();
    }
  });
  searchInput.addEventListener("input", function () {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(performSearch, 250);
  });

  HMS.ready()
    .then(function () {
      patients = HMS.getPatients();
      displayPreviousSearches();
    })
    .catch(function (error) {
      console.error("Patient data failed to load:", error);
    });
});

window.openPatientDashboard = function (patientId) {
  HMS.setCurrentPatientId(patientId);
  window.location.href = "../patientdashboard/dashboard.html";
};
