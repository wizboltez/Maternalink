import { EMERGENCY_THRESHOLDS } from '../../config/emergencyThresholds';

export interface DispatchRequest {
  userId: string;
  latitude?: number;
  longitude?: number;
  patientName: string;
  triggerReason: string;
  riskLevel: 'YELLOW' | 'ORANGE' | 'RED';
}

export interface DispatchResult {
  status: 'pending' | 'dispatched' | 'completed' | 'failed' | 'manual_dial_required';
  providerName: string;
  contactNumber: string;
  nearbyHospitalsQueryUrl?: string;
  message: string;
}

export interface AmbulanceProviderInterface {
  dispatchAmbulance(request: DispatchRequest): Promise<DispatchResult>;
}

/**
 * Modular fallback ambulance service provider.
 * Integrates real APIs when configured or falls back gracefully to regional emergency dispatch.
 */
export class DefaultEmergencyServiceProvider implements AmbulanceProviderInterface {
  public async dispatchAmbulance(request: DispatchRequest): Promise<DispatchResult> {
    const { latitude, longitude, patientName, triggerReason } = request;
    const emergencyNumber = EMERGENCY_THRESHOLDS.defaultEmergencyServiceNumber;

    console.log(
      `🚑 [AmbulanceService] Processing emergency dispatch for ${patientName} (${triggerReason}). Target Number: ${emergencyNumber}`
    );

    let nearbyHospitalsUrl: string | undefined;
    if (latitude !== undefined && longitude !== undefined) {
      // Pre-compile Google Maps search URL for nearby hospitals relative to user's GPS
      nearbyHospitalsUrl = `https://www.google.com/maps/search/hospitals+emergency/@${latitude},${longitude},14z`;
    } else {
      nearbyHospitalsUrl = `https://www.google.com/maps/search/hospitals+emergency`;
    }

    return {
      status: 'manual_dial_required',
      providerName: `Regional Emergency Dispatch (${emergencyNumber})`,
      contactNumber: emergencyNumber,
      nearbyHospitalsQueryUrl: nearbyHospitalsUrl,
      message: `Emergency response protocol initiated. Emergency services number ${emergencyNumber} prepared for dispatch.`,
    };
  }
}

export class AmbulanceService {
  private static provider: AmbulanceProviderInterface = new DefaultEmergencyServiceProvider();

  /**
   * Set custom provider implementation (e.g. 108 API, Uber Health, Hospital API)
   */
  public static registerProvider(customProvider: AmbulanceProviderInterface) {
    this.provider = customProvider;
  }

  public static async dispatchEmergencyResponse(request: DispatchRequest): Promise<DispatchResult> {
    return await this.provider.dispatchAmbulance(request);
  }
}

export default AmbulanceService;
