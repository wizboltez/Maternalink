import mongoose from 'mongoose';
import {
  User,
  EmergencyContacts,
  EmergencyAlert,
  EmergencySettings,
  EmergencyEvent,
  IEmergencyEvent,
  IEmergencyAlert,
} from '../../infrastructure/database/models';
import { WhatsAppService } from '../../infrastructure/notification/whatsapp';
import { FirebaseNotificationService } from '../../infrastructure/notification/fcm';
import { EmergencyMessageGenerator } from '../../infrastructure/notification/emergencyMessageGenerator';
import { EmergencyCallService, CallResponse } from './EmergencyCallService';
import { AmbulanceService, DispatchResult } from './AmbulanceService';
import { RiskLevel, TriggerType, AlertEngine } from './AlertEngine';
import { EMERGENCY_THRESHOLDS } from '../../config/emergencyThresholds';

export interface ProcessAlertParams {
  userId: string;
  triggerType: TriggerType | string;
  riskLevel?: RiskLevel;
  sensorSnapshot?: Record<string, any>;
  location?: { latitude: number; longitude: number; isLastKnown?: boolean };
  customMessage?: string;
}

export interface EmergencyProcessResult {
  alert: IEmergencyAlert;
  event: IEmergencyEvent;
  riskLevel: RiskLevel;
  whatsappSent: boolean;
  pushSent: boolean;
  callInitiated: boolean;
  callDetails?: CallResponse;
  ambulanceStatus?: DispatchResult;
  isDeduplicated: boolean;
}

export class EmergencyService {
  /**
   * Main orchestrator for evaluating, deduplicating, and responding to maternal emergencies.
   */
  public static async processAlert(params: ProcessAlertParams): Promise<EmergencyProcessResult> {
    const { userId, triggerType, sensorSnapshot = {}, location, customMessage } = params;
    const userOid = new mongoose.Types.ObjectId(userId);

    console.log(`🚨 [EmergencyService Audit] Processing emergency trigger for User: ${userId}, Type: ${triggerType}`);

    // 1. Load User Details
    const user = await User.findById(userId);
    if (!user) {
      console.error(`❌ [EmergencyService Audit] User ${userId} not found.`);
      throw new Error('User not found.');
    }

    // 2. Fetch or Initialize Settings
    let settings = await EmergencySettings.findOne({ userId: userOid });
    if (!settings) {
      settings = new EmergencySettings({
        userId: userOid,
        whatsappAlertsEnabled: true,
        pushNotificationsEnabled: true,
        autoAlertsEnabled: true,
        sosButtonEnabled: true,
      });
      await settings.save();
    }

    // 3. Settings Validation
    if (triggerType === 'SOS_BUTTON' && !settings.sosButtonEnabled) {
      console.log('🛑 [EmergencyService Audit] SOS button triggers disabled in user settings.');
      throw new Error('SOS alerts are disabled in settings.');
    }
    if (triggerType !== 'SOS_BUTTON' && !settings.autoAlertsEnabled) {
      console.log('🛑 [EmergencyService Audit] Automated alerts disabled in user settings.');
      throw new Error('Automated alerts are disabled in settings.');
    }

    // 4. Determine Risk Level
    const derivedRiskLevel: RiskLevel =
      params.riskLevel ||
      AlertEngine.getRiskLevelForTrigger(triggerType, sensorSnapshot?.severity);

    // 5. Deduplication & Cooldown Check (30 seconds window)
    const cooldownCutoff = new Date(Date.now() - EMERGENCY_THRESHOLDS.cooldownPeriodMs);
    let activeEvent = await EmergencyEvent.findOne({
      userId: userOid,
      status: 'active',
      updatedAt: { $gte: cooldownCutoff },
    });

    let isDeduplicated = false;

    if (activeEvent) {
      console.log(`ℹ️ [EmergencyService Audit] Deduplicated event active for user ${userId} within 30s cooldown. Updating session.`);
      isDeduplicated = true;
      activeEvent.triggerDetails = customMessage || activeEvent.triggerDetails;
      if (sensorSnapshot.maternalHeartRate !== undefined) activeEvent.heartRate = sensorSnapshot.maternalHeartRate;
      if (sensorSnapshot.spO2 !== undefined) activeEvent.spo2 = sensorSnapshot.spO2;
      if (sensorSnapshot.temperature !== undefined) activeEvent.temperature = sensorSnapshot.temperature;
      if (sensorSnapshot.stressLevel !== undefined) activeEvent.stressScore = sensorSnapshot.stressLevel;
      if (location) {
        activeEvent.latitude = location.latitude;
        activeEvent.longitude = location.longitude;
        activeEvent.locationTimestamp = new Date();
      }
      // Upgrade risk level if higher priority
      if (derivedRiskLevel === 'RED' && activeEvent.riskLevel !== 'RED') {
        activeEvent.riskLevel = 'RED';
      }
      await activeEvent.save();
    } else {
      // Create new Emergency Event
      activeEvent = new EmergencyEvent({
        userId: userOid,
        triggerType,
        riskLevel: derivedRiskLevel,
        triggerDetails: customMessage || `Trigger: ${triggerType}`,
        heartRate: sensorSnapshot.maternalHeartRate || sensorSnapshot.heartRate,
        spo2: sensorSnapshot.spO2,
        temperature: sensorSnapshot.temperature,
        stressScore: sensorSnapshot.stressLevel || sensorSnapshot.stressScore,
        contractionStatus: sensorSnapshot.contractionIntensity
          ? `${sensorSnapshot.contractionIntensity}% Intensity`
          : undefined,
        fallDetected: sensorSnapshot.fallDetected || triggerType === 'FALL_DETECTED',
        latitude: location?.latitude,
        longitude: location?.longitude,
        locationTimestamp: location ? new Date() : undefined,
        status: 'active',
      });
      await activeEvent.save();
    }

    // Also maintain backwards-compatible IEmergencyAlert model
    const alert = new EmergencyAlert({
      userId: userOid,
      triggerType,
      severity: derivedRiskLevel === 'RED' ? 'critical' : derivedRiskLevel === 'ORANGE' ? 'high' : 'medium',
      message: customMessage || `Emergency Alert: ${triggerType} (${derivedRiskLevel} Risk)`,
      sensorSnapshot,
      status: 'active',
      notificationsSent: { push: false, whatsapp: false },
    });
    await alert.save();

    // 6. Action Execution according to Risk Level
    let whatsappSuccess = false;
    let pushSuccess = false;
    let callSuccess = false;
    let callDetailsResult: CallResponse | undefined;
    let ambulanceDispatchResult: DispatchResult | undefined;

    // Load Emergency Contacts
    const contactDoc = await EmergencyContacts.findOne({ userId: userOid });
    const contacts = contactDoc?.contacts || [];
    // Sort contacts by priority
    contacts.sort((a, b) => a.priority - b.priority);

    if (derivedRiskLevel === 'YELLOW') {
      console.log(`🟡 [EmergencyService Audit] YELLOW Risk Level recorded for User: ${userId}. Monitoring mode active. Contacts not notified.`);
    } else if (derivedRiskLevel === 'ORANGE' || derivedRiskLevel === 'RED') {
      // Compile message using EmergencyMessageGenerator
      const emergencyMessage = EmergencyMessageGenerator.generate({
        patientName: user.name,
        triggerReason: customMessage || triggerType,
        riskLevel: derivedRiskLevel,
        heartRate: sensorSnapshot.maternalHeartRate || sensorSnapshot.heartRate,
        spo2: sensorSnapshot.spO2,
        temperature: sensorSnapshot.temperature,
        stressScore: sensorSnapshot.stressLevel || sensorSnapshot.stressScore,
        contractionStatus: sensorSnapshot.contractionIntensity ? `${sensorSnapshot.contractionIntensity}%` : undefined,
        latitude: location?.latitude,
        longitude: location?.longitude,
        isLastKnownLocation: location?.isLastKnown || false,
      });

      // Send WhatsApp to contacts if enabled
      if (settings.whatsappAlertsEnabled && contacts.length > 0 && !isDeduplicated) {
        try {
          const recipients = contacts.map((c) => ({ name: c.name, whatsapp: c.whatsapp || c.phone }));
          whatsappSuccess = await WhatsAppService.sendAlertToContacts(recipients, emergencyMessage);
          activeEvent.emergencyContactsNotified = whatsappSuccess;
          console.log(`✅ [EmergencyService Audit] Contact Notification Sent: ${whatsappSuccess}`);
        } catch (err) {
          console.error('❌ [EmergencyService Audit] WhatsApp notification delivery failed:', err);
        }
      }

      // Send Push Notification
      if (settings.pushNotificationsEnabled && !isDeduplicated) {
        try {
          const pushPayload = {
            title: `🚨 ${derivedRiskLevel} EMERGENCY ALERT`,
            body: customMessage || `Emergency detected (${triggerType}). Emergency contacts notified.`,
            data: {
              alertId: alert._id.toString(),
              eventId: activeEvent._id.toString(),
              riskLevel: derivedRiskLevel,
            },
          };
          pushSuccess = await FirebaseNotificationService.sendPushNotification(`fcm_token_${userId}`, pushPayload);
        } catch (err) {
          console.error('❌ [EmergencyService Audit] Push notification failed:', err);
        }
      }

      // RED Level Specific Actions: Call Priority Contact & Ambulance Workflow
      if (derivedRiskLevel === 'RED') {
        const primaryContact = contacts[0];
        if (primaryContact) {
          try {
            console.log(`📞 [EmergencyService Audit] Call Initiated to Priority Contact: ${primaryContact.name} (${primaryContact.phone})`);
            callDetailsResult = await EmergencyCallService.initiateCall({
              userId,
              recipientName: primaryContact.name,
              phoneNumber: primaryContact.phone,
              callType: 'PRIMARY_CONTACT',
              eventId: activeEvent._id.toString(),
            });
            callSuccess = callDetailsResult.success;
            activeEvent.callsInitiated = callSuccess;
          } catch (callErr) {
            console.error('❌ [EmergencyService Audit] Call initiation failed:', callErr);
          }
        }

        // Emergency Service / Ambulance Dispatch Workflow
        try {
          console.log(`🚑 [EmergencyService Audit] Emergency Service Requested`);
          ambulanceDispatchResult = await AmbulanceService.dispatchEmergencyResponse({
            userId,
            patientName: user.name,
            triggerReason: customMessage || triggerType,
            riskLevel: derivedRiskLevel,
            latitude: location?.latitude,
            longitude: location?.longitude,
          });
          activeEvent.emergencyServiceStatus = 'pending';
        } catch (ambErr) {
          console.error('❌ [EmergencyService Audit] Ambulance dispatch failed:', ambErr);
          activeEvent.emergencyServiceStatus = 'failed';
        }
      }

      await activeEvent.save();
      alert.notificationsSent = { push: pushSuccess, whatsapp: whatsappSuccess };
      await alert.save();
    }

    return {
      alert,
      event: activeEvent,
      riskLevel: derivedRiskLevel,
      whatsappSent: whatsappSuccess,
      pushSent: pushSuccess,
      callInitiated: callSuccess,
      callDetails: callDetailsResult,
      ambulanceStatus: ambulanceDispatchResult,
      isDeduplicated,
    };
  }

  /**
   * Cancel an active emergency event
   */
  public static async cancelEmergencyEvent(eventId: string, userId: string, reason?: string): Promise<IEmergencyEvent> {
    console.log(`🛑 [EmergencyService Audit] Emergency Cancelled for Event: ${eventId} by User: ${userId}`);
    const event = await EmergencyEvent.findOne({
      _id: new mongoose.Types.ObjectId(eventId),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!event) {
      throw new Error('Active emergency event not found.');
    }

    event.status = 'cancelled';
    event.resolvedAt = new Date();
    event.triggerDetails += ` (Cancelled: ${reason || 'User marked safe'})`;
    await event.save();

    return event;
  }

  /**
   * Resolve an active emergency event
   */
  public static async resolveEmergencyEvent(eventId: string, userId: string): Promise<IEmergencyEvent> {
    console.log(`✅ [EmergencyService Audit] Emergency Resolved for Event: ${eventId}`);
    const event = await EmergencyEvent.findOne({
      _id: new mongoose.Types.ObjectId(eventId),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!event) {
      throw new Error('Emergency event not found.');
    }

    event.status = 'resolved';
    event.resolvedAt = new Date();
    await event.save();

    return event;
  }

  /**
   * Retrieve active emergency event for user
   */
  public static async getActiveEmergency(userId: string): Promise<IEmergencyEvent | null> {
    return await EmergencyEvent.findOne({
      userId: new mongoose.Types.ObjectId(userId),
      status: 'active',
    }).sort({ createdAt: -1 });
  }
}

export default EmergencyService;
