const loginButton = document.getElementById('LOGIN');
const popupOverlay = document.querySelector('.popUp');
const popupContainer = document.querySelector('.overlay');
const authForm = document.getElementById('landing-login-form');
const authStatus = document.getElementById('login-status');
const authTabs = [];
const authNameField = document.querySelector('.auth-name-field');
const authIdentifierLabel = document.getElementById('auth-identifier-label');
const authSubmit = document.getElementById('auth-submit');

function setActiveAuthMode(mode) {
  document.querySelectorAll('.auth-tab').forEach((button) => {
    button.classList.toggle('active', button.dataset.mode === mode);
  });

  if (mode === 'signup') {
    authNameField.style.display = 'block';
    authIdentifierLabel.textContent = 'Email';
    authSubmit.textContent = 'Create Account';
  } else {
    authNameField.style.display = 'none';
    authIdentifierLabel.textContent = 'Username or Email';
    authSubmit.textContent = 'Login';
  }
}

function getActiveAuthMode() {
  const activeTab = document.querySelector('.auth-tab.active');
  return activeTab ? activeTab.dataset.mode : 'staff';
}

function closePopup() {
  popupOverlay.style.display = 'none';
  popupContainer.style.display = 'none';
}

function openPopup() {
  popupOverlay.style.display = 'flex';
  popupContainer.style.display = 'flex';
}

loginButton.addEventListener('click', openPopup);

document.querySelector('.close').addEventListener('click', closePopup);

popupOverlay.addEventListener('click', function () {
  closePopup();
});

HMSAuth.redirectIfAuthenticated('../dashboard/dashboard.html');

authForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  authStatus.style.display = 'none';
  authStatus.textContent = '';

  const mode = getActiveAuthMode();
  const identifier = document.getElementById('auth-identifier').value.trim();
  const password = document.getElementById('auth-password').value;
  const name = document.getElementById('auth-name').value.trim();

  try {
    let authResult;

    if (mode === 'signup') {
      authResult = await HMSAuth.signup(identifier, password, name, 'patient');
    } else {
      authResult = await HMSAuth.login(identifier, password);
    }

    const redirectUrl = authResult.role === 'patient'
      ? '../patientdashboard/dashboard.html'
      : '../dashboard/dashboard.html';

    window.location.href = redirectUrl;
  } catch (error) {
    authStatus.textContent = error.message || 'Login failed. Check your credentials.';
    authStatus.style.display = 'block';
  }
});

document.querySelectorAll('.auth-tab').forEach(function (button) {
  button.addEventListener('click', function () {
    setActiveAuthMode(button.dataset.mode);
  });
});

setActiveAuthMode('staff');
