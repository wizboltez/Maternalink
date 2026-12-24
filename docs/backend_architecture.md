# Maternalink Backend — Architecture Deep Dive

## Overall Architecture

The backend follows a **layered / Clean Architecture** pattern with 4 top-level layers inside `backend/src/`:

```mermaid
graph TD
    A["presentation/"] --> B["application/"]
    B --> C["infrastructure/"]
    A --> D["config/"]
    B --> D
    C --> D

    style A fill:#4A90D9,color:#fff
    style B fill:#7B61FF,color:#fff
    style C fill:#D85A30,color:#fff
    style D fill:#1D9E75,color:#fff
```

---

## Full Directory Tree

```
backend/
├── .env / .env.example          # Environment variables
├── package.json                 # Dependencies & scripts
├── tsconfig.json                # TypeScript configuration
├── jest.config.js               # Test runner config
└── src/
    ├── index.ts                 # 🚀 Entry point — Express app bootstrap
    ├── checkDb.ts               # Utility: verify MongoDB connectivity
    ├── seedGuidance.ts          # Utility: seed pregnancy guidance rules
    ├── simulateEmergency.ts     # Utility: simulate emergency scenarios
    ├── simulator.ts             # Utility: simulate hardware telemetry
    ├── triggerTestAlert.ts      # Utility: trigger a test alert
    │
    ├── config/                  # ⚙️ Configuration Layer
    │   ├── env.ts               # Zod-validated environment variables
    │   └── emergencyThresholds.ts  # Clinical threshold constants
    │
    ├── application/             # 💼 Business Logic Layer
    │   └── services/
    │       ├── AlertEngine.ts
    │       ├── AmbulanceService.ts
    │       ├── CalibrationService.ts
    │       ├── EmergencyCallService.ts
    │       ├── EmergencyService.ts
    │       ├── ExportService.ts
    │       ├── SignalProcessorService.ts
    │       └── SignalProcessorService.test.ts
    │
    ├── infrastructure/          # 🔌 External Integrations Layer
    │   ├── data/
    │   │   └── exercises.ts           # Static exercise video catalogue
    │   ├── database/
    │   │   └── models.ts              # All Mongoose schemas & models
    │   ├── notification/
    │   │   ├── fcm.ts                 # Firebase Cloud Messaging push
    │   │   ├── whatsapp.ts            # WhatsApp alerts (Meta + Twilio)
    │   │   └── emergencyMessageGenerator.ts  # Message templates
    │   ├── socket/
    │   │   └── socketServer.ts        # Socket.IO real-time server
    │   └── web/
    │       └── middlewares.ts         # Auth, validation & error middlewares
    │
    └── presentation/            # 🌐 API Surface Layer
        ├── controllers/
        │   ├── AuthController.ts
        │   ├── CalibrationController.ts
        │   ├── ChatbotController.ts
        │   ├── DeviceController.ts
        │   ├── EmergencyController.ts
        │   ├── ExerciseController.ts
        │   ├── GuidanceController.ts
        │   ├── HealthSyncController.ts
        │   ├── MonitoringController.ts
        │   └── PregnancyProfileController.ts
        └── routes/
            ├── index.ts              # Central route registry
            ├── emergencyRoutes.ts    # Emergency sub-router
            ├── exerciseRoutes.ts     # Exercise sub-router
            ├── chatbotRoutes.ts      # AI chatbot sub-router
            └── schemas.ts           # Zod validation schemas
```

---

## 1. Entry Point — [`index.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/index.ts)

The bootstrap sequence:

| Step | What it does |
|------|-------------|
| 1 | Applies **CORS** and **JSON body parser** middlewares |
| 2 | Adds a **request logger** (method + URL for every incoming request) |
| 3 | Mounts all REST routes under `/api` |
| 4 | Exposes a `/health` endpoint for uptime checks |
| 5 | Registers the **global error handler** |
| 6 | Connects to **MongoDB** via Mongoose |
| 7 | Initializes the **Socket.IO** server for real-time telemetry |
| 8 | Starts listening on `0.0.0.0:PORT` |

---

## 2. Config Layer — `config/`

### [`env.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/config/env.ts)
- Loads `.env` from multiple candidate paths (robust for different run contexts)
- Uses **Zod** to validate and type-safe every env variable at startup
- Key variables: `PORT`, `MONGODB_URI`, `JWT_SECRET`, `FIREBASE_KEYS`, `WHATSAPP_PROVIDER` (meta/twilio), `GROQ_API_KEY`
- **Fails fast** with `process.exit(1)` if validation fails

### [`emergencyThresholds.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/config/emergencyThresholds.ts)
Centralized clinical thresholds for the alert engine:

| Metric | Warning (Yellow) | High (Orange) | Critical (Red) |
|--------|-----------------|---------------|-----------------|
| Heart Rate | < 50 or > 100 BPM | > 120 BPM | > 140 BPM |
| SpO2 | < 95% | — | < 90% |
| Temperature | > 37.8°C | — | > 39.0°C |
| Stress Score | ≥ 70 | ≥ 80 | ≥ 90 |
| Contraction Intensity | ≥ 70% | ≥ 85% | — |
| Contraction Frequency | — | ≥ 8/hr | ≥ 12/hr |

Also configures fall-detection inactivity (15s), cooldown deduplication (30s), and the default emergency number (`108`).

---

## 3. Application Layer — `application/services/`

This is the **business logic** layer, decoupled from HTTP concerns.

| Service | Purpose |
|---------|---------|
| [**AlertEngine**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/AlertEngine.ts) | Evaluates sensor data against thresholds, determines risk levels (YELLOW/ORANGE/RED), and decides which alerts to fire |
| [**EmergencyService**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/EmergencyService.ts) | Full emergency lifecycle — SOS handling, auto-alert processing, contact management, settings, alert history |
| [**AmbulanceService**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/AmbulanceService.ts) | Ambulance dispatch coordination (find nearby, request dispatch) |
| [**EmergencyCallService**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/EmergencyCallService.ts) | Initiates emergency phone calls to configured numbers |
| [**CalibrationService**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/CalibrationService.ts) | Processes relaxation baseline readings, calculates sensor noise floor, and produces calibration profiles |
| [**SignalProcessorService**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/SignalProcessorService.ts) | Converts raw hardware sensor data (ADC, flex, EMG) into normalized contraction readings with phase detection |
| [**ExportService**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/ExportService.ts) | Generates PDF reports for individual sessions and all-session summaries |

---

## 4. Infrastructure Layer — `infrastructure/`

Handles all **external system integrations**.

### 4a. Database — [`models.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/database/models.ts)

All Mongoose schemas and models in a single file. **12 models** total:

| Model | Collection | Purpose |
|-------|-----------|---------|
| `User` | users | Auth, roles (mother/doctor/admin) |
| `PregnancyProfile` | pregnancyprofiles | Week, trimester, EDD, blood group |
| `GuidanceRule` | guidancerules | Week-range-based tips (nutrition, exercise, precautions) |
| `Device` | devices | Wearable belt registration, capabilities, battery |
| `CalibrationSession` | calibrationsessions | Sensor baseline/noise calibration records |
| `MonitoringSession` | monitoringsessions | Active/completed monitoring sessions |
| `ContractionReading` | contractionreadings | Time-series contraction data (intensity, phase, frequency) |
| `EmergencyContacts` | emergencyContacts | Per-user emergency contact list |
| `EmergencyAlert` | emergencyAlerts | Alert records with severity & notification status |
| `EmergencySettings` | emergencySettings | Per-user alert preferences (WhatsApp, push, auto, SOS) |
| `EmergencyEvent` | emergency_events | Full audit trail with location, vitals, dispatch status |
| `HealthSyncBatch` | healthsyncbatches | Batched health readings with alerts & summary |

Key design decisions:
- Compound indexes on `(monitoringSessionId, timestamp)` for fast time-series queries
- Compound indexes on `(userId, status)` for active emergency lookups
- Sub-document schemas for `HealthSyncReading`, `HealthAlert`, `HealthSummary` (embedded, no `_id`)

### 4b. Notifications — `notification/`

| File | What it does |
|------|-------------|
| [`fcm.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/notification/fcm.ts) | Firebase Cloud Messaging push notifications. Falls back to **mock mode** if `FIREBASE_KEYS` not set. Supports single-device and broadcast. |
| [`whatsapp.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/notification/whatsapp.ts) | **Strategy pattern** with two providers: `MetaWhatsAppProvider` (Cloud API) and `TwilioWhatsAppProvider`. A `WhatsAppService` factory picks the right one based on `WHATSAPP_PROVIDER` env. Sends alerts to all contacts in parallel. |
| [`emergencyMessageGenerator.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/notification/emergencyMessageGenerator.ts) | Template engine that builds rich emergency messages with vitals, Google Maps links, and risk-level headers (🚨/⚠️/ℹ️). |

### 4c. Socket Server — [`socketServer.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/socket/socketServer.ts)

Real-time WebSocket layer using **Socket.IO**:

| Event | Direction | Purpose |
|-------|-----------|---------|
| `join_session` | Client → Server | Join a monitoring session room |
| `leave_session` | Client → Server | Leave a session room |
| `hardware_reading` | Client → Server | Ingest raw sensor telemetry |
| `reading_received` | Server → Room | Broadcast processed reading |
| `alert_triggered` | Server → Room | Push high-intensity or frequent-contraction alerts |
| `battery_status` | Server → Room | Battery level sync |

Processing flow: `hardware_reading` → fetch session & calibration → `SignalProcessorService.processIncomingReading()` → save `ContractionReading` → broadcast to room → trigger alerts if thresholds crossed.

### 4d. Web Middlewares — [`middlewares.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/web/middlewares.ts)

Three middlewares:

| Middleware | Purpose |
|-----------|---------|
| `authMiddleware` | Extracts and verifies JWT from `Authorization: Bearer <token>`. Attaches `{ userId, role }` to `req.user`. Returns 401 on failure. |
| `validate(schema)` | Generic **Zod schema validator** — validates `req.body`, `req.query`, and `req.params` together. Returns 400 with structured error details. |
| `errorHandler` | Global catch-all. Logs errors, returns status + message. Includes stack trace only in `development` mode. |

### 4e. Static Data — [`exercises.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/infrastructure/data/exercises.ts)

Curated catalogue of **7 exercise categories** (stress relief, light activity, posture correction, stretching, mobility, pelvic floor, recovery) each with YouTube video links, durations, and trigger conditions.

---

## 5. Presentation Layer — `presentation/`

### 5a. Controllers

Each controller is a static class with Express request handlers. They parse the request, call the appropriate service, and return JSON responses.

| Controller | Key Endpoints |
|-----------|---------------|
| [**AuthController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/AuthController.ts) | Register, login (JWT), get profile |
| [**PregnancyProfileController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/PregnancyProfileController.ts) | Create & update pregnancy profiles |
| [**GuidanceController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/GuidanceController.ts) | Fetch week-appropriate guidance tips |
| [**DeviceController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/DeviceController.ts) | Register/sync wearable, list devices, update status |
| [**CalibrationController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/CalibrationController.ts) | Process relaxation baseline, save calibration, get latest |
| [**MonitoringController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/MonitoringController.ts) | Start/stop sessions, post readings, get sessions, export PDFs |
| [**EmergencyController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/EmergencyController.ts) | SOS trigger, auto-alerts, contact CRUD, settings, alert history |
| [**ExerciseController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/ExerciseController.ts) | List exercise categories, get recommendations |
| [**ChatbotController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/ChatbotController.ts) | AI pregnancy chatbot (Groq LLM integration) |
| [**HealthSyncController**](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/HealthSyncController.ts) | Batch sync health data, get history/latest/batch details |

### 5b. Routes — [`routes/index.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/routes/index.ts)

All routes are prefixed with `/api`. Here's the complete API surface:

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register a new user |
| POST | `/api/auth/login` | ❌ | Login, get JWT token |
| GET | `/api/auth/profile` | ✅ | Get current user profile |
| POST | `/api/profile` | ✅ | Create pregnancy profile |
| PUT | `/api/profile/:id` | ✅ | Update pregnancy profile |
| GET | `/api/guidance/:userId` | ✅ | Get pregnancy guidance |
| POST | `/api/device/sync` | ❌ | Register/sync a wearable |
| GET | `/api/device/list` | ✅ | List user's devices |
| PUT | `/api/device/:id/status` | ✅ | Update device status |
| POST | `/api/calibration/relaxation` | ✅ | Process baseline readings |
| POST | `/api/calibration/save` | ✅ | Save calibration profile |
| GET | `/api/calibration/latest/:deviceId` | ✅ | Get latest calibration |
| POST | `/api/monitoring/start` | ✅ | Start monitoring session |
| POST | `/api/monitoring/stop/:sessionId` | ✅ | Stop monitoring session |
| POST | `/api/monitoring/reading/:sessionId` | ✅ | Post a contraction reading |
| GET | `/api/monitoring/sessions` | ✅ | List all sessions |
| GET | `/api/monitoring/session/:sessionId` | ✅ | Get session details |
| GET | `/api/monitoring/export/pdf/:sessionId` | ✅ | Export session as PDF |
| GET | `/api/monitoring/export/pdf-all` | ✅ | Export all sessions as PDF |
| — | `/api/emergency/*` | mixed | Emergency sub-router |
| — | `/api/exercise/*` | mixed | Exercise sub-router |
| — | `/api/chat/*` | mixed | Chatbot sub-router |
| POST | `/api/health/sync` | ✅ | Batch sync health data |
| GET | `/api/health/history` | ✅ | Get health history |
| GET | `/api/health/latest` | ✅ | Get latest health reading |
| GET | `/api/health/batch/:batchId` | ✅ | Get batch details |

### 5c. Validation Schemas — [`schemas.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/routes/schemas.ts)

All request validation uses **Zod** schemas that validate `body`, `query`, and `params` together. Key schemas: `registerSchema`, `loginSchema`, `createProfileSchema`, `startSessionSchema`, `sosAlertSchema`, `autoAlertSchema`, `saveContactSchema`, `healthSyncSchema`, etc.

---

## 6. Utility Scripts (Root of `src/`)

| Script | Purpose |
|--------|---------|
| [`checkDb.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/checkDb.ts) | Standalone script to verify MongoDB connection |
| [`seedGuidance.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/seedGuidance.ts) | Seeds the database with pregnancy guidance rules for all weeks |
| [`simulateEmergency.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/simulateEmergency.ts) | Simulates emergency alert scenarios for testing |
| [`simulator.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/simulator.ts) | Simulates hardware telemetry data streams |
| [`triggerTestAlert.ts`](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/triggerTestAlert.ts) | Triggers a single test alert via the API |

---

## Data Flow Summary

```mermaid
flowchart LR
    HW["🩺 Wearable Belt"] -->|Socket.IO| SS["Socket Server"]
    APP["📱 Mobile App"] -->|REST API| RT["Routes"]
    RT -->|validate| MW["Middlewares"]
    MW -->|auth + parse| CT["Controllers"]
    CT --> SV["Services"]
    SS --> SP["SignalProcessor"]
    SP --> DB["MongoDB"]
    SV --> DB
    SV --> AE["AlertEngine"]
    AE -->|thresholds| CFG["Config"]
    AE -->|risk detected| NT["Notifications"]
    NT --> FCM["Firebase Push"]
    NT --> WA["WhatsApp"]
    SV --> PDF["PDF Export"]

    style HW fill:#D85A30,color:#fff
    style APP fill:#4A90D9,color:#fff
    style DB fill:#1D9E75,color:#fff
    style NT fill:#D4537E,color:#fff
```

> **Key insight:** The REST API handles CRUD and on-demand requests, while Socket.IO handles the real-time sensor data pipeline. Both paths converge at the services layer and share the same database models and alert infrastructure.
