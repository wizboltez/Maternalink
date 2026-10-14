/**
 * ============================================================================
 * MATERNALINK EMERGENCY THRESHOLDS & RISK CONFIGURATION
 * ============================================================================
 * IMPORTANT PRODUCT SAFETY BOUNDARY:
 * These thresholds are configurable prototype/demo thresholds designed for an
 * automated risk-alert and emergency-response system. They are NOT clinically
 * validated medical diagnosis tools. The architecture is modular and ready
 * for clinically validated thresholds in future deployments.
 * ============================================================================
 */

export interface ThresholdConfig {
  // Maternal Heart Rate (BPM)
  maternalHeartRate: {
    lowWarning: number;       // < 50 bpm (Yellow)
    highWarning: number;      // > 100 bpm (Yellow)
    highAlert: number;        // > 120 bpm (Orange)
    critical: number;         // > 140 bpm (Red)
  };

  // SpO2 Oxygen Saturation (%)
  spO2: {
    lowWarning: number;       // < 95% (Yellow)
    critical: number;         // < 90% (Red)
  };

  // Body Temperature (°C)
  temperature: {
    highWarning: number;      // > 37.8°C / 100°F (Yellow)
    critical: number;         // > 39.0°C / 102.2°F (Red)
  };

  // Maternal Stress Score (0 - 100)
  stressScore: {
    warning: number;          // >= 70 (Yellow)
    high: number;             // >= 80 (Orange)
    critical: number;         // >= 90 (Red)
  };

  // Contraction Monitoring
  contractions: {
    intensityWarning: number; // >= 70% (Yellow)
    intensityCritical: number;// >= 85% (Orange/Red)
    frequencyWarning: number; // >= 8 / hour (Orange)
    frequencyCritical: number;// >= 12 / hour (Red)
  };

  // Fall Detection & Inactivity
  fall: {
    inactivityThresholdSeconds: number; // Inactivity after fall to escalate to RED (e.g. 15s)
  };

  // Cooldown and Deduplication Settings
  cooldownPeriodMs: number; // 30,000 ms (30s) event deduplication window

  // Default Regional Emergency Call Number (Configurable for India - 108/112)
  defaultEmergencyServiceNumber: string;
}

export const EMERGENCY_THRESHOLDS: ThresholdConfig = {
  maternalHeartRate: {
    lowWarning: 50,
    highWarning: 100,
    highAlert: 120,
    critical: 140,
  },
  spO2: {
    lowWarning: 95,
    critical: 90,
  },
  temperature: {
    highWarning: 37.8,
    critical: 39.0,
  },
  stressScore: {
    warning: 70,
    high: 80,
    critical: 90,
  },
  contractions: {
    intensityWarning: 70,
    intensityCritical: 85,
    frequencyWarning: 8,
    frequencyCritical: 12,
  },
  fall: {
    inactivityThresholdSeconds: 15,
  },
  cooldownPeriodMs: 30000, // 30 seconds deduplication
  defaultEmergencyServiceNumber: process.env.EMERGENCY_SERVICE_NUMBER || '108',
};

export default EMERGENCY_THRESHOLDS;
