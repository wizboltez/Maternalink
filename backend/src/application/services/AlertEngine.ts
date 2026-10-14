import EMERGENCY_THRESHOLDS from '../../config/emergencyThresholds';

export interface SensorData {
  maternalHeartRate?: number;
  fetalHeartRate?: number;
  spO2?: number;
  temperature?: number;
  stressLevel?: number;
  contractionIntensity?: number;
  contractionFrequency?: number;
  fallDetected?: boolean;
  inactivitySeconds?: number;
  [key: string]: any;
}

export type RiskLevel = 'YELLOW' | 'ORANGE' | 'RED';
export type TriggerType =
  | 'SOS_BUTTON'
  | 'HIGH_STRESS'
  | 'HIGH_HEART_RATE'
  | 'LOW_SPO2'
  | 'HIGH_TEMPERATURE'
  | 'STRONG_CONTRACTIONS'
  | 'ABNORMAL_FETAL_HEARTBEAT'
  | 'FALL_DETECTED'
  | 'MULTIPLE_RISK_FACTORS';

export interface RuleResult {
  isTriggered: boolean;
  triggerType: TriggerType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  riskLevel: RiskLevel;
  message: string;
}

export interface AlertRule {
  name: string;
  check: (data: SensorData) => RuleResult | null;
}

// 1. Maternal Heart Rate Rule
const HighHeartRateRule: AlertRule = {
  name: 'Maternal Heart Rate',
  check: (data) => {
    if (data.maternalHeartRate) {
      if (data.maternalHeartRate >= EMERGENCY_THRESHOLDS.maternalHeartRate.critical) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_HEART_RATE',
          severity: 'critical',
          riskLevel: 'RED',
          message: `Critical maternal heart rate: ${data.maternalHeartRate} BPM (Threshold: >= ${EMERGENCY_THRESHOLDS.maternalHeartRate.critical}).`,
        };
      }
      if (data.maternalHeartRate >= EMERGENCY_THRESHOLDS.maternalHeartRate.highAlert) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_HEART_RATE',
          severity: 'high',
          riskLevel: 'ORANGE',
          message: `Elevated maternal heart rate: ${data.maternalHeartRate} BPM (Threshold: >= ${EMERGENCY_THRESHOLDS.maternalHeartRate.highAlert}).`,
        };
      }
      if (
        data.maternalHeartRate >= EMERGENCY_THRESHOLDS.maternalHeartRate.highWarning ||
        data.maternalHeartRate <= EMERGENCY_THRESHOLDS.maternalHeartRate.lowWarning
      ) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_HEART_RATE',
          severity: 'medium',
          riskLevel: 'YELLOW',
          message: `Maternal heart rate warning: ${data.maternalHeartRate} BPM.`,
        };
      }
    }
    return null;
  },
};

// 2. SpO2 Oxygen Saturation Rule
const SpO2Rule: AlertRule = {
  name: 'SpO2 Saturation',
  check: (data) => {
    if (data.spO2 !== undefined && data.spO2 !== null) {
      if (data.spO2 <= EMERGENCY_THRESHOLDS.spO2.critical) {
        return {
          isTriggered: true,
          triggerType: 'LOW_SPO2',
          severity: 'critical',
          riskLevel: 'RED',
          message: `Critically low SpO2 saturation: ${data.spO2}% (Threshold: <= ${EMERGENCY_THRESHOLDS.spO2.critical}%).`,
        };
      }
      if (data.spO2 <= EMERGENCY_THRESHOLDS.spO2.lowWarning) {
        return {
          isTriggered: true,
          triggerType: 'LOW_SPO2',
          severity: 'medium',
          riskLevel: 'YELLOW',
          message: `Low SpO2 saturation warning: ${data.spO2}%.`,
        };
      }
    }
    return null;
  },
};

// 3. Body Temperature Rule
const TemperatureRule: AlertRule = {
  name: 'Body Temperature',
  check: (data) => {
    if (data.temperature) {
      if (data.temperature >= EMERGENCY_THRESHOLDS.temperature.critical) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_TEMPERATURE',
          severity: 'critical',
          riskLevel: 'RED',
          message: `Critically high maternal temperature: ${data.temperature}°C (Threshold: >= ${EMERGENCY_THRESHOLDS.temperature.critical}°C).`,
        };
      }
      if (data.temperature >= EMERGENCY_THRESHOLDS.temperature.highWarning) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_TEMPERATURE',
          severity: 'medium',
          riskLevel: 'YELLOW',
          message: `Elevated maternal temperature warning: ${data.temperature}°C.`,
        };
      }
    }
    return null;
  },
};

// 4. Maternal Stress Level Rule
const StressRule: AlertRule = {
  name: 'Maternal Stress Level',
  check: (data) => {
    if (data.stressLevel !== undefined && data.stressLevel !== null) {
      if (data.stressLevel >= EMERGENCY_THRESHOLDS.stressScore.critical) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_STRESS',
          severity: 'critical',
          riskLevel: 'RED',
          message: `Extremely critical maternal stress score: ${data.stressLevel}/100.`,
        };
      }
      if (data.stressLevel >= EMERGENCY_THRESHOLDS.stressScore.high) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_STRESS',
          severity: 'high',
          riskLevel: 'ORANGE',
          message: `High maternal stress score: ${data.stressLevel}/100.`,
        };
      }
      if (data.stressLevel >= EMERGENCY_THRESHOLDS.stressScore.warning) {
        return {
          isTriggered: true,
          triggerType: 'HIGH_STRESS',
          severity: 'medium',
          riskLevel: 'YELLOW',
          message: `Elevated maternal stress score warning: ${data.stressLevel}/100.`,
        };
      }
    }
    return null;
  },
};

// 5. Contraction Pattern Rule
const ContractionPatternRule: AlertRule = {
  name: 'Contraction Pattern',
  check: (data) => {
    if (
      (data.contractionIntensity && data.contractionIntensity >= EMERGENCY_THRESHOLDS.contractions.intensityCritical) ||
      (data.contractionFrequency && data.contractionFrequency >= EMERGENCY_THRESHOLDS.contractions.frequencyCritical)
    ) {
      return {
        isTriggered: true,
        triggerType: 'STRONG_CONTRACTIONS',
        severity: 'high',
        riskLevel: 'RED',
        message: `Severe contraction pattern: Intensity ${data.contractionIntensity || 'N/A'}%, Frequency ${data.contractionFrequency || 'N/A'}/hr.`,
      };
    }
    if (
      (data.contractionIntensity && data.contractionIntensity >= EMERGENCY_THRESHOLDS.contractions.intensityWarning) ||
      (data.contractionFrequency && data.contractionFrequency >= EMERGENCY_THRESHOLDS.contractions.frequencyWarning)
    ) {
      return {
        isTriggered: true,
        triggerType: 'STRONG_CONTRACTIONS',
        severity: 'medium',
        riskLevel: 'ORANGE',
        message: `Strong contraction pattern detected: Intensity ${data.contractionIntensity || 'N/A'}%, Frequency ${data.contractionFrequency || 'N/A'}/hr.`,
      };
    }
    return null;
  },
};

// 6. Fall Detected & Prolonged Inactivity Rule
const FallDetectedRule: AlertRule = {
  name: 'Fall Detected',
  check: (data) => {
    if (data.fallDetected === true) {
      const inactivity = data.inactivitySeconds || 0;
      const inactivityMsg = inactivity > 0 ? ` with ${inactivity}s inactivity` : '';
      return {
        isTriggered: true,
        triggerType: 'FALL_DETECTED',
        severity: 'critical',
        riskLevel: 'RED',
        message: `Maternal fall event detected by belt sensors${inactivityMsg}. Immediate response required.`,
      };
    }
    return null;
  },
};

// 7. Abnormal Fetal Heartbeat Rule
const AbnormalFetalHeartbeatRule: AlertRule = {
  name: 'Abnormal Fetal Heartbeat',
  check: (data) => {
    if (data.fetalHeartRate) {
      if (data.fetalHeartRate < 110 || data.fetalHeartRate > 160) {
        return {
          isTriggered: true,
          triggerType: 'ABNORMAL_FETAL_HEARTBEAT',
          severity: 'critical',
          riskLevel: 'RED',
          message: `Abnormal fetal heartbeat: ${data.fetalHeartRate} BPM (Normal: 110-160 BPM).`,
        };
      }
    }
    return null;
  },
};

export class AlertEngine {
  private static rules: AlertRule[] = [
    HighHeartRateRule,
    SpO2Rule,
    TemperatureRule,
    StressRule,
    ContractionPatternRule,
    FallDetectedRule,
    AbnormalFetalHeartbeatRule,
  ];

  /**
   * Process sensor snapshot data to run through registered rules
   */
  public static analyze(sensorData: SensorData): RuleResult | null {
    const triggeredResults: RuleResult[] = [];

    for (const rule of this.rules) {
      try {
        const result = rule.check(sensorData);
        if (result) triggeredResults.push(result);
      } catch (err) {
        console.error(`Error running rule "${rule.name}":`, err);
      }
    }

    if (triggeredResults.length === 0) {
      return null;
    }

    // Rule aggregation: "Multiple abnormal parameters together" -> MULTIPLE_RISK_FACTORS & RED Risk
    if (triggeredResults.length >= 2) {
      const messages = triggeredResults.map((r) => r.message).join(' AND ');
      return {
        isTriggered: true,
        triggerType: 'MULTIPLE_RISK_FACTORS',
        severity: 'critical',
        riskLevel: 'RED',
        message: `Multiple simultaneous abnormal parameters detected: ${messages}`,
      };
    }

    return triggeredResults[0];
  }

  /**
   * Map trigger types to appropriate Risk Level if custom trigger is provided
   */
  public static getRiskLevelForTrigger(triggerType: string, severity?: string): RiskLevel {
    if (triggerType === 'SOS_BUTTON' || triggerType === 'FALL_DETECTED' || triggerType === 'MULTIPLE_RISK_FACTORS') {
      return 'RED';
    }
    if (severity === 'critical') return 'RED';
    if (severity === 'high') return 'ORANGE';
    return 'YELLOW';
  }
}

export default AlertEngine;
