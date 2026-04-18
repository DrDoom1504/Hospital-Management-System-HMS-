const authForm = document.getElementById("login-form");
const authStatus = document.getElementById("login-status");
const authNameField = document.querySelector(".auth-name-field");
const authIdentifierLabel = document.getElementById("auth-identifier-label");
const authSubmit = document.getElementById("auth-submit");

function setAuthTab(mode) {
  document.querySelectorAll(".auth-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  if (mode === "signup") {
    authNameField.style.display = "block";
    authIdentifierLabel.textContent = "Email";
    authSubmit.textContent = "Create Account";
  } else {
    authNameField.style.display = "none";
    authIdentifierLabel.textContent = "Username or Email";
    authSubmit.textContent = "Login";
  }
}

function getSelectedMode() {
  return document.querySelector(".auth-tab.active")?.dataset.mode || "staff";
}

HMSAuth.redirectIfAuthenticated("../dashboard/dashboard.html");

document.querySelectorAll(".auth-tab").forEach((button) => {
  button.addEventListener("click", () => setAuthTab(button.dataset.mode));
});

authForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  authStatus.style.display = "none";
  authStatus.textContent = "";

  const mode = getSelectedMode();
  const identifier = document.getElementById("auth-identifier").value.trim();
  const password = document.getElementById("auth-password").value;
  const name = document.getElementById("auth-name").value.trim();

  try {
    let result;
    if (mode === "signup") {
      result = await HMSAuth.signup(identifier, password, name, "patient");
    } else {
      result = await HMSAuth.login(identifier, password);
    }

    const redirectUrl = result.role === "patient"
      ? "../patientdashboard/dashboard.html"
      : "../dashboard/dashboard.html";

    window.location.href = redirectUrl;
  } catch (error) {
    authStatus.textContent = error.message || "Login failed.";
    authStatus.style.display = "block";
  }
});

setAuthTab("staff");
