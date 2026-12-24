import { EMERGENCY_THRESHOLDS } from '../config/emergencyThresholds';

export interface CallRequest {
  userId: string;
  recipientName: string;
  phoneNumber: string;
  callType: 'PRIMARY_CONTACT' | 'SECONDARY_CONTACT' | 'EMERGENCY_SERVICE';
  eventId?: string;
}

export interface CallResponse {
  success: boolean;
  message: string;
  dialerPayload?: {
    action: 'LAUNCH_DIALER' | 'DIRECT_CALL_DISPATCHED';
    phoneNumber: string;
  };
}

export class EmergencyCallService {
  /**
   * Orchestrates calling priority emergency contact or emergency service.
   * Handles backend side telephony integration / logging and prepares dialer instructions for mobile app.
   */
  public static async initiateCall(request: CallRequest): Promise<CallResponse> {
    const { userId, recipientName, phoneNumber, callType, eventId } = request;

    console.log(
      `ðŸ“ž [EmergencyCallService] Initiating ${callType} call for User: ${userId} to ${recipientName} (${phoneNumber}) [Event: ${eventId || 'N/A'}]`
    );

    // Sanitize phone number
    const sanitizedNumber = phoneNumber.replace(/[^+\d]/g, '');
    if (!sanitizedNumber) {
      console.error(`âŒ [EmergencyCallService] Invalid phone number provided: ${phoneNumber}`);
      return {
        success: false,
        message: 'Invalid phone number provided.',
      };
    }

    // In backend/telephony mode, log the audit step.
    // Return dialer instructions so mobile client can open phone dialer via OS-supported flow.
    return {
      success: true,
      message: `Call workflow initialized for ${callType} (${recipientName}). Pre-filling device dialer.`,
      dialerPayload: {
        action: 'LAUNCH_DIALER',
        phoneNumber: sanitizedNumber,
      },
    };
  }

  /**
   * Get configured regional emergency service number (e.g. 108 in India / 112 / 911)
   */
  public static getEmergencyServiceNumber(): string {
    return EMERGENCY_THRESHOLDS.defaultEmergencyServiceNumber;
  }
}

export default EmergencyCallService;
