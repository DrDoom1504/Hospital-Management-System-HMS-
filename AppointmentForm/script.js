(function () {
  "use strict";

  const timeButtons = document.querySelectorAll(".time-btn");
  let selectedSlot = null;

  timeButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      timeButtons.forEach(function (entry) {
        entry.classList.remove("selected");
      });
      button.classList.add("selected");
      selectedSlot = {
        label: button.textContent.trim(),
        time: button.dataset.time,
        endTime: button.dataset.endTime,
      };
    });
  });

  const form1 = document.getElementById("form1");
  const form2 = document.getElementById("form2");
  const form3 = document.getElementById("form3");
  const next1 = document.getElementById("next1");
  const next2 = document.getElementById("next2");
  const back1 = document.getElementById("back1");
  const back2 = document.getElementById("back2");
  const progress = document.getElementById("progress");

  next1.onclick = function () {
    form1.style.left = "-500px";
    form2.style.left = "40px";
    progress.style.width = "320px";
  };

  back1.onclick = function () {
    form1.style.left = "40px";
    form2.style.left = "500px";
    progress.style.width = "160px";
  };

  next2.onclick = function () {
    form2.style.left = "-500px";
    form3.style.left = "40px";
    progress.style.width = "500px";
  };

  back2.onclick = function () {
    form2.style.left = "40px";
    form3.style.left = "500px";
    progress.style.width = "300px";
  };

  function calculateAge(dobString) {
    const dob = new Date(dobString);
    if (Number.isNaN(dob.getTime())) {
      return 0;
    }
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDelta = today.getMonth() - dob.getMonth();
    if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
      age -= 1;
    }
    return age;
  }

  function getSelectedGender() {
    const selected = document.querySelector('input[name="gender"]:checked');
    return selected ? selected.value : "";
  }

  function getPatientPhoto(gender) {
    return gender === "Female" ? "photo2.jpg" : "photo1.jpg";
  }

  function normalizeDepartmentLabel(label) {
    const map = {
      Cardiologist: "Cardiology",
      Physician: "Physician",
      Oncology: "Oncology",
      Gynecology: "Gynecology",
      "Health check-up": "General Medicine",
    };
    return map[label] || label;
  }

  function renderDoctorOptions() {
    const doctorSelect = document.getElementById("doctor");
    const selectedDepartment = normalizeDepartmentLabel(
      document.getElementById("department").value
    );
    const doctors = HMS.getDoctors().filter(function (doctor) {
      return (
        doctor.department === selectedDepartment ||
        selectedDepartment === "General Medicine"
      );
    });

    doctorSelect.innerHTML = '<option value="">Select a doctor</option>';

    if (!doctors.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "Doctor To Be Assigned";
      doctorSelect.appendChild(option);
      return;
    }

    doctors.forEach(function (doctor) {
      const option = document.createElement("option");
      option.value = doctor.name;
      option.textContent = doctor.name + " - " + doctor.department;
      doctorSelect.appendChild(option);
    });
  }

  async function populateDoctors() {
    await HMS.ready();
    renderDoctorOptions();
  }

  document.getElementById("department").addEventListener("change", function () {
    renderDoctorOptions();
  });

  form3.addEventListener("submit", async function (event) {
    event.preventDefault();

    const status = document.getElementById("appointment-status");
    status.style.display = "none";
    status.textContent = "";

    try {
      await HMS.ready();

      const firstName = document.getElementById("first_name").value.trim();
      const lastName = document.getElementById("last_name").value.trim();
      const dob = document.getElementById("date_of_birth").value;
      const patientIdInput = document.getElementById("patient_id").value.trim();
      const mobile = document.getElementById("mobile").value.trim();
      const email = document.getElementById("email").value.trim();
      const streetAddress = document.getElementById("street_address").value.trim();
      const city = document.getElementById("city").value.trim();
      const state = document.getElementById("state").value.trim();
      const gender = getSelectedGender();
      const department = document.getElementById("department").value;
      const doctorName = document.getElementById("doctor").value || "Doctor To Be Assigned";
      const appointmentDate = document.getElementById("appointment_date").value;
      const visitReason = document.getElementById("visit_reason").value.trim() || "General consultation";

      if (!firstName || !lastName || !dob || !mobile || !appointmentDate || !gender) {
        throw new Error("Please complete all required fields before submitting.");
      }

      if (!selectedSlot) {
        throw new Error("Please choose a time slot.");
      }

      const patients = HMS.getPatients();
      const appointments = HMS.getAppointments();
      const fullName = firstName + " " + lastName;
      const requestedPatientId = parseInt(patientIdInput, 10);

      let patient = null;
      if (requestedPatientId) {
        patient = patients.find(function (entry) {
          return entry.id === requestedPatientId;
        }) || null;
      }

      if (!patient) {
        patient = patients.find(function (entry) {
          return entry.name.toLowerCase() === fullName.toLowerCase();
        }) || null;
      }

      if (patient) {
        patient.firstName = firstName;
        patient.lastName = lastName;
        patient.name = fullName;
        patient.dob = dob;
        patient.age = calculateAge(dob);
        patient.gender = gender;
        patient.contact = mobile;
        patient.email = email;
        patient.address = [streetAddress, city, state].filter(Boolean).join(", ");
        patient.lastVisit = appointmentDate;
      } else {
        patient = {
          id: HMS.getNextId(patients),
          name: fullName,
          firstName: firstName,
          lastName: lastName,
          dob: dob,
          age: calculateAge(dob),
          gender: gender,
          photo: getPatientPhoto(gender),
          bloodType: "N/A",
          lastDiagnosis: visitReason,
          lastVisit: appointmentDate,
          contact: mobile,
          email: email,
          address: [streetAddress, city, state].filter(Boolean).join(", "),
          occupation: "N/A",
        };
        patients.push(patient);
      }

      patient.lastDiagnosis = visitReason;

      appointments.push({
        id: HMS.getNextId(appointments),
        patientId: patient.id,
        patientName: patient.name,
        doctorName: doctorName,
        date: appointmentDate,
        time: selectedSlot.time,
        endTime: selectedSlot.endTime,
        reason: visitReason,
        status: "scheduled",
        department: department,
      });

      HMS.setCurrentPatientId(patient.id);
      await HMS.savePatients(patients);
      await HMS.saveAppointments(appointments);

      status.style.color = "#188038";
      status.textContent = "Appointment saved successfully.";
      status.style.display = "block";
      form1.reset();
      form2.reset();
      form3.reset();
      selectedSlot = null;
      timeButtons.forEach(function (button) {
        button.classList.remove("selected");
      });
      form1.style.left = "40px";
      form2.style.left = "500px";
      form3.style.left = "500px";
      progress.style.width = "160px";
    } catch (error) {
      status.style.color = "#d93025";
      status.textContent = error.message || "Could not save the appointment.";
      status.style.display = "block";
    }
  });

  populateDoctors().catch(function (error) {
    console.error("Doctor list failed to load:", error);
  });
})();
