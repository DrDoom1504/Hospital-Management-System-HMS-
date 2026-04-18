(function () {
  "use strict";

  const DRAFT_KEY = "hms_new_patient_draft";
  let modalElement = null;
  let overlayElement = null;

  function createModalHTML() {
    const html = `
      <div class="modal-overlay" id="newPatientModal">
        <div class="modal-card">
          <div class="modal-header">
            <h2>Register New Patient</h2>
            <button class="modal-close" id="modalCloseBtn">&times;</button>
          </div>
          <form id="newPatientForm" class="modal-body">
            <!-- Personal Information Section -->
            <div class="form-section">
              <div class="form-section-title">Personal Information</div>
              <div class="form-grid">
                <div class="form-group">
                  <label for="npFirstName">First Name <span class="required">*</span></label>
                  <input type="text" id="npFirstName" name="firstName" placeholder="John" required />
                  <div class="form-error">First name is required</div>
                </div>
                <div class="form-group">
                  <label for="npLastName">Last Name <span class="required">*</span></label>
                  <input type="text" id="npLastName" name="lastName" placeholder="Doe" required />
                  <div class="form-error">Last name is required</div>
                </div>
                <div class="form-group">
                  <label for="npDOB">Date of Birth <span class="required">*</span></label>
                  <input type="date" id="npDOB" name="dob" required />
                  <div class="age-display" id="ageDisplay"></div>
                  <div class="form-error">Invalid date of birth</div>
                </div>
                <div class="form-group">
                  <label>Gender</label>
                  <div class="radio-group">
                    <div class="radio-option">
                      <input type="radio" id="npGenderMale" name="gender" value="Male" />
                      <label for="npGenderMale">Male</label>
                    </div>
                    <div class="radio-option">
                      <input type="radio" id="npGenderFemale" name="gender" value="Female" />
                      <label for="npGenderFemale">Female</label>
                    </div>
                    <div class="radio-option">
                      <input type="radio" id="npGenderOther" name="gender" value="Other" />
                      <label for="npGenderOther">Other</label>
                    </div>
                  </div>
                </div>
                <div class="form-group">
                  <label for="npBloodType">Blood Type</label>
                  <select id="npBloodType" name="bloodType">
                    <option value="">Select blood type</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>
            </div>

            <!-- Contact Information Section -->
            <div class="form-section">
              <div class="form-section-title">Contact Information</div>
              <div class="form-grid">
                <div class="form-group">
                  <label for="npPhone">Phone Number</label>
                  <input type="tel" id="npPhone" name="phone" placeholder="+1 (555) 123-4567" />
                  <div class="form-error">Invalid phone number format</div>
                </div>
                <div class="form-group">
                  <label for="npEmail">Email Address</label>
                  <input type="email" id="npEmail" name="email" placeholder="john.doe@example.com" />
                  <div class="form-error">Invalid email address</div>
                </div>
                <div class="form-group full">
                  <label for="npStreetAddress">Street Address</label>
                  <input type="text" id="npStreetAddress" name="streetAddress" placeholder="123 Main Street" />
                </div>
                <div class="form-group">
                  <label for="npCity">City</label>
                  <input type="text" id="npCity" name="city" placeholder="New York" />
                </div>
                <div class="form-group">
                  <label for="npState">State / Province</label>
                  <input type="text" id="npState" name="state" placeholder="NY" />
                </div>
              </div>
            </div>

            <!-- Medical Information Section -->
            <div class="form-section">
              <div class="form-section-title">Medical Information</div>
              <div class="form-grid">
                <div class="form-group">
                  <label for="npOccupation">Occupation</label>
                  <input type="text" id="npOccupation" name="occupation" placeholder="Software Engineer" />
                </div>
                <div class="form-group">
                  <label for="npAllergies">Known Allergies</label>
                  <input type="text" id="npAllergies" name="allergies" placeholder="Penicillin, Peanuts" />
                </div>
                <div class="form-group full">
                  <label for="npEmergencyContact">Emergency Contact Name</label>
                  <input type="text" id="npEmergencyContact" name="emergencyContact" placeholder="Jane Doe" />
                </div>
                <div class="form-group">
                  <label for="npEmergencyPhone">Emergency Contact Phone</label>
                  <input type="tel" id="npEmergencyPhone" name="emergencyPhone" placeholder="+1 (555) 987-6543" />
                </div>
              </div>
            </div>
          </form>

          <div class="modal-footer">
            <button type="button" class="btn-secondary" id="modalCancelBtn">Cancel</button>
            <button type="submit" form="newPatientForm" class="btn-primary" id="modalSubmitBtn">Register Patient</button>
          </div>
        </div>
      </div>
    `;
    return html;
  }

  function injectModal() {
    if (document.getElementById("newPatientModal")) {
      return;
    }
    const body = document.body;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = createModalHTML();
    body.appendChild(tempDiv.firstElementChild);
    
    overlayElement = document.getElementById("newPatientModal");
    const form = document.getElementById("newPatientForm");
    const closeBtn = document.getElementById("modalCloseBtn");
    const cancelBtn = document.getElementById("modalCancelBtn");
    const submitBtn = document.getElementById("modalSubmitBtn");
    const dobInput = document.getElementById("npDOB");

    closeBtn.addEventListener("click", closeNewPatientModal);
    cancelBtn.addEventListener("click", closeNewPatientModal);
    overlayElement.addEventListener("click", function (e) {
      if (e.target === overlayElement) {
        closeNewPatientModal();
      }
    });

    dobInput.addEventListener("change", function () {
      updateAgeDisplay();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      submitNewPatientForm();
    });

    restoreDraft();
    hookFormAutoSave();
  }

  function updateAgeDisplay() {
    const dobInput = document.getElementById("npDOB");
    const ageDisplay = document.getElementById("ageDisplay");
    const dob = new Date(dobInput.value);
    
    if (isNaN(dob.getTime())) {
      ageDisplay.textContent = "Invalid date";
      return;
    }

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 0) {
      ageDisplay.textContent = "Date must be in the past";
    } else {
      ageDisplay.textContent = `Age: ${age} years`;
    }
  }

  function hookFormAutoSave() {
    const form = document.getElementById("newPatientForm");
    const inputs = form.querySelectorAll("input, select, textarea");
    
    inputs.forEach(function (input) {
      input.addEventListener("change", saveDraft);
      input.addEventListener("input", saveDraft);
    });
  }

  function saveDraft() {
    const form = document.getElementById("newPatientForm");
    const formData = {};
    const inputs = form.querySelectorAll("input, select, textarea");
    
    inputs.forEach(function (input) {
      if (input.type === "radio") {
        if (input.checked) {
          formData[input.name] = input.value;
        }
      } else {
        formData[input.name] = input.value;
      }
    });

    localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
  }

  function restoreDraft() {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (!saved) {
      return;
    }

    try {
      const data = JSON.parse(saved);
      const form = document.getElementById("newPatientForm");
      const inputs = form.querySelectorAll("input, select, textarea");
      
      inputs.forEach(function (input) {
        if (input.type === "radio") {
          input.checked = data[input.name] === input.value;
        } else {
          input.value = data[input.name] || "";
        }
      });

      updateAgeDisplay();
    } catch (error) {
      console.warn("Could not restore draft:", error);
    }
  }

  function clearDraft() {
    localStorage.removeItem(DRAFT_KEY);
  }

  function validateForm() {
    const form = document.getElementById("newPatientForm");
    const inputs = form.querySelectorAll("[required]");
    let isValid = true;

    inputs.forEach(function (input) {
      const value = input.value.trim();
      const isInputValid = value.length > 0;

      if (!isInputValid) {
        input.classList.add("error");
        isValid = false;
      } else {
        input.classList.remove("error");
      }
    });

    const emailInput = document.getElementById("npEmail");
    if (emailInput.value && !isValidEmail(emailInput.value)) {
      emailInput.classList.add("error");
      isValid = false;
    }

    const phoneInput = document.getElementById("npPhone");
    if (phoneInput.value && !isValidPhone(phoneInput.value)) {
      phoneInput.classList.add("error");
      isValid = false;
    }

    const dobInput = document.getElementById("npDOB");
    if (dobInput.value) {
      const dob = new Date(dobInput.value);
      if (isNaN(dob.getTime()) || dob > new Date()) {
        dobInput.classList.add("error");
        isValid = false;
      }
    }

    return isValid;
  }

  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phoneRegex.replace(/\D/g, "").length >= 10;
  }

  function calculateAge(dob) {
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return Math.max(0, age);
  }

  async function submitNewPatientForm() {
    if (!validateForm()) {
      return;
    }

    const form = document.getElementById("newPatientForm");
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
      await HMS.ready();
      const patients = HMS.getPatients();
      const fullName = `${data.firstName} ${data.lastName}`;

      const existingPatient = patients.find(function (p) {
        return p.name.toLowerCase() === fullName.toLowerCase();
      });

      if (existingPatient) {
        alert("A patient with this name already exists.");
        return;
      }

      const newPatient = {
        id: HMS.getNextId(patients),
        name: fullName,
        firstName: data.firstName,
        lastName: data.lastName,
        dob: data.dob,
        age: calculateAge(new Date(data.dob)),
        gender: data.gender || "Not specified",
        bloodType: data.bloodType || "N/A",
        photo: data.gender === "Female" ? "photo2.jpg" : "photo1.jpg",
        contact: data.phone || "N/A",
        email: data.email || "",
        address: [data.streetAddress, data.city, data.state].filter(Boolean).join(", "),
        occupation: data.occupation || "N/A",
        allergies: data.allergies || "",
        emergencyContact: data.emergencyContact || "",
        emergencyPhone: data.emergencyPhone || "",
        lastVisit: HMS.getTodayStr(),
        lastDiagnosis: "",
        prescriptionPdfs: [],
      };

      patients.push(newPatient);
      await HMS.savePatients(patients);

      showSuccessToast(`Patient ${fullName} registered successfully.`);
      clearDraft();
      closeNewPatientModal();
      form.reset();
    } catch (error) {
      console.error("Failed to register patient:", error);
      alert("Failed to register patient. Please try again.");
    }
  }

  function showSuccessToast(message) {
    const toast = document.createElement("div");
    toast.className = "modal-success-toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(function () {
      toast.classList.add("hide");
      setTimeout(function () {
        toast.remove();
      }, 300);
    }, 3000);
  }

  function openNewPatientModal() {
    injectModal();
    if (overlayElement) {
      overlayElement.classList.add("active");
    }
  }

  function closeNewPatientModal() {
    if (overlayElement) {
      overlayElement.classList.remove("active");
    }
  }

  window.openNewPatientModal = openNewPatientModal;
  window.closeNewPatientModal = closeNewPatientModal;
  window.validateForm = validateForm;
  window.saveDraft = saveDraft;
  window.restoreDraft = restoreDraft;
  window.showSuccessToast = showSuccessToast;

  window.newPatientModal = {
    open: openNewPatientModal,
    close: closeNewPatientModal,
    validateForm: validateForm,
    saveDraft: saveDraft,
    restoreDraft: restoreDraft,
    showSuccessToast: showSuccessToast,
  };
})();
