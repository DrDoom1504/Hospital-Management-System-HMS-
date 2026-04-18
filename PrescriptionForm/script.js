/* Prescription Form */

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

function populateDoctors() {
  const select = document.getElementById("doctorName");
  const doctors = HMS.getDoctors();
  select.innerHTML = "";
  doctors.forEach((doctor) => {
    const option = document.createElement("option");
    option.value = doctor.name;
    option.textContent = doctor.name;
    select.appendChild(option);
  });
}

function prefillCurrentPatient() {
  const patient = HMS.getCurrentPatient();
  if (!patient || !patient.name || patient.name === "Patient") {
    return;
  }

  document.getElementById("first_name").value =
    patient.firstName || patient.name.split(" ")[0] || "";
  document.getElementById("last_name").value =
    patient.lastName || patient.name.split(" ").slice(1).join(" ") || "";
  document.getElementById("dob").value = patient.dob || "";
  document.getElementById("age").value = patient.age || "";
  document.getElementById("gender").value = String(patient.gender || "other").toLowerCase();
  document.getElementById("occupation").value = patient.occupation || "";
}

function getMedications() {
  const medRows = document.querySelectorAll(".medication-row");
  const medications = [];

  medRows.forEach((row) => {
    const drug = row.querySelector('[name="drug"]').value.trim();
    const unit = row.querySelector('[name="unit"]').value.trim();
    const dosage = row.querySelector('[name="dosage"]').value.trim();
    if (drug) {
      medications.push({ drug, unit, dosage });
    }
  });

  return medications;
}

function buildPdfDocument(record) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 20;

  doc.setFontSize(20);
  doc.text("Hospital Prescription", 20, y);
  y += 12;

  doc.setFontSize(11);
  doc.text(`Date: ${record.date}`, 20, y);
  doc.text(`Doctor: ${record.doctorName}`, 120, y);
  y += 10;

  const lines = [
    `Patient: ${record.patientName}`,
    `Diagnosis: ${record.diagnosis || "N/A"}`,
    `Blood Pressure: ${record.bloodPressure || "N/A"}`,
    `Pulse Rate: ${record.pulseRate || "N/A"}`,
    `Weight: ${record.weight || "N/A"}`,
    `Diet: ${record.diet || "N/A"}`,
    `History: ${record.history || "N/A"}`,
    "",
    "Medications:",
  ];

  lines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, 170);
    doc.text(wrapped, 20, y);
    y += wrapped.length * 7;
  });

  if (!record.medications.length) {
    doc.text("- No medicines added", 24, y);
    y += 7;
  } else {
    record.medications.forEach((medication, index) => {
      const medLine = `${index + 1}. ${medication.drug} ${medication.unit} - ${medication.dosage}/day`;
      const wrapped = doc.splitTextToSize(medLine, 165);
      doc.text(wrapped, 24, y);
      y += wrapped.length * 7;
    });
  }

  return doc;
}

async function uploadPrescriptionPdf(record, pdfBlob) {
  const firebaseRef = window.HMSFirebase;
  if (!firebaseRef || !firebaseRef.enabled || !firebaseRef.storage) {
    return { pdfUrl: "", pdfPath: "" };
  }

  const fileName = `rx-${record.id}-${record.patientId}.pdf`;
  const storagePath = `prescriptions/patient-${record.patientId}/${fileName}`;
  const storageRef = firebaseRef.storage.ref().child(storagePath);
  await storageRef.put(pdfBlob, { contentType: "application/pdf" });
  const pdfUrl = await storageRef.getDownloadURL();
  return { pdfUrl, pdfPath: storagePath };
}

function showSuccessMessage(message, linkUrl) {
  const successEl = document.getElementById("rx-success");
  successEl.innerHTML = linkUrl
    ? `${message} <a href="${linkUrl}" target="_blank" rel="noopener noreferrer">Open PDF</a>`
    : message;
  successEl.style.display = "block";
  setTimeout(() => {
    successEl.style.display = "none";
  }, 6000);
}

document.getElementById("dob").addEventListener("change", function () {
  const dob = new Date(this.value);
  if (isNaN(dob)) return;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  document.getElementById("age").value = age;
});

document.getElementById("add-medication-btn").addEventListener("click", () => {
  const container = document.getElementById("medication-rows");
  const row = document.createElement("div");
  row.className = "medication-row";
  row.innerHTML = `
    <label>Drug:</label>
    <input type="text" name="drug">
    <label>Unit:</label>
    <input type="text" name="unit">
    <label>Dosage (Per Day):</label>
    <input type="text" name="dosage">
  `;
  container.appendChild(row);
});

document.getElementById("prescriptionForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const doctorName = document.getElementById("doctorName").value;
  const firstName = document.getElementById("first_name").value.trim();
  const lastName = document.getElementById("last_name").value.trim();
  const dob = document.getElementById("dob").value;
  const age = document.getElementById("age").value;
  const gender = document.getElementById("gender").value;
  const occupation = document.getElementById("occupation").value;
  const diagnosis = document.getElementById("diagnosedWith").value;
  const bloodPressure = document.getElementById("bloodPressure").value;
  const pulseRate = document.getElementById("pulseRate").value;
  const weight = document.getElementById("weight").value;
  const diet = document.getElementById("diet").value;
  const history = document.getElementById("history").value;
  const medications = getMedications();

  if (!firstName || !lastName || !doctorName) {
    alert("Please complete all required prescription fields.");
    return;
  }

  try {
    const patients = HMS.getPatients();
    const prescriptions = HMS.getPrescriptions();
    const fullName = `${firstName} ${lastName}`;
    let patient = patients.find((entry) => entry.name.toLowerCase() === fullName.toLowerCase() || (entry.email && entry.email.toLowerCase() === `${firstName.toLowerCase()}@hms.local`));

    let patientId;
    if (patient) {
      patientId = patient.id;
      patient.lastDiagnosis = diagnosis;
      patient.lastVisit = HMS.getTodayStr();
      patient.gender = gender;
      patient.occupation = occupation;
      await HMS.savePatients(patients);
    } else {
      patientId = HMS.getNextId(patients);
      patient = {
        id: patientId,
        name: fullName,
        firstName,
        lastName,
        dob,
        age: parseInt(age, 10) || 0,
        gender,
        photo: gender === "female" ? "photo2.jpg" : "photo1.jpg",
        bloodType: "N/A",
        lastDiagnosis: diagnosis,
        lastVisit: HMS.getTodayStr(),
        contact: "N/A",
        occupation,
        email: "",
        prescriptionPdfs: [],
      };
      patients.push(patient);
      await HMS.savePatients(patients);
    }

    const newRx = {
      id: HMS.getNextId(prescriptions),
      patientId,
      patientName: fullName,
      doctorName,
      date: HMS.getTodayStr(),
      diagnosis,
      medications,
      bloodPressure,
      pulseRate,
      weight,
      diet,
      history,
      pdfUrl: "",
      pdfPath: "",
    };

    const pdfDoc = buildPdfDocument(newRx);
    const pdfBlob = pdfDoc.output("blob");

    let uploaded = { pdfUrl: "", pdfPath: "" };
    try {
      uploaded = await uploadPrescriptionPdf(newRx, pdfBlob);
      newRx.pdfUrl = uploaded.pdfUrl;
      newRx.pdfPath = uploaded.pdfPath;
    } catch (uploadError) {
      console.warn("PDF upload failed:", uploadError);
      newRx.pdfUrl = "";
      newRx.pdfPath = "";
    }

    prescriptions.push(newRx);
    HMS.setCurrentPatientId(patientId);
    await HMS.savePrescriptions(prescriptions);

    if (newRx.pdfUrl) {
      await HMS.updatePatientPrescriptionRefs(patientId, {
        rxId: newRx.id,
        pdfUrl: newRx.pdfUrl,
        date: newRx.date,
        doctorName: newRx.doctorName,
      });
      showSuccessMessage("Prescription saved successfully.", newRx.pdfUrl);
    } else {
      pdfDoc.save(`prescription-${newRx.id}.pdf`);
      showSuccessMessage("Prescription saved successfully. PDF upload failed, downloaded locally.");
    }

    this.reset();
    document.getElementById("medication-rows").innerHTML = `
      <div class="medication-row">
        <label>Drug:</label>
        <input type="text" name="drug">
        <label>Unit:</label>
        <input type="text" name="unit">
        <label>Dosage (Per Day):</label>
        <input type="text" name="dosage">
      </div>
    `;
  } catch (error) {
    alert(error.message || "Prescription could not be saved.");
  }
});

async function initializePrescriptionPage() {
  await HMSAuth.requireRole("staff", "../Landing page/index.html");
  HMSAuth.wireLogoutLinks("../Landing page/index.html");
  await HMS.ready();
  populateDoctors();
  prefillCurrentPatient();
}

initializePrescriptionPage().catch((error) => {
  console.error("Prescription page failed to initialize:", error);
});
