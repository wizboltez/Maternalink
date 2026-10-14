import { Response } from 'express';
import { AuthenticatedRequest } from '../../infrastructure/web/middlewares';
import { EmergencyContacts, EmergencyAlert, EmergencySettings, EmergencyEvent } from '../../infrastructure/database/models';
import { EmergencyService } from '../../application/services/EmergencyService';
import { AlertEngine } from '../../application/services/AlertEngine';
import mongoose from 'mongoose';

export class EmergencyController {
  /**
   * POST /api/emergency/sos
   * Manual double-press SOS trigger from belt or app
   */
  public static async triggerSos(req: AuthenticatedRequest, res: Response) {
    try {
      const { userId, deviceId, latitude, longitude, timestamp } = req.body;

      const targetUserId = userId || req.user?.userId;
      if (!targetUserId) {
        return res.status(400).json({ error: 'User ID is required for SOS trigger.' });
      }

      const result = await EmergencyService.processAlert({
        userId: targetUserId,
        triggerType: 'SOS_BUTTON',
        riskLevel: 'RED',
        sensorSnapshot: { deviceId },
        location: latitude && longitude ? { latitude, longitude } : undefined,
        customMessage: `Manual SOS emergency triggered by patient via Smart Belt / Mobile App.`,
      });

      return res.status(201).json({
        message: 'SOS Emergency alert processed successfully.',
        riskLevel: result.riskLevel,
        alert: result.alert,
        event: result.event,
        isDeduplicated: result.isDeduplicated,
        notifications: {
          whatsapp: result.whatsappSent,
          push: result.pushSent,
        },
        callInitiated: result.callInitiated,
        callDetails: result.callDetails,
        ambulanceStatus: result.ambulanceStatus,
      });
    } catch (error: any) {
      console.error('🔥 Error in triggerSos controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to process SOS alert.' });
    }
  }

  /**
   * POST /api/emergency/auto
   * Automated telemetry trigger from belt sensors
   */
  public static async triggerAuto(req: AuthenticatedRequest, res: Response) {
    try {
      const { userId, triggerType, sensorData, location } = req.body;

      const targetUserId = userId || req.user?.userId;
      if (!targetUserId) {
        return res.status(400).json({ error: 'User ID is required for auto trigger.' });
      }

      let evaluatedTrigger = triggerType;
      let evaluatedRiskLevel: 'YELLOW' | 'ORANGE' | 'RED' = 'YELLOW';
      let evaluatedMessage = '';

      if (!evaluatedTrigger) {
        if (!sensorData) {
          return res.status(400).json({ error: 'Either triggerType or sensorData must be supplied.' });
        }

        const analysisResult = AlertEngine.analyze(sensorData);
        if (!analysisResult) {
          return res.status(200).json({
            triggered: false,
            message: 'Sensor telemetry within safe operating ranges. Monitoring continues.',
          });
        }

        evaluatedTrigger = analysisResult.triggerType;
        evaluatedRiskLevel = analysisResult.riskLevel;
        evaluatedMessage = analysisResult.message;
      } else {
        evaluatedRiskLevel = AlertEngine.getRiskLevelForTrigger(evaluatedTrigger, sensorData?.severity);
      }

      const result = await EmergencyService.processAlert({
        userId: targetUserId,
        triggerType: evaluatedTrigger,
        riskLevel: evaluatedRiskLevel,
        sensorSnapshot: sensorData || {},
        location: location?.latitude && location?.longitude ? location : undefined,
        customMessage: evaluatedMessage || undefined,
      });

      return res.status(201).json({
        triggered: true,
        riskLevel: result.riskLevel,
        message: 'Automatic sensor alert processed successfully.',
        alert: result.alert,
        event: result.event,
        isDeduplicated: result.isDeduplicated,
        notifications: {
          whatsapp: result.whatsappSent,
          push: result.pushSent,
        },
        callInitiated: result.callInitiated,
        callDetails: result.callDetails,
        ambulanceStatus: result.ambulanceStatus,
      });
    } catch (error: any) {
      console.error('🔥 Error in triggerAuto controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to process auto alert.' });
    }
  }

  /**
   * GET /api/emergency/active/:userId
   * Retrieve current active emergency session
   */
  public static async getActiveEmergency(req: AuthenticatedRequest, res: Response) {
    try {
      const { userId } = req.params;
      const loggedInUserId = req.user?.userId;

      if (loggedInUserId && loggedInUserId !== userId && req.user?.role !== 'admin' && req.user?.role !== 'doctor') {
        return res.status(403).json({ error: 'Access denied.' });
      }

      const activeEvent = await EmergencyService.getActiveEmergency(userId);
      return res.status(200).json({ active: !!activeEvent, event: activeEvent });
    } catch (error: any) {
      console.error('🔥 Error in getActiveEmergency controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to fetch active emergency.' });
    }
  }

  /**
   * POST /api/emergency/cancel/:eventId
   * Cancel an active emergency event
   */
  public static async cancelEmergency(req: AuthenticatedRequest, res: Response) {
    try {
      const { eventId } = req.params;
      const { reason } = req.body;
      const userId = req.user?.userId || req.body.userId;

      if (!userId) {
        return res.status(401).json({ error: 'User ID required.' });
      }

      const updatedEvent = await EmergencyService.cancelEmergencyEvent(eventId, userId, reason);
      return res.status(200).json({ message: 'Emergency event cancelled successfully.', event: updatedEvent });
    } catch (error: any) {
      console.error('🔥 Error in cancelEmergency controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to cancel emergency.' });
    }
  }

  /**
   * POST /api/emergency/resolve/:eventId
   * Resolve an active emergency event
   */
  public static async resolveEmergency(req: AuthenticatedRequest, res: Response) {
    try {
      const { eventId } = req.params;
      const userId = req.user?.userId || req.body.userId;

      if (!userId) {
        return res.status(401).json({ error: 'User ID required.' });
      }

      const updatedEvent = await EmergencyService.resolveEmergencyEvent(eventId, userId);
      return res.status(200).json({ message: 'Emergency event resolved successfully.', event: updatedEvent });
    } catch (error: any) {
      console.error('🔥 Error in resolveEmergency controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to resolve emergency.' });
    }
  }

  /**
   * GET /api/emergency/history/:userId
   * Load alert history for a user
   */
  public static async getHistory(req: AuthenticatedRequest, res: Response) {
    try {
      const { userId } = req.params;
      const loggedInUserId = req.user?.userId;

      if (loggedInUserId && loggedInUserId !== userId && req.user?.role !== 'admin' && req.user?.role !== 'doctor') {
        return res.status(403).json({ error: 'Access denied.' });
      }

      const events = await EmergencyEvent.find({ userId: new mongoose.Types.ObjectId(userId) }).sort({ createdAt: -1 });
      return res.status(200).json(events);
    } catch (error: any) {
      console.error('🔥 Error in getHistory controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to fetch emergency history.' });
    }
  }

  /**
   * GET /api/emergency/contacts
   */
  public static async getContacts(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized.' });

      const doc = await EmergencyContacts.findOne({ userId: new mongoose.Types.ObjectId(userId) });
      const contacts = doc ? doc.contacts : [];

      return res.status(200).json(contacts);
    } catch (error: any) {
      console.error('🔥 Error in getContacts controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to fetch contacts.' });
    }
  }

  /**
   * POST /api/emergency/contacts
   */
  public static async saveContact(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized.' });

      const { name, relation, phone, whatsapp, priority } = req.body;
      const userOid = new mongoose.Types.ObjectId(userId);
      let doc = await EmergencyContacts.findOne({ userId: userOid });

      if (!doc) {
        doc = new EmergencyContacts({ userId: userOid, contacts: [] });
      }

      const isDuplicate = doc.contacts.some(c => c.phone === phone || c.whatsapp === whatsapp);
      if (isDuplicate) {
        return res.status(400).json({ error: 'A contact with this phone or WhatsApp number already exists.' });
      }

      doc.contacts.push({ name, relation, phone, whatsapp: whatsapp || phone, priority: priority || 1 });
      doc.contacts.sort((a, b) => a.priority - b.priority);

      await doc.save();
      return res.status(201).json(doc.contacts);
    } catch (error: any) {
      console.error('🔥 Error in saveContact controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to save contact.' });
    }
  }

  /**
   * PUT /api/emergency/contacts/:contactId
   */
  public static async updateContact(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { contactId } = req.params;
      if (!userId) return res.status(401).json({ error: 'Unauthorized.' });

      const doc = await EmergencyContacts.findOne({ userId: new mongoose.Types.ObjectId(userId) });
      if (!doc) return res.status(404).json({ error: 'No contacts list found for user.' });

      const contact = doc.contacts.find(c => (c as any)._id.toString() === contactId);
      if (!contact) return res.status(404).json({ error: 'Emergency contact not found.' });

      const { name, relation, phone, whatsapp, priority } = req.body;
      if (name !== undefined) contact.name = name;
      if (relation !== undefined) contact.relation = relation;
      if (phone !== undefined) contact.phone = phone;
      if (whatsapp !== undefined) contact.whatsapp = whatsapp;
      if (priority !== undefined) contact.priority = priority;

      doc.contacts.sort((a, b) => a.priority - b.priority);
      await doc.save();

      return res.status(200).json(doc.contacts);
    } catch (error: any) {
      console.error('🔥 Error in updateContact controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to update contact.' });
    }
  }

  /**
   * DELETE /api/emergency/contacts/:contactId
   */
  public static async deleteContact(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { contactId } = req.params;
      if (!userId) return res.status(401).json({ error: 'Unauthorized.' });

      const doc = await EmergencyContacts.findOne({ userId: new mongoose.Types.ObjectId(userId) });
      if (!doc) return res.status(404).json({ error: 'Contacts list not found.' });

      doc.contacts = doc.contacts.filter(c => (c as any)._id.toString() !== contactId) as any;
      await doc.save();

      return res.status(200).json(doc.contacts);
    } catch (error: any) {
      console.error('🔥 Error in deleteContact controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to delete contact.' });
    }
  }

  /**
   * GET /api/emergency/settings
   */
  public static async getSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized.' });

      let settings = await EmergencySettings.findOne({ userId: new mongoose.Types.ObjectId(userId) });
      if (!settings) {
        settings = new EmergencySettings({
          userId: new mongoose.Types.ObjectId(userId),
          whatsappAlertsEnabled: true,
          pushNotificationsEnabled: true,
          autoAlertsEnabled: true,
          sosButtonEnabled: true,
        });
        await settings.save();
      }

      return res.status(200).json(settings);
    } catch (error: any) {
      console.error('🔥 Error in getSettings controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to fetch settings.' });
    }
  }

  /**
   * PUT /api/emergency/settings
   */
  public static async updateSettings(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized.' });

      let settings = await EmergencySettings.findOne({ userId: new mongoose.Types.ObjectId(userId) });
      if (!settings) {
        settings = new EmergencySettings({ userId: new mongoose.Types.ObjectId(userId) });
      }

      const { whatsappAlertsEnabled, pushNotificationsEnabled, autoAlertsEnabled, sosButtonEnabled } = req.body;
      if (whatsappAlertsEnabled !== undefined) settings.whatsappAlertsEnabled = whatsappAlertsEnabled;
      if (pushNotificationsEnabled !== undefined) settings.pushNotificationsEnabled = pushNotificationsEnabled;
      if (autoAlertsEnabled !== undefined) settings.autoAlertsEnabled = autoAlertsEnabled;
      if (sosButtonEnabled !== undefined) settings.sosButtonEnabled = sosButtonEnabled;

      await settings.save();
      return res.status(200).json(settings);
    } catch (error: any) {
      console.error('🔥 Error in updateSettings controller:', error);
      return res.status(500).json({ error: error.message || 'Failed to update settings.' });
    }
  }
}
