(function () {
  "use strict";

  const SESSION_STORAGE_KEY = "hms_auth_session";

  function normalizeIdentifier(identifier) {
    const value = String(identifier || "").trim();
    if (!value) {
      return "";
    }
    const lower = value.toLowerCase();
    return lower.includes("@") ? lower : lower + "@hms.local";
  }

  function saveLocalSession(session) {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  function getLocalSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "null");
    } catch (error) {
      return null;
    }
  }

  function clearLocalSession() {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  function getFirebaseRefs() {
    const firebaseRef = window.HMSFirebase;
    if (!firebaseRef || !firebaseRef.enabled || !firebaseRef.auth || !firebaseRef.db) {
      return null;
    }
    return firebaseRef;
  }

  async function getUserDoc(uid) {
    const firebaseRef = getFirebaseRefs();
    if (!firebaseRef || !uid) {
      return null;
    }
    const snapshot = await firebaseRef.db.collection("users").doc(uid).get();
    return snapshot.exists ? snapshot.data() : null;
  }

  async function saveUserDoc(uid, userData) {
    const firebaseRef = getFirebaseRefs();
    if (!firebaseRef || !uid) {
      return null;
    }
    const payload = Object.assign({}, userData);
    await firebaseRef.db.collection("users").doc(uid).set(payload, { merge: true });
    return payload;
  }

  async function getUserRole(uid) {
    const userDoc = await getUserDoc(uid);
    if (userDoc && typeof userDoc.role === "string") {
      return userDoc.role;
    }
    return "staff";
  }

  async function attachPatientProfile(user, displayName, email) {
    if (!window.HMS || !window.HMS.ready || !window.HMS.getPatients || !window.HMS.savePatients) {
      return;
    }

    try {
      await window.HMS.ready();
      const patients = window.HMS.getPatients();
      const normalizedEmail = String(email || "").trim().toLowerCase();
      let patient = patients.find(function (entry) {
        return (
          (entry.uid && entry.uid === user.uid) ||
          (entry.email && entry.email.toLowerCase() === normalizedEmail)
        );
      });

      if (patient) {
        patient.email = email;
        patient.uid = user.uid;
        await window.HMS.savePatients(patients);
        return;
      }

      const name = String(displayName || email || "Patient").trim();
      const nameParts = name.split(" ");
      const newPatient = {
        id: window.HMS.getNextId(patients),
        name: name,
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(" ") || "",
        email: email,
        uid: user.uid,
        dob: "",
        age: 0,
        gender: "",
        photo: "photo1.jpg",
        bloodType: "N/A",
        lastDiagnosis: "",
        lastVisit: window.HMS.getTodayStr(),
        contact: "",
        occupation: "",
        prescriptionPdfs: [],
      };

      patients.push(newPatient);
      await window.HMS.savePatients(patients);
    } catch (error) {
      console.warn("Could not attach patient profile:", error);
    }
  }

  async function login(identifier, password) {
    const email = normalizeIdentifier(identifier);
    if (!email || !password) {
      throw new Error("Please enter both username/email and password.");
    }

    const firebaseRef = getFirebaseRefs();
    if (firebaseRef) {
      const credential = await firebaseRef.auth.signInWithEmailAndPassword(email, password);
      const user = credential.user;
      const role = await getUserRole(user.uid);
      const session = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || identifier,
        role: role,
        provider: "firebase",
      };
      saveLocalSession(session);
      return { user: user, role: role };
    }

    const localSession = {
      email: email,
      displayName: String(identifier || "").trim(),
      provider: "local-fallback",
      role: "staff",
    };
    saveLocalSession(localSession);
    return { user: localSession, role: localSession.role };
  }

  async function signup(email, password, displayName, role) {
    const normalizedEmail = normalizeIdentifier(email);
    if (!normalizedEmail || !password || !displayName) {
      throw new Error("Name, email, and password are required.");
    }

    const normalizedRole = String(role || "patient").toLowerCase() === "patient" ? "patient" : "staff";
    const firebaseRef = getFirebaseRefs();

    if (firebaseRef) {
      const credential = await firebaseRef.auth.createUserWithEmailAndPassword(normalizedEmail, password);
      const user = credential.user;
      await user.updateProfile({ displayName: displayName });
      await saveUserDoc(user.uid, {
        email: normalizedEmail,
        displayName: displayName,
        role: normalizedRole,
      });
      await attachPatientProfile(user, displayName, normalizedEmail);
      const session = {
        uid: user.uid,
        email: normalizedEmail,
        displayName: displayName,
        role: normalizedRole,
        provider: "firebase",
      };
      saveLocalSession(session);
      return { user: user, role: normalizedRole };
    }

    const localSession = {
      email: normalizedEmail,
      displayName: displayName,
      provider: "local-fallback",
      role: normalizedRole,
    };
    saveLocalSession(localSession);
    return { user: localSession, role: localSession.role };
  }

  async function logout(options) {
    const settings = options || {};
    const firebaseRef = getFirebaseRefs();

    if (firebaseRef) {
      await firebaseRef.auth.signOut();
    }

    clearLocalSession();

    if (settings.redirectTo) {
      window.location.href = settings.redirectTo;
    }
  }

  async function requireAuth(redirectTo) {
    const firebaseRef = getFirebaseRefs();

    if (firebaseRef) {
      await new Promise(function (resolve) {
        const unsubscribe = firebaseRef.auth.onAuthStateChanged(function (user) {
          unsubscribe();
          if (user) {
            resolve(user);
            return;
          }
          if (redirectTo) {
            window.location.href = redirectTo;
          }
          resolve(null);
        });
      });
      return;
    }

    if (!getLocalSession() && redirectTo) {
      window.location.href = redirectTo;
    }
  }

  async function requireRole(expectedRole, redirectTo) {
    expectedRole = String(expectedRole || "staff").toLowerCase();
    const firebaseRef = getFirebaseRefs();

    if (firebaseRef) {
      await new Promise(function (resolve) {
        const unsubscribe = firebaseRef.auth.onAuthStateChanged(async function (user) {
          unsubscribe();
          if (!user) {
            if (redirectTo) {
              window.location.href = redirectTo;
            }
            resolve(null);
            return;
          }

          const role = await getUserRole(user.uid);
          if (role !== expectedRole) {
            if (role === "patient") {
              window.location.href = "../patientdashboard/dashboard.html";
            } else if (redirectTo) {
              window.location.href = redirectTo;
            }
            resolve(null);
            return;
          }
          resolve(user);
        });
      });
      return;
    }

    const session = getLocalSession();
    if (!session || session.role !== expectedRole) {
      if (redirectTo) {
        window.location.href = redirectTo;
      }
    }
  }

  async function redirectIfAuthenticated(defaultRedirect) {
    const firebaseRef = getFirebaseRefs();

    if (firebaseRef) {
      await new Promise(function (resolve) {
        const unsubscribe = firebaseRef.auth.onAuthStateChanged(async function (user) {
          unsubscribe();
          if (user) {
            const role = await getUserRole(user.uid);
            if (role === "patient") {
              window.location.href = "../patientdashboard/dashboard.html";
              return;
            }
            if (defaultRedirect) {
              window.location.href = defaultRedirect;
              return;
            }
          }
          resolve();
        });
      });
      return;
    }

    const session = getLocalSession();
    if (session && defaultRedirect) {
      if (session.role === "patient") {
        window.location.href = "../patientdashboard/dashboard.html";
      } else {
        window.location.href = defaultRedirect;
      }
    }
  }

  function wireLogoutLinks(defaultRedirectTo) {
    document.querySelectorAll("[data-logout-link]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        logout({ redirectTo: defaultRedirectTo }).catch(function (error) {
          console.error("Logout failed:", error);
          alert(error.message || "Unable to logout right now.");
        });
      });
    });
  }

  window.HMSAuth = {
    login: login,
    logout: logout,
    signup: signup,
    requireAuth: requireAuth,
    requireRole: requireRole,
    redirectIfAuthenticated: redirectIfAuthenticated,
    wireLogoutLinks: wireLogoutLinks,
    getLocalSession: getLocalSession,
    getUserDoc: getUserDoc,
    getUserRole: getUserRole,
  };
})();
