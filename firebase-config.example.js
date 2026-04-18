(function () {
  "use strict";

  // TEMPLATE: Copy your actual firebase-config.js values here from your Firebase Console
  // This file is safe to commit to GitHub. Do NOT commit the actual firebase-config.js with real API keys.
  const defaultConfig = {
    apiKey: "YOUR_FIREBASE_API_KEY_HERE",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.REGION.firebasedatabase.app",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID",
    measurementId: "YOUR_MEASUREMENT_ID",
  };

  const providedConfig = window.HMS_FIREBASE_CONFIG || {};
  const config = Object.assign({}, defaultConfig, providedConfig);
  const hasRealConfig =
    typeof config.apiKey === "string" &&
    config.apiKey &&
    config.apiKey.indexOf("YOUR_FIREBASE") === -1 &&
    config.projectId &&
    config.projectId !== "YOUR_PROJECT_ID";

  if (!window.firebase) {
    window.HMSFirebase = {
      enabled: false,
      auth: null,
      db: null,
      reason: "Firebase SDK did not load.",
    };
    return;
  }

  if (!hasRealConfig) {
    window.HMSFirebase = {
      enabled: false,
      auth: null,
      db: null,
      reason: "Firebase config is still using placeholder values. Copy real values from Firebase Console to firebase-config.js",
      config: config,
    };
    return;
  }

  const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);

  window.HMSFirebase = {
    enabled: true,
    app: app,
    auth: firebase.auth(),
    db: firebase.firestore(),
    storage: firebase.storage ? firebase.storage() : null,
    config: config,
  };
})();
