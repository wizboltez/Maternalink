export interface EmergencyMessageParams {
  patientName: string;
  triggerReason: string;
  riskLevel?: 'YELLOW' | 'ORANGE' | 'RED';
  heartRate?: number;
  spo2?: number;
  temperature?: number;
  stressScore?: number;
  contractionStatus?: string;
  latitude?: number;
  longitude?: number;
  isLastKnownLocation?: boolean;
  timestamp?: string;
}

export class EmergencyMessageGenerator {
  /**
   * Generates a reusable, clean emergency message.
   * Only includes sensor values that are explicitly provided.
   */
  public static generate(params: EmergencyMessageParams): string {
    const {
      patientName,
      triggerReason,
      riskLevel = 'RED',
      heartRate,
      spo2,
      temperature,
      stressScore,
      contractionStatus,
      latitude,
      longitude,
      isLastKnownLocation = false,
      timestamp = new Date().toLocaleString(),
    } = params;

    const riskHeader =
      riskLevel === 'RED'
        ? '🚨 MATERNALINK CRITICAL EMERGENCY ALERT'
        : riskLevel === 'ORANGE'
        ? '⚠️ MATERNALINK HIGH RISK ALERT'
        : 'ℹ️ MATERNALINK MONITORING NOTICE';

    let msg = `${riskHeader}\n\n`;
    msg += `Patient: ${patientName}\n\n`;
    msg += `Emergency Trigger:\n[${triggerReason.toUpperCase()}]\n\n`;

    // Health Vitals Section (only available readings)
    const healthReadings: string[] = [];
    if (heartRate !== undefined && heartRate !== null) {
      healthReadings.push(`❤️ Heart Rate: ${heartRate} BPM`);
    }
    if (spo2 !== undefined && spo2 !== null) {
      healthReadings.push(`🫁 SpO2: ${spo2}%`);
    }
    if (temperature !== undefined && temperature !== null) {
      healthReadings.push(`🌡 Temperature: ${temperature}°C`);
    }
    if (stressScore !== undefined && stressScore !== null) {
      healthReadings.push(`🧠 Stress: ${stressScore}/100`);
    }
    if (contractionStatus) {
      healthReadings.push(`⏱ Contractions: ${contractionStatus}`);
    }

    if (healthReadings.length > 0) {
      msg += `Current Health Status:\n${healthReadings.join('\n')}\n\n`;
    }

    // Location Section
    msg += `📍 Location:\n`;
    if (latitude !== undefined && latitude !== null && longitude !== undefined && longitude !== null) {
      const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
      const locationLabel = isLastKnownLocation ? ' (Last Known Location)' : '';
      msg += `${mapsUrl}${locationLabel}\n\n`;
    } else {
      msg += `Location Unavailable\n\n`;
    }

    msg += `Time:\n${timestamp}\n\n`;

    if (riskLevel === 'RED') {
      msg += `Please respond immediately and contact emergency services if required.`;
    } else if (riskLevel === 'ORANGE') {
      msg += `Please check on the patient promptly.`;
    } else {
      msg += `Automated monitor log. No immediate dispatch required.`;
    }

    return msg;
  }
}
