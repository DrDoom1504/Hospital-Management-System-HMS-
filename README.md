# 🏥 Hospital Management System (HMS)

Production-ready web application for hospital staff and patient management with Firebase backend.

**Status**: Phase 7 - Firebase Deployment Ready ✨

---

## 🎯 Features

### 🔐 Authentication & Authorization
- **Role-based access**: Staff vs Patient roles
- **Tabbed login UI**: Separate login, signup, staff, and patient forms
- **Email/Password auth**: Firebase Authentication
- **Session management**: Auto-login, logout, role-based redirects
- **Local fallback**: Works offline with localStorage

### 👥 Patient Management
- **Patient search**: Real-time search with 2-character minimum, debounce optimization
- **New patient registration**: Modal-based with form validation and auto-save drafts
- **Patient dashboard**: View patient records and prescriptions
- **Auto-linking**: New signups auto-create patient records

### 💊 Prescription Management
- **PDF generation**: Dynamic prescription forms with jsPDF
- **Firebase Storage upload**: Prescriptions stored in cloud
- **Patient references**: Link prescriptions to patient records
- **Error handling**: Graceful fallback on upload failure

### 📱 Responsive Design
- **Desktop, tablet, mobile**: Fully responsive CSS
- **Role-based routing**: Different dashboards for staff/patients
- **Page guards**: Redirect unauthorized users
- **Modal UI**: Modern, accessible modal for patient registration

---

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Node.js & npm (optional, for Firebase CLI)
- Firebase project credentials

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd personal-project
   ```

2. **Configure Firebase** (IMPORTANT!)
   ```bash
   # Copy template to real config
   cp firebase-config.example.js firebase-config.js
   
   # Edit firebase-config.js with your Firebase project values
   # Get values from: Firebase Console → Settings → Project Settings
   ```

3. **Start the app**
   ```bash
   # Option 1: Simple HTTP server
   python -m http.server 8000
   
   # Option 2: Node.js server
   npx serve .
   ```

4. **Open in browser**
   ```
   http://localhost:8000
   ```

---

## 📁 Project Structure

```
├── index.html              # Landing page
├── login/                  # Login page (staff/patient/signup)
├── dashboard/              # Staff dashboard
├── patientdashboard/       # Patient dashboard
├── patientsearch/          # Patient search interface
├── PrescriptionForm/       # Prescription creation & PDF
├── AppointmentForm/        # Appointment management (TBD)
├── auth.js                 # Authentication logic
├── shared-data.js          # Firebase data layer
├── newpatient-modal.js     # Patient registration modal
├── firestore.rules         # Firestore security rules
├── storage.rules           # Storage security rules
├── firebase-config.js      # Firebase config (local only, not in repo)
└── test_runner.html        # Phase 6 test suite
```

---

## 🔐 Security

### Firebase Rules (Already Configured)

**Firestore Rules** (`firestore.rules`):
- Users collection: Readable/writable by owner or staff
- HMS Data: Readable/writable by staff only
- Patients: Auto-created on signup, linked to user

**Storage Rules** (`storage.rules`):
- Authenticated users can read prescriptions
- Only staff can write prescriptions
- Test mode for development, production mode for live

### Sensitive Files (Not in Repo)
- `firebase-config.js` - Contains API keys (in .gitignore)
- `.firebaserc` - Firebase project reference (in .gitignore)

See [SECURITY_SETUP.md](SECURITY_SETUP.md) for detailed security instructions.

---

## 🧪 Testing

### Test Suite (Phase 6)
Run automated tests at `http://localhost:8000/test_runner.html`

**Tests Included**:
- ✅ Authentication flow (login, signup, redirects)
- ✅ Patient search (validation, debounce, history)
- ✅ New patient modal (validation, draft auto-save)
- ✅ Prescription form (PDF generation, upload, errors)

### Manual Testing
See [PRODUCTION_READINESS_PLAN.md](PRODUCTION_READINESS_PLAN.md) for comprehensive test scenarios.

---

## 📚 Documentation

- [PRODUCTION_READINESS_PLAN.md](PRODUCTION_READINESS_PLAN.md) - Complete feature checklist
- [PHASE7_DEPLOYMENT_READINESS.md](PHASE7_DEPLOYMENT_READINESS.md) - Firebase deployment guide
- [SECURITY_SETUP.md](SECURITY_SETUP.md) - Security & setup instructions
- [IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md) - Implementation details

---

## 🛠️ Development

### Available Scripts

```bash
# Start test suite (automated Phase 6 tests)
open test_runner.html

# Deploy Firebase rules (requires firebase-tools)
firebase deploy --only firestore:rules,storage:rules

# Check Firebase status
firebase status
```

### Tech Stack
- **Frontend**: HTML, CSS, JavaScript (vanilla)
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Testing**: Custom test harness (test_runner.html)
- **PDF**: jsPDF library

---

## 🔄 Development Workflow

1. **Local Development**: Run app locally with fallback auth
2. **Testing**: Use test_runner.html for automated tests + manual verification
3. **Firebase Deployment**: Deploy rules when features are stable
4. **Production**: Monitor Firebase logs and user feedback

---

## 🚨 Known Issues & Workarounds

| Issue | Status | Workaround |
|-------|--------|-----------|
| Firebase SDK timeout | ✅ Fixed | Fallback auth mode works |
| PDF upload failure | ✅ Fixed | Local download as fallback |
| Modal not opening | ✅ Fixed | Script injection handles delays |
| Prescription not linking | ✅ Fixed | Auto-links on submission |

---

## 📊 Phase Status

| Phase | Name | Status |
|-------|------|--------|
| 1-5 | Core Features | ✅ Complete |
| 6 | Testing & Validation | 🔄 In Progress |
| 7 | Firebase Deployment | 🟡 Ready |
| 8 | AppointmentForm | ⏳ Pending |
| 9 | Production Hardening | ⏳ Pending |
| 10 | Documentation | ⏳ Pending |

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and test locally
3. Run test suite to verify: `test_runner.html`
4. Commit: `git commit -m "feat: description"`
5. Push: `git push origin feature/your-feature`
6. Create Pull Request with test results

**Important**: Never commit `firebase-config.js` with real API keys!

---

## 📞 Support

- Firebase Docs: https://firebase.google.com/docs
- jsPDF: https://github.com/parallax/jsPDF
- Issue Tracker: [Create an issue](../../issues)

---

## 📄 License

This project is proprietary. All rights reserved.

---

**Last Updated**: April 19, 2026  
**Version**: Phase 7 Ready  
**Status**: 🟢 Ready for Production Deployment
