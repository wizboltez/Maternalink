# 🤰 Maternalink — Smart Maternal Belt Monitoring System

> A full-stack IoT-powered maternal health monitoring application that connects a wearable smart belt to a mobile app, providing real-time contraction tracking, AI-powered health guidance, and emergency alerting for expectant mothers.

---

## 📋 Table of Contents

- [Tech Stack Overview](#-tech-stack-overview)
- [Frontend Technologies](#-frontend-technologies)
- [Backend Technologies](#-backend-technologies)
- [External APIs & Services](#-external-apis--services)
- [Development & Tooling](#-development--tooling)
- [Project Directory Structure](#-project-directory-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)

---

## 🏗 Tech Stack Overview

| Layer            | Technology                                      |
| ---------------- | ----------------------------------------------- |
| **Mobile App**   | React Native + Expo (TypeScript)                |
| **Backend API**  | Node.js + Express.js (TypeScript)               |
| **Database**     | MongoDB (Mongoose ODM) / MongoDB Atlas          |
| **Real-time**    | Socket.IO (WebSockets)                          |
| **AI Chatbot**   | Groq API (LLaMA 3.1-8B-Instant)                |
| **Notifications**| Twilio WhatsApp API / Meta WhatsApp Cloud API   |
| **Push Notifs**  | Firebase Cloud Messaging (FCM v1)               |
| **BLE**          | react-native-ble-plx (Bluetooth Low Energy)     |
| **Auth**         | JWT (jsonwebtoken) + bcryptjs                   |
| **Validation**   | Zod                                             |

---

## 📱 Frontend Technologies

### Core Framework
| Package                    | Version    | Purpose                                    |
| -------------------------- | ---------- | ------------------------------------------ |
| **React**                  | `19.1.0`   | UI library                                 |
| **React Native**           | `0.81.5`   | Cross-platform mobile framework            |
| **Expo**                   | `~54.0.0`  | React Native toolchain & build system      |
| **TypeScript**             | `^5.4.5`   | Static type checking                       |

### Navigation
| Package                              | Version    | Purpose                        |
| ------------------------------------ | ---------- | ------------------------------ |
| `@react-navigation/native`          | `^6.1.17`  | Navigation container           |
| `@react-navigation/stack`           | `^6.3.29`  | Stack-based screen navigation  |
| `@react-navigation/bottom-tabs`     | `^6.5.20`  | Bottom tab navigator           |

### State Management & Data Fetching
| Package                     | Version    | Purpose                                 |
| --------------------------- | ---------- | --------------------------------------- |
| `@tanstack/react-query`    | `^5.45.0`  | Server state management & caching       |
| `@react-native-async-storage/async-storage` | `2.2.0` | Persistent local key-value storage |
| `axios`                     | `^1.7.2`   | HTTP client for REST API calls          |

### UI & Rendering
| Package                     | Version     | Purpose                                |
| --------------------------- | ----------- | -------------------------------------- |
| `react-native-paper`       | `^5.12.3`   | Material Design component library      |
| `react-native-svg`         | `15.12.1`   | SVG rendering for charts & icons       |
| `react-native-gesture-handler` | `~2.28.0` | Touch gesture handling               |
| `react-native-safe-area-context` | `~5.6.0` | Safe area insets management          |
| `react-native-screens`     | `~4.16.0`   | Native screen containers              |

### Device & Hardware Integration
| Package                     | Version    | Purpose                                 |
| --------------------------- | ---------- | --------------------------------------- |
| `react-native-ble-plx`    | `^3.2.1`   | Bluetooth Low Energy (BLE) communication with smart belt |
| `react-native-tts`        | `^4.1.1`   | Text-to-Speech for voice-guided alerts  |
| `expo-contacts`            | `~15.0.11` | Access device contacts for emergency contacts |
| `socket.io-client`        | `^4.7.5`   | Real-time WebSocket communication       |

### Export & Sharing
| Package                     | Version    | Purpose                                 |
| --------------------------- | ---------- | --------------------------------------- |
| `expo-print`               | `~15.0.8`  | PDF generation & printing               |
| `expo-sharing`             | `~14.0.8`  | Native file sharing                     |
| `react-native-blob-util`  | `^0.19.11` | File system access & blob handling      |
| `react-native-print`      | `^0.11.0`  | Native print dialog                     |

### Build & Tooling (Dev)
| Package                              | Version    | Purpose                        |
| ------------------------------------ | ---------- | ------------------------------ |
| `@babel/core`                        | `^7.24.5`  | JavaScript compiler            |
| `@react-native/metro-config`        | `^0.74.84` | Metro bundler config           |
| `eslint`                             | `^8.19.0`  | Code linting                   |
| `prettier`                           | `2.8.8`    | Code formatting                |
| `jest`                               | `^29.6.3`  | Unit testing                   |
| `react-test-renderer`               | `18.2.0`   | Component snapshot testing     |

---

## 🖥 Backend Technologies

### Core Framework
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| **Express.js**    | `^4.19.2`  | REST API web framework                      |
| **TypeScript**    | `^5.4.5`   | Static type checking                        |
| **Node.js**       | `>=18`     | JavaScript runtime                          |

### Database
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `mongoose`        | `^8.4.1`   | MongoDB ODM (Object Data Modeling)          |

### Authentication & Security
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `jsonwebtoken`    | `^9.0.2`   | JWT token generation & verification         |
| `bcryptjs`        | `^2.4.3`   | Password hashing                            |
| `cors`            | `^2.8.5`   | Cross-Origin Resource Sharing               |

### Real-time Communication
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `socket.io`       | `^4.7.5`   | WebSocket server for live sensor streaming  |
| `socket.io-client`| `^4.7.5`  | WebSocket client (for testing/simulation)   |

### Notifications
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `twilio`          | `^6.0.2`   | Twilio WhatsApp API for emergency alerts    |

### Data Processing & Export
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `pdfkit`          | `^0.15.0`  | PDF report generation (contraction logs)    |
| `csv-writer`      | `^1.6.0`   | CSV export of session data                  |

### Validation & Logging
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `zod`             | `^3.23.8`  | Runtime schema validation (env, requests)   |
| `winston`         | `^3.13.0`  | Structured logging                          |
| `dotenv`          | `^16.4.5`  | Environment variable management             |

### Dev Tooling
| Package           | Version    | Purpose                                     |
| ----------------- | ---------- | ------------------------------------------- |
| `ts-node-dev`     | `^2.0.0`   | TypeScript dev server with hot reload       |
| `jest`            | `^29.7.0`  | Unit testing framework                      |
| `ts-jest`         | `^29.1.4`  | TypeScript Jest transformer                 |
| `nodemon`         | `^3.0.1`   | File watcher for auto-restart (root)        |

---

## 🌐 External APIs & Services

### 1. Groq AI API (LLaMA 3.1)
- **Endpoint:** `https://api.groq.com/openai/v1/chat/completions`
- **Model:** `llama-3.1-8b-instant`
- **Purpose:** AI-powered maternal health chatbot that interprets real-time sensor data (heart rate, SpO2, contractions, stress levels, etc.) and provides contextual health guidance.
- **Auth:** Bearer token (`GROQ_API_KEY`)

### 2. Meta WhatsApp Cloud API
- **Endpoint:** `https://graph.facebook.com/v17.0/{phoneNumberId}/messages`
- **Purpose:** Sends emergency WhatsApp alerts to registered emergency contacts when critical thresholds are breached.
- **Auth:** Bearer token (`WHATSAPP_CLOUD_API_TOKEN`)

### 3. Twilio WhatsApp API
- **Endpoint:** `https://api.twilio.com/2010-04-01/Accounts/{SID}/Messages.json`
- **Purpose:** Alternative WhatsApp notification provider for emergency alerts.
- **Auth:** Basic Auth (`TWILIO_SID` + `TWILIO_AUTH_TOKEN`)

### 4. Firebase Cloud Messaging (FCM v1)
- **Endpoint:** `https://fcm.googleapis.com/v1/projects/{projectId}/messages:send`
- **Purpose:** Push notifications to mobile devices for real-time emergency alerts.
- **Auth:** Firebase service account credentials (`FIREBASE_KEYS`)

### 5. MongoDB Atlas
- **Purpose:** Cloud-hosted MongoDB database for storing user profiles, contraction sessions, health data, emergency contacts, and pregnancy guidance content.
- **Connection:** `MONGODB_URI` connection string

### 6. Expo Application Services (EAS)
- **Purpose:** Cloud build and OTA update service for React Native app distribution.
- **Project ID:** `2adea2b3-87d4-48ff-8877-0c769cf938d8`

---

## 📁 Project Directory Structure

```
Maternalink/
├── .env.example                    # Root environment template (Groq key, port)
├── .gitignore                      # Git ignore rules
├── app.js                          # Root entry point (launches backend server)
├── app.json                        # Expo / EAS project configuration
├── eas.json                        # EAS Build profiles (dev, preview, production)
├── package.json                    # Root monorepo dependencies & scripts
│
├── backend/                        # ────── BACKEND (Node.js + Express + TypeScript) ──────
│   ├── .env                        # Backend environment variables (local)
│   ├── .env.example                # Backend env template
│   ├── jest.config.js              # Jest test configuration
│   ├── package.json                # Backend dependencies
│   ├── tsconfig.json               # TypeScript compiler options
│   │
│   └── src/
│       ├── index.ts                        # Server entry: Express + MongoDB + Socket.IO init
│       ├── checkDb.ts                      # Database connectivity check utility
│       ├── seedGuidance.ts                 # Seeds pregnancy guidance data into MongoDB
│       ├── simulator.ts                    # Sensor data simulator for testing
│       ├── simulateEmergency.ts            # Emergency scenario simulator
│       ├── triggerTestAlert.ts             # Test alert trigger script
│       │
│       ├── config/
│       │   ├── env.ts                      # Zod-validated environment config loader
│       │   └── emergencyThresholds.ts      # Configurable emergency threshold values
│       │
│       ├── application/
│       │   └── services/
│       │       ├── AlertEngine.ts              # Core alert detection & escalation engine
│       │       ├── AmbulanceService.ts         # Ambulance dispatch coordination
│       │       ├── CalibrationService.ts       # Belt sensor calibration logic
│       │       ├── EmergencyCallService.ts     # Emergency call initiation service
│       │       ├── EmergencyService.ts         # Emergency workflow orchestration
│       │       ├── ExportService.ts            # PDF & CSV data export service
│       │       ├── SignalProcessorService.ts   # Raw sensor signal processing & filtering
│       │       └── SignalProcessorService.test.ts # Unit tests for signal processing
│       │
│       ├── infrastructure/
│       │   ├── data/
│       │   │   └── exercises.ts                # Pregnancy exercise reference data
│       │   │
│       │   ├── database/
│       │   │   └── models.ts                   # Mongoose schemas & models (User, Session, etc.)
│       │   │
│       │   ├── notification/
│       │   │   ├── emergencyMessageGenerator.ts # Emergency message template generator
│       │   │   ├── fcm.ts                      # Firebase Cloud Messaging push service
│       │   │   └── whatsapp.ts                 # WhatsApp providers (Meta API + Twilio)
│       │   │
│       │   ├── socket/
│       │   │   └── socketServer.ts             # Socket.IO server (live sensor streaming)
│       │   │
│       │   └── web/
│       │       └── middlewares.ts              # Express middlewares (auth, error handler)
│       │
│       └── presentation/
│           ├── controllers/
│           │   ├── AuthController.ts               # Login / Register / JWT auth
│           │   ├── CalibrationController.ts        # Belt calibration endpoints
│           │   ├── ChatbotController.ts            # AI chatbot (Groq LLaMA) controller
│           │   ├── DeviceController.ts             # BLE device management endpoints
│           │   ├── EmergencyController.ts          # Emergency alert CRUD & triggers
│           │   ├── ExerciseController.ts           # Pregnancy exercise endpoints
│           │   ├── GuidanceController.ts           # Trimester guidance content
│           │   ├── GuidanceController.test.ts      # Guidance controller unit tests
│           │   ├── HealthSyncController.ts         # Health data sync endpoints
│           │   ├── MonitoringController.ts         # Contraction monitoring endpoints
│           │   └── PregnancyProfileController.ts   # Pregnancy profile CRUD
│           │
│           └── routes/
│               ├── index.ts                    # Main route aggregator (/api/*)
│               ├── chatbotRoutes.ts            # /api/chatbot routes
│               ├── emergencyRoutes.ts          # /api/emergency routes
│               ├── exerciseRoutes.ts           # /api/exercises routes
│               └── schemas.ts                  # Zod request validation schemas
│
├── frontend/                       # ────── FRONTEND (React Native + Expo + TypeScript) ──────
│   ├── App.tsx                     # Root component (providers, navigation container)
│   ├── index.js                    # App registry entry point
│   ├── app.json                    # Expo app config
│   ├── eas.json                    # EAS build profiles
│   ├── Gemfile                     # Ruby dependencies (iOS CocoaPods)
│   ├── babel.config.js             # Babel transpiler config
│   ├── metro.config.js             # Metro bundler config
│   ├── jest.config.js              # Jest test config
│   ├── tsconfig.json               # TypeScript config
│   ├── .eslintrc.js                # ESLint rules
│   ├── .prettierrc.js              # Prettier formatting rules
│   ├── package.json                # Frontend dependencies
│   │
│   ├── android/                    # Native Android project (Gradle)
│   ├── ios/                        # Native iOS project (Xcode / CocoaPods)
│   │
│   └── src/
│       ├── core/                               # ── Shared / Cross-cutting ──
│       │   ├── api/
│       │   │   └── sosApi.ts                   # SOS emergency API client
│       │   │
│       │   ├── components/
│       │   │   ├── Button.tsx                  # Reusable button component
│       │   │   ├── Card.tsx                    # Reusable card component
│       │   │   ├── CustomLineChart.tsx         # SVG-based line chart component
│       │   │   ├── Modal.tsx                   # Reusable modal component
│       │   │   ├── SosButton.tsx               # Floating SOS emergency button
│       │   │   └── Typography.tsx              # Text/heading typography system
│       │   │
│       │   ├── config/
│       │   │   └── api.ts                      # Axios instance & base URL config
│       │   │
│       │   ├── context/
│       │   │   └── AuthContext.tsx              # Authentication context provider
│       │   │
│       │   ├── navigation/
│       │   │   ├── AppNavigator.tsx             # Root navigator (auth vs main)
│       │   │   ├── MainTabNavigator.tsx         # Bottom tab navigator
│       │   │   ├── ContractionMonitoringNavigator.tsx  # Contraction stack navigator
│       │   │   ├── GuidanceNavigator.tsx        # Guidance stack navigator
│       │   │   └── MaternalHealthNavigator.tsx  # Maternal health stack navigator
│       │   │
│       │   ├── services/
│       │   │   ├── bluetoothService.ts          # BLE communication with smart belt
│       │   │   ├── beltHistoryService.ts        # Belt session history storage
│       │   │   ├── deviceContactsService.ts     # Device contacts access (Expo)
│       │   │   ├── locationService.ts           # GPS location for emergency alerts
│       │   │   └── pdfExportService.ts          # PDF report generation & sharing
│       │   │
│       │   ├── theme/
│       │   │   └── theme.ts                    # Global color palette & design tokens
│       │   │
│       │   └── utils/
│       │       └── timeFormat.ts               # Time/date formatting utilities
│       │
│       └── features/                           # ── Feature Modules ──
│           │
│           ├── auth/
│           │   └── screens/
│           │       ├── LoginScreen.tsx          # User login screen
│           │       ├── RegisterScreen.tsx       # User registration screen
│           │       └── SplashScreen.tsx         # App splash/loading screen
│           │
│           ├── dashboard/
│           │   └── screens/
│           │       └── MainHomeScreen.tsx       # Main home dashboard
│           │
│           ├── contraction-monitoring/
│           │   ├── api/
│           │   │   └── contractionApi.ts        # Contraction session API client
│           │   ├── hooks/
│           │   │   └── useContractionMonitoring.ts  # Contraction monitoring hook
│           │   ├── screens/
│           │   │   ├── HomeDashboardScreen.tsx      # Contraction home dashboard
│           │   │   ├── LiveMonitoringScreen.tsx     # Real-time contraction monitor
│           │   │   ├── ManualRecordingScreen.tsx    # Manual contraction logging
│           │   │   ├── DeviceConnectionScreen.tsx   # BLE device pairing screen
│           │   │   ├── CalibrationWizardScreen.tsx  # Belt calibration wizard
│           │   │   ├── AnalyticsScreen.tsx          # Contraction analytics & trends
│           │   │   ├── SessionHistoryScreen.tsx     # Past session history
│           │   │   ├── SessionSummaryScreen.tsx     # Session summary report
│           │   │   └── SettingsScreen.tsx           # Monitoring settings
│           │   └── services/
│           │       └── voiceSpeechEngine.ts     # TTS voice guidance engine
│           │
│           ├── emergency/
│           │   ├── screens/
│           │   │   ├── ActiveEmergencyScreen.tsx       # Active emergency state UI
│           │   │   ├── EmergencyAlertHistoryScreen.tsx # Past emergency alert log
│           │   │   ├── EmergencyContactsScreen.tsx    # Emergency contacts manager
│           │   │   └── EmergencySettingsScreen.tsx    # Emergency config settings
│           │   └── services/
│           │       ├── emergencyCallService.ts    # Phone call initiation service
│           │       └── emergencyService.ts        # Emergency workflow orchestration
│           │
│           ├── guidance/
│           │   ├── api/
│           │   │   └── guidanceApi.ts           # Guidance content API client
│           │   └── screens/
│           │       ├── GuidanceScreen.tsx        # Trimester-based guidance
│           │       ├── ExerciseListScreen.tsx    # Pregnancy exercises list
│           │       └── ChatbotScreen.tsx         # AI chatbot interface
│           │
│           ├── health/
│           │   └── screens/
│           │       └── HealthScreen.tsx          # General health overview
│           │
│           ├── maternal-health/
│           │   ├── api/
│           │   │   └── healthSyncApi.ts          # Health data sync API client
│           │   ├── hooks/
│           │   │   └── useMaternalHealth.ts      # Maternal health data hook
│           │   ├── screens/
│           │   │   ├── HealthDashboardScreen.tsx     # Health metrics dashboard
│           │   │   ├── HeartRateDetailScreen.tsx     # Heart rate detail view
│           │   │   ├── SpO2DetailScreen.tsx          # Blood oxygen detail view
│           │   │   ├── TemperatureDetailScreen.tsx   # Temperature detail view
│           │   │   ├── StressDetailScreen.tsx        # Stress level detail view
│           │   │   ├── ActivityDetailScreen.tsx      # Activity tracking detail
│           │   │   ├── ContractionDetailScreen.tsx   # Contraction detail view
│           │   │   └── SyncStatusScreen.tsx          # Cloud sync status screen
│           │   └── services/
│           │       ├── alertEngine.ts            # Client-side alert evaluation
│           │       ├── cloudSyncService.ts       # Cloud data synchronization
│           │       ├── healthLocalStore.ts       # Local health data persistence
│           │       ├── processingEngine.ts       # Sensor data processing pipeline
│           │       ├── sensorProcessors.ts       # Individual sensor processors
│           │       └── syncQueueManager.ts       # Offline sync queue manager
│           │
│           └── profile/
│               └── screens/
│                   ├── ProfileScreen.tsx         # User profile screen
│                   └── PregnancyProfileScreen.tsx # Pregnancy profile setup
│
└── docs/                           # ────── DOCUMENTATION ──────
    ├── SYSTEM_OVERVIEW.md                  # Full system overview
    ├── PREGNANCY_GUIDANCE_SYSTEM_OVERVIEW.md # Guidance module docs
    ├── MONGODB_ATLAS_SETUP.md              # MongoDB Atlas setup guide
    ├── ANDROID_SETUP_GUIDE.md              # Android build & setup guide
    ├── backend_architecture.md             # Backend architecture deep-dive
    ├── Vishwakarma.pdf                     # Project presentation/reference
    └── architecture/
        └── system-architecture-v1.png      # System architecture diagram
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **npm** or **yarn**
- **MongoDB** (local) or **MongoDB Atlas** (cloud)
- **Expo CLI** (`npm install -g expo-cli`)
- **Android Studio** / **Xcode** (for native builds)

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/your-username/Maternalink.git
cd Maternalink

# 2. Install root dependencies
npm install

# 3. Install backend dependencies
cd backend && npm install && cd ..

# 4. Install frontend dependencies
cd frontend && npm install && cd ..

# 5. Set up environment variables (see below)
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials
```

### Running the App

```bash
# Start the backend API server (with hot reload)
npm run backend

# Start the frontend Expo dev server (in a separate terminal)
npm run frontend

# Or start the standalone chatbot server
npm run chatbot:dev
```

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable                    | Required | Description                                  |
| --------------------------- | -------- | -------------------------------------------- |
| `PORT`                      | Yes      | Backend server port (default: `5000`)        |
| `MONGODB_URI`               | Yes      | MongoDB connection string                    |
| `JWT_SECRET`                | Yes      | JWT signing secret (min 10 chars)            |
| `NODE_ENV`                  | No       | `development` / `production` / `test`        |
| `GROQ_API_KEY`              | No       | Groq API key for AI chatbot                  |
| `WHATSAPP_PROVIDER`         | No       | `meta` or `twilio` (default: `meta`)         |
| `WHATSAPP_CLOUD_API_TOKEN`  | No       | Meta WhatsApp Cloud API token                |
| `WHATSAPP_PHONE_NUMBER_ID`  | No       | Meta WhatsApp phone number ID                |
| `TWILIO_SID`                | No       | Twilio Account SID                           |
| `TWILIO_AUTH_TOKEN`          | No       | Twilio Auth Token                            |
| `TWILIO_WHATSAPP_NUMBER`    | No       | Twilio WhatsApp sender number                |
| `FIREBASE_KEYS`             | No       | Firebase service account JSON (stringified)  |

### Root (`.env`) — Standalone Chatbot

| Variable       | Required | Description                    |
| -------------- | -------- | ------------------------------ |
| `PORT`         | No       | Chatbot server port (default: `3000`) |
| `GROQ_API_KEY` | Yes      | Groq API key                   |

---

## 📄 License

This project is private and proprietary.
