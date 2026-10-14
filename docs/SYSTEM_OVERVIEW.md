# Maternalink: Smart Maternal & Fetal Health Platform

Maternalink is a comprehensive, IoT-enabled health platform designed to guide expectant mothers through their pregnancy journey. By bridging the gap between passive daily wellness tracking and clinical monitoring, the platform acts as an intelligent safety net and personalized companion.

---

## 🎯 Problem Statement (PS) & Solved Problems

### 1. The Gap in Continuous Prenatal Monitoring
*   **The Problem:** Traditional pregnancy care relies on intermittent, sparse clinic visits. Complications (such as sudden-onset preeclampsia, uterine hyperstimulation, or gestational distress) can develop rapidly between appointments, leaving patients unaware of potential issues until they become critical.
*   **The Solution:** Maternalink integrates a wearable **Smart Maternal Belt** that tracks vital parameters (heart rate, body temperature, galvanic skin response (GSR), SpO2, and muscle contractions via EMG/flex sensors) in real time. This continuous stream of telemetry provides early warning signals of distress.

### 2. Dispersed and Non-Personalized Pregnancy Advice
*   **The Problem:** Expected mothers are often overwhelmed by generic, scattered, or unsafe information regarding nutrition, lifestyle changes, and required medical tests.
*   **The Solution:** The **Pregnancy Guidance System** matches static, medically vetted advice (tests, precautions, hydration, and nutrition timelines) strictly to the user's gestational week. Additionally, an **AI Chatbot** and an **Exercise Recommendation Engine** use live biometric data to deliver customized suggestions safe for the user's exact health state.

### 3. Delays in Emergency Distress Signaling
*   **The Problem:** In the event of a sudden health crisis (like a fall, abnormal fetal heart rate, extreme maternal stress, or high-intensity premature contractions), the mother may be physically unable or too distressed to dial for help.
*   **The Solution:** Maternalink implements a dual-trigger **Emergency SOS System**. It detects critical abnormalities automatically via an on-server **Alert Engine** or manually via an app interface/physical button double-press on the belt. It immediately alerts designated emergency contacts via **WhatsApp** and **Push Notifications**, sending a direct Google Maps location pin and a snapshot of the biometric readings.

---

## 🛠️ Architecture & Technology Stack

The platform is designed with a modern, decoupled architecture:

```mermaid
graph TD
    A[ESP32 Smart Maternal Belt] -->|BLE / Classic Bluetooth| B(React Native Mobile App)
    B -->|REST APIs / JWT Auth| C(Node.js + Express Backend)
    C -->|Database Queries| D[(MongoDB Atlas)]
    C -->|Meta API / Twilio| E[WhatsApp Notification Service]
    C -->|Groq API| F[AI Chatbot Engine]
    C -->|FCM Service| G[Push Notifications]
```

### Backend Stack
*   **Core:** Node.js + TypeScript + Express.
*   **Database:** MongoDB Atlas (Mongoose ODM).
*   **Integrations:** Meta Cloud API / Twilio (WhatsApp alerts), Firebase Cloud Messaging (FCM push notifications), and Groq Cloud (LLM assistant).

### Frontend Stack
*   **Framework:** React Native + Expo (cross-platform iOS & Android).
*   **State & Services:** React Context (Auth), Custom Bluetooth Services (`react-native-ble-plx` & custom Android native scanning modules).

---

## 🚀 Key Implemented Features

### 1. Interactive Vitals Dashboard & Health Hub
*   **Location:** [MainHomeScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/dashboard/screens/MainHomeScreen.tsx) & [HealthDashboardScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/maternal-health/screens/HealthDashboardScreen.tsx)
*   **Telemetry Syncing:** Pairs with the Smart Maternal Belt over Bluetooth via [bluetoothService.ts](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/core/services/bluetoothService.ts).
*   **Visualizations:** Displays live, color-coded, and graphical representations of critical vitals:
    *   **Maternal Heart Rate:** Extracted via peak detection on MAX30102 IR sensor.
    *   **SpO2:** Oxygen saturation percentage from MAX30102.
    *   **Temperature:** Live average readings from the DS18B20 sensor.
    *   **Stress Score (0–100):** Computed dynamically using Galvanic Skin Response (GSR) and Heart Rate Variability (HRV).
    *   **Activity Index & Posture:** Calculated from accelerometer data (MPU6500) to determine sitting/standing/walking states.

### 2. Week-by-Week Pregnancy Guidance System
*   **Location:** [GuidanceScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/guidance/screens/GuidanceScreen.tsx)
*   **Logic:** Driven strictly by the patient's gestational age. The app fetches rules matching the current week range from the database (documented in [PREGNANCY_GUIDANCE_SYSTEM_OVERVIEW.md](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/docs/PREGNANCY_GUIDANCE_SYSTEM_OVERVIEW.md)).
*   **Aesthetics:** High-contrast semantic cards alert mothers on:
    *   **🥗 Nutrition Tips** (Green - Healthy diets, calorie requirements)
    *   **🏃‍♀️ Exercise Tips** (Green - Safe movements for the specific trimester)
    *   **💧 Hydration Tips** (Blue - Fluid levels and amniotic fluid health)
    *   **🔬 Medical Tests** (Yellow - Required screens like Gestational Diabetes)
    *   **👩‍⚕️ Doctor Visits** (Orange - Prenatal checkups and fundal height guidelines)
    *   **⚠️ Precautions** (Red - Danger signs, heavy lifting bans)

### 3. Vitals-Aware Exercise & Video Recommendations
*   **Location:** [ExerciseListScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/guidance/screens/ExerciseListScreen.tsx)
*   **Biometric Filtering:** Checks current vitals before recommending exercises. If a danger state is active (e.g., fall detected, heart rate > 110, or high body temperature), it locks out strenuous activities and forces a *Rest and Recovery* mode.
*   **Smart Categorization:** Evaluates sleep, stress, activity, and pregnancy week to suggest specific routines:
    *   *Stress Relief* for stress levels ≥ 45.
    *   *Posture Correction* for long periods of sitting or incorrect alignment.
    *   *Mobility and Pelvic Floor* routines dynamically triggered by trimester stages.
*   **Video Integration:** Displays direct, playable external links to safe exercise video recommendations.

### 4. Dual-Trigger Emergency SOS & Alerting System
*   **Location:** [EmergencyController.ts](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/presentation/controllers/EmergencyController.ts) & [EmergencyService.ts](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/backend/src/application/services/EmergencyService.ts)
*   **Triggers:**
    *   *Manual:* Double-pressing the physical button on the Smart Belt (relayed through `DeviceEventEmitter`) or tapping the floating SOS button in the app.
    *   *Automated:* Evaluated by the backend `AlertEngine` when vitals breach safety limits (e.g., a hard fall, abnormal fetal heartbeats, maternal heart rate spikes, or excessive contractions).
*   **Alert Broadcast:**
    *   Queries user-defined emergency contacts (sorted by priority).
    *   Sends a WhatsApp distress message detailing the patient's name, the trigger reason, a vital sign summary, and a direct Google Maps coordinates hyperlink (maps.google.com/?q=lat,lng).
    *   Delivers an immediate FCM Push Notification to the user's mobile device.
    *   Operates using either Meta Cloud APIs or Twilio WhatsApp Providers dynamically.

### 5. Sensor-Aware AI Chatbot
*   **Location:** [ChatbotScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/guidance/screens/ChatbotScreen.tsx)
*   **Groq LLM Integration:** Communicates with Groq API on the backend to answer pregnancy questions.
*   **Vitals Injection:** When sending a message, the mobile client attaches a snapshot of the current sensor state. The backend injects this as system-level context (e.g., *User heart rate is 82 BPM, stress is 65*). The chatbot responds with personalized recommendations corresponding directly to the mother's current stress or vital reading (e.g., advising a box-breathing exercise if stress is elevated).

### 6. Uterine Contraction Monitoring System
*   **Location:** [LiveMonitoringScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/contraction-monitoring/screens/LiveMonitoringScreen.tsx) & [CalibrationWizardScreen.tsx](file:///c:/Users/HP/OneDrive/Desktop/Maternalink/frontend/src/features/contraction-monitoring/screens/CalibrationWizardScreen.tsx)
*   **EMG & Flex Data Processing:** Analyzes digital signals from the smart belt sensors to compute contraction intensity, duration, and frequency.
*   **Calibration Wizard:** Guides mothers through standardizing sensors based on abdominal expansions before monitoring.
*   **Session Management:** Offers session logs, contraction histories, and detailed summaries to help mothers identify whether they are experiencing Braxton Hicks or real labor contractions.
