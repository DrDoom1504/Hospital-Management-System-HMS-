(function () {
  "use strict";

  const STORAGE_KEYS = {
    patients: "hms_patients",
    doctors: "hms_doctors",
    appointments: "hms_appointments",
    prescriptions: "hms_prescriptions",
    dashboardStats: "hms_dashboard_stats",
    patientVitals: "hms_patient_vitals",
  };

  const FIRESTORE_DOCS = {
    patients: "patients",
    doctors: "doctors",
    appointments: "appointments",
    prescriptions: "prescriptions",
    dashboardStats: "dashboard_stats",
    patientVitals: "patient_vitals",
  };

  const defaultPatients = [
    { id: 1, name: "Ayush Srivastava", firstName: "Ayush", lastName: "Srivastava", dob: "2004-06-15", age: 19, gender: "Male", photo: "Ayush.jpeg", bloodType: "B+", lastDiagnosis: "Testicular Cancer", lastVisit: "2026-04-10", contact: "+91 98765 43210", occupation: "Student" },
    { id: 2, name: "Bhavya Nigam", firstName: "Bhavya", lastName: "Nigam", dob: "2004-03-22", age: 22, gender: "Male", photo: "Nigam.jpeg", bloodType: "AB-", lastDiagnosis: "Allergies", lastVisit: "2026-04-08", contact: "+91 98765 43211", occupation: "Student" },
    { id: 3, name: "Michel Vagens", firstName: "Michel", lastName: "Vagens", dob: "1994-01-10", age: 32, gender: "Male", photo: "photo1.jpg", bloodType: "A+", lastDiagnosis: "Hypertension", lastVisit: "2026-04-05", contact: "+1 234 567 890", occupation: "Engineer" },
    { id: 4, name: "Angelica Roger", firstName: "Angelica", lastName: "Roger", dob: "2010-07-19", age: 16, gender: "Female", photo: "photo2.jpg", bloodType: "O+", lastDiagnosis: "Common Cold", lastVisit: "2026-04-02", contact: "+1 234 567 891", occupation: "Student" },
    { id: 5, name: "Lisa Dekins", firstName: "Lisa", lastName: "Dekins", dob: "1993-11-03", age: 33, gender: "Female", photo: "photo3.jpg", bloodType: "B-", lastDiagnosis: "Migraine", lastVisit: "2026-03-28", contact: "+1 987 654 321", occupation: "Teacher" },
    { id: 6, name: "Tiana Kurusava", firstName: "Tiana", lastName: "Kurusava", dob: "2007-09-25", age: 19, gender: "Female", photo: "photo4.jpg", bloodType: "O-", lastDiagnosis: "Sprained Ankle", lastVisit: "2026-03-20", contact: "+1 987 654 322", occupation: "Student" },
    { id: 7, name: "Bhoomika Seth", firstName: "Bhoomika", lastName: "Seth", dob: "2004-12-01", age: 19, gender: "Female", photo: "bhoomika.jpg", bloodType: "AB-", lastDiagnosis: "Dementia", lastVisit: "2026-04-12", contact: "+91 91234 56789", occupation: "Student" },
  ];

  const defaultDoctors = [
    { id: 1, name: "Dr. Siddhartha Mukherjee", department: "Oncology", specialization: "Medical Oncology" },
    { id: 2, name: "Dr. Naresh Trehan", department: "Cardiology", specialization: "Cardiovascular Surgery" },
    { id: 3, name: "Dr. Sudhansu Bhattacharyya", department: "Neurology", specialization: "Neurosurgery" },
    { id: 4, name: "Dr. Surbhi Anand", department: "Pediatrics", specialization: "General Pediatrics" },
    { id: 5, name: "Dr. Smith", department: "Orthopedics", specialization: "Joint Replacement" },
    { id: 6, name: "Dr. Adams", department: "Physician", specialization: "General Medicine" },
  ];

  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const defaultAppointments = [
    { id: 1, patientId: 1, patientName: "Ayush Srivastava", doctorName: "Dr. Smith", date: todayStr, time: "9:00 AM", endTime: "9:45 AM", reason: "Routine Check-up", status: "scheduled", department: "Orthopedics" },
    { id: 2, patientId: 2, patientName: "Bhavya Nigam", doctorName: "Dr. Adams", date: todayStr, time: "10:30 AM", endTime: "11:15 AM", reason: "Follow-up", status: "scheduled", department: "Physician" },
    { id: 3, patientId: 3, patientName: "Michel Vagens", doctorName: "Dr. Adams", date: todayStr, time: "11:30 AM", endTime: "12:15 PM", reason: "Follow-up", status: "scheduled", department: "Physician" },
    { id: 4, patientId: 4, patientName: "Angelica Roger", doctorName: "Dr. Surbhi Anand", date: todayStr, time: "2:00 PM", endTime: "2:45 PM", reason: "Vaccination", status: "scheduled", department: "Pediatrics" },
    { id: 5, patientId: 5, patientName: "Lisa Dekins", doctorName: "Dr. Sudhansu Bhattacharyya", date: todayStr, time: "3:00 PM", endTime: "3:45 PM", reason: "Migraine Consultation", status: "scheduled", department: "Neurology" },
    { id: 6, patientId: 6, patientName: "Tiana Kurusava", doctorName: "Dr. Smith", date: todayStr, time: "4:00 PM", endTime: "4:30 PM", reason: "Physiotherapy Follow-up", status: "scheduled", department: "Orthopedics" },
    { id: 7, patientId: 7, patientName: "Bhoomika Seth", doctorName: "Dr. Naresh Trehan", date: tomorrowStr, time: "10:00 AM", endTime: "10:45 AM", reason: "Cardiac Screening", status: "scheduled", department: "Cardiology" },
  ];

  const defaultPrescriptions = [
    { id: 1, patientId: 1, patientName: "Ayush Srivastava", doctorName: "Dr. Smith", date: "2026-04-10", diagnosis: "Routine Check-up", medications: [{ drug: "Paracetamol", unit: "500mg", dosage: "2" }, { drug: "Vitamin D3", unit: "1000IU", dosage: "1" }], bloodPressure: "120/80", pulseRate: "72 bpm", weight: "68 kg", diet: "Balanced diet with high protein", history: "No significant medical history" },
    { id: 2, patientId: 2, patientName: "Bhavya Nigam", doctorName: "Dr. Adams", date: "2026-04-08", diagnosis: "Seasonal Allergies", medications: [{ drug: "Cetirizine", unit: "10mg", dosage: "1" }, { drug: "Montelukast", unit: "10mg", dosage: "1" }], bloodPressure: "118/76", pulseRate: "78 bpm", weight: "72 kg", diet: "Avoid dairy products temporarily", history: "Recurring seasonal allergies since childhood" },
  ];

  const defaultDashboardStats = {
    monthlyPatients: 1503,
    dailyAppointments: defaultAppointments.filter(function (appointment) { return appointment.date === todayStr; }).length,
    weeklyChartData: [320, 480, 390, 620],
    weeklyLabels: ["Week 1", "Week 2", "Week 3", "Week 4"],
  };

  const defaultPatientVitals = {
    patientId: 1,
    dates: ["Mar 1", "Mar 15", "Apr 1", "Apr 10"],
    bloodPressureSystolic: [125, 122, 120, 118],
    bloodPressureDiastolic: [82, 80, 78, 76],
    heartRate: [78, 75, 72, 74],
    weight: [70, 69.5, 68.8, 68],
  };

  const defaults = {
    patients: defaultPatients,
    doctors: defaultDoctors,
    appointments: defaultAppointments,
    prescriptions: defaultPrescriptions,
    dashboardStats: defaultDashboardStats,
    patientVitals: defaultPatientVitals,
  };

  const state = {};
  let initPromise;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function getStorageValue(storageKey, fallbackValue) {
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      localStorage.setItem(storageKey, JSON.stringify(fallbackValue));
      return clone(fallbackValue);
    }
    try {
      return JSON.parse(raw);
    } catch (error) {
      localStorage.setItem(storageKey, JSON.stringify(fallbackValue));
      return clone(fallbackValue);
    }
  }

  function writeStorageValue(storageKey, value) {
    localStorage.setItem(storageKey, JSON.stringify(value));
  }

  function hydrateFromLocalStorage() {
    Object.keys(STORAGE_KEYS).forEach(function (key) {
      state[key] = getStorageValue(STORAGE_KEYS[key], defaults[key]);
    });
  }

  function persistAllToLocalStorage() {
    Object.keys(STORAGE_KEYS).forEach(function (key) {
      writeStorageValue(STORAGE_KEYS[key], state[key]);
    });
  }

  function getWeekOfMonth(dateString) {
    const date = new Date(dateString + "T00:00:00");
    return Math.min(4, Math.ceil(date.getDate() / 7)) - 1;
  }

  function rebuildDerivedStats() {
    const patients = state.patients || [];
    const appointments = state.appointments || [];
    const now = new Date();
    const todayKey = now.toISOString().split("T")[0];
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const weeklyChartData = [0, 0, 0, 0];

    appointments.forEach(function (appointment) {
      const appointmentDate = new Date(appointment.date + "T00:00:00");
      if (
        appointmentDate.getMonth() === currentMonth &&
        appointmentDate.getFullYear() === currentYear
      ) {
        weeklyChartData[getWeekOfMonth(appointment.date)] += 1;
      }
    });

    state.dashboardStats = {
      monthlyPatients: patients.filter(function (patient) {
        if (!patient.lastVisit) return false;
        const visitDate = new Date(patient.lastVisit + "T00:00:00");
        return (
          visitDate.getMonth() === currentMonth &&
          visitDate.getFullYear() === currentYear
        );
      }).length,
      dailyAppointments: appointments.filter(function (appointment) {
        return appointment.date === todayKey && appointment.status === "scheduled";
      }).length,
      weeklyChartData: weeklyChartData,
      weeklyLabels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    };
  }

  async function syncCollectionFromFirestore(datasetKey) {
    const firebaseRef = window.HMSFirebase;
    if (!firebaseRef || !firebaseRef.enabled || !firebaseRef.db) {
      return;
    }
    const ref = firebaseRef.db.collection("hms_data").doc(FIRESTORE_DOCS[datasetKey]);
    const snapshot = await ref.get();
    if (snapshot.exists) {
      const payload = snapshot.data();
      if (payload && payload.value !== undefined) {
        state[datasetKey] = payload.value;
      }
      return;
    }
    await ref.set({
      value: clone(state[datasetKey]),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
  }

  async function pushCollectionToFirestore(datasetKey) {
    const firebaseRef = window.HMSFirebase;
    if (!firebaseRef || !firebaseRef.enabled || !firebaseRef.db) {
      return;
    }
    await firebaseRef.db.collection("hms_data").doc(FIRESTORE_DOCS[datasetKey]).set({
      value: clone(state[datasetKey]),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
  }

  async function ready() {
    if (!initPromise) {
      initPromise = (async function () {
        hydrateFromLocalStorage();
        const datasetKeys = Object.keys(STORAGE_KEYS);
        for (const datasetKey of datasetKeys) {
          await syncCollectionFromFirestore(datasetKey);
        }
        rebuildDerivedStats();
        persistAllToLocalStorage();
        window.dispatchEvent(new CustomEvent("hms:ready"));
      })();
    }
    return initPromise;
  }

  async function saveDataset(datasetKey, value) {
    await ready();
    state[datasetKey] = clone(value);
    if (datasetKey === "patients" || datasetKey === "appointments") {
      rebuildDerivedStats();
      writeStorageValue(STORAGE_KEYS.dashboardStats, state.dashboardStats);
      await pushCollectionToFirestore("dashboardStats");
    }
    writeStorageValue(STORAGE_KEYS[datasetKey], state[datasetKey]);
    await pushCollectionToFirestore(datasetKey);
    window.dispatchEvent(new CustomEvent("hms:data-changed", { detail: { dataset: datasetKey } }));
  }

  function getCurrentPatientFromCache() {
    const savedId = parseInt(localStorage.getItem("hms_current_patient_id") || "", 10);
    const patients = state.patients || [];
    if (savedId) {
      const selectedPatient = patients.find(function (patient) {
        return patient.id === savedId;
      });
      if (selectedPatient) {
        return clone(selectedPatient);
      }
    }
    return clone(patients[0] || { id: 1, name: "Patient" });
  }

  ready().catch(function (error) {
    console.error("HMS data bootstrap failed:", error);
  });

  window.HMS = {
    ready: ready,
    isCloudEnabled: function () {
      return Boolean(window.HMSFirebase && window.HMSFirebase.enabled);
    },
    getPatients: function () { return clone(state.patients || []); },
    getDoctors: function () { return clone(state.doctors || []); },
    getAppointments: function () { return clone(state.appointments || []); },
    getPrescriptions: function () { return clone(state.prescriptions || []); },
    getDashboardStats: function () { return clone(state.dashboardStats || {}); },
    getPatientVitals: function () { return clone(state.patientVitals || {}); },
    getCurrentPatient: function () { return getCurrentPatientFromCache(); },
    setCurrentPatientId: function (patientId) { localStorage.setItem("hms_current_patient_id", String(patientId)); },
    saveAppointments: function (data) { return saveDataset("appointments", data); },
    savePrescriptions: function (data) { return saveDataset("prescriptions", data); },
    savePatients: function (data) { return saveDataset("patients", data); },
    saveDashboardStats: function (data) { return saveDataset("dashboardStats", data); },
    getTodayStr: function () { return new Date().toISOString().split("T")[0]; },
    getTodaysAppointments: function () {
      const currentDay = this.getTodayStr();
      return this.getAppointments().filter(function (appointment) {
        return appointment.date === currentDay;
      });
    },
    getNextId: function (items) {
      return items.length ? Math.max.apply(null, items.map(function (item) {
        return Number(item.id) || 0;
      })) + 1 : 1;
    },
    getUserByUid: async function (uid) {
      const firebaseRef = window.HMSFirebase;
      if (!firebaseRef || !firebaseRef.enabled || !firebaseRef.db || !uid) {
        return null;
      }
      const snapshot = await firebaseRef.db.collection("users").doc(uid).get();
      return snapshot.exists ? clone(snapshot.data()) : null;
    },
    saveUser: async function (uid, userData) {
      const firebaseRef = window.HMSFirebase;
      if (!firebaseRef || !firebaseRef.enabled || !firebaseRef.db || !uid) {
        return null;
      }
      const payload = clone(userData);
      await firebaseRef.db.collection("users").doc(uid).set(payload, { merge: true });
      return payload;
    },
    getPatientByEmail: function (email) {
      if (!email) {
        return null;
      }
      return clone((state.patients || []).find(function (patient) {
        return patient.email && patient.email.toLowerCase() === String(email).toLowerCase();
      }) || null);
    },
    findPatientForUser: function (user) {
      if (!user) {
        return null;
      }
      return clone((state.patients || []).find(function (patient) {
        return (
          (patient.uid && user.uid && patient.uid === user.uid) ||
          (patient.email && user.email && patient.email.toLowerCase() === user.email.toLowerCase())
        );
      }) || null);
    },
    updatePatientPrescriptionRefs: async function (patientId, pdfReference) {
      const patients = state.patients || [];
      const patient = patients.find(function (entry) {
        return entry.id === patientId;
      });
      if (!patient) {
        return;
      }
      patient.prescriptionPdfs = patient.prescriptionPdfs || [];
      patient.prescriptionPdfs.unshift(pdfReference);
      await saveDataset("patients", patients);
    },
  };
})();
