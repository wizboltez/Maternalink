import mongoose from 'mongoose';
import { env } from '../config/env';
import { User, EmergencyContacts, EmergencySettings, EmergencyEvent } from '../config/database';
import { AlertEngine } from '../services/AlertEngine';
import { EmergencyService } from '../services/EmergencyService';

async function simulate() {
  try {
    console.log('ðŸ”Œ Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('âœ… Connected successfully to database.\n');

    // 1. Find or create a test user
    let user = await User.findOne({ email: 'sarah.test@maternalink.com' });
    if (!user) {
      console.log('ðŸ‘¤ Creating test patient Sarah Jenkins...');
      user = new User({
        email: 'sarah.test@maternalink.com',
        password: 'password123',
        name: 'Sarah Jenkins',
        age: 28,
        role: 'mother',
      });
      await user.save();
    }
    const userId = user._id.toString();

    // 2. Set up Emergency Settings & Contacts
    await EmergencySettings.findOneAndUpdate(
      { userId: user._id },
      {
        userId: user._id,
        whatsappAlertsEnabled: true,
        pushNotificationsEnabled: true,
        autoAlertsEnabled: true,
        sosButtonEnabled: true,
      },
      { upsert: true, new: true }
    );

    const contactsPayload = [
      {
        name: 'John Jenkins (Husband)',
        relation: 'Husband',
        phone: '+919876543210',
        whatsapp: '+919876543210',
        priority: 1,
      },
      {
        name: 'Dr. Evelyn Carter (OB/GYN)',
        relation: 'Doctor',
        phone: '+919876543211',
        whatsapp: '+919876543211',
        priority: 2,
      },
    ];

    await EmergencyContacts.findOneAndUpdate(
      { userId: user._id },
      { userId: user._id, contacts: contactsPayload },
      { upsert: true, new: true }
    );

    console.log('================================================================');
    console.log('SCENARIO 1: Manual SOS Button Trigger (RED Risk Level)');
    console.log('================================================================');
    const manualResult = await EmergencyService.processAlert({
      userId,
      triggerType: 'SOS_BUTTON',
      sensorSnapshot: { deviceId: 'belt_esp32_0987', batteryLevel: 85 },
      location: { latitude: 28.6139, longitude: 77.2090 },
      customMessage: 'Manual SOS button double pressed on belt.',
    });
    console.log(`âœ“ Risk Level: ${manualResult.riskLevel}`);
    console.log(`âœ“ Event ID: ${manualResult.event._id}`);
    console.log(`âœ“ WhatsApp Sent: ${manualResult.whatsappSent}`);
    console.log(`âœ“ Call Initiated: ${manualResult.callInitiated}`);
    console.log(`âœ“ Emergency Service Status: ${manualResult.event.emergencyServiceStatus}\n`);

    console.log('================================================================');
    console.log('SCENARIO 2: Deduplication Test (Duplicate Trigger within 30s)');
    console.log('================================================================');
    const dedupResult = await EmergencyService.processAlert({
      userId,
      triggerType: 'SOS_BUTTON',
      sensorSnapshot: { deviceId: 'belt_esp32_0987', batteryLevel: 84 },
      location: { latitude: 28.6140, longitude: 77.2091 },
      customMessage: 'Manual SOS repeated within 5 seconds.',
    });
    console.log(`âœ“ Is Deduplicated: ${dedupResult.isDeduplicated}`);
    console.log(`âœ“ Same Event Reused: ${dedupResult.event._id.toString() === manualResult.event._id.toString()}\n`);

    console.log('================================================================');
    console.log('SCENARIO 3: Automatic Fall + Inactivity (RED Risk Level)');
    console.log('================================================================');
    const fallSnapshot = { fallDetected: true, inactivitySeconds: 30, maternalHeartRate: 110 };
    const fallAnalysis = AlertEngine.analyze(fallSnapshot)!;
    console.log(`Alert Engine Output: ${fallAnalysis.triggerType} -> Risk: ${fallAnalysis.riskLevel}`);
    const fallResult = await EmergencyService.processAlert({
      userId,
      triggerType: fallAnalysis.triggerType,
      riskLevel: fallAnalysis.riskLevel,
      sensorSnapshot: fallSnapshot,
      location: { latitude: 28.6139, longitude: 77.2090 },
      customMessage: fallAnalysis.message,
    });
    console.log(`âœ“ Event Created: ${fallResult.event._id}\n`);

    console.log('================================================================');
    console.log('SCENARIO 4: Yellow Warning Level (Mild Abnormality - Monitor)');
    console.log('================================================================');
    const yellowSnapshot = { maternalHeartRate: 105, spO2: 94 };
    const yellowAnalysis = AlertEngine.analyze(yellowSnapshot)!;
    console.log(`Alert Engine Output: ${yellowAnalysis.triggerType} -> Risk: ${yellowAnalysis.riskLevel}`);
    const yellowResult = await EmergencyService.processAlert({
      userId,
      triggerType: yellowAnalysis.triggerType,
      riskLevel: yellowAnalysis.riskLevel,
      sensorSnapshot: yellowSnapshot,
      customMessage: yellowAnalysis.message,
    });
    console.log(`âœ“ Risk Level: ${yellowResult.riskLevel}`);
    console.log(`âœ“ Contacts Notified: ${yellowResult.whatsappSent} (Expected: false for Yellow)\n`);

    console.log('================================================================');
    console.log('SCENARIO 5: Emergency Resolution & Cancellation');
    console.log('================================================================');
    const activeEventBefore = await EmergencyService.getActiveEmergency(userId);
    console.log(`Active Event Found: ${activeEventBefore?._id}`);
    if (activeEventBefore) {
      const cancelledEvent = await EmergencyService.cancelEmergencyEvent(
        activeEventBefore._id.toString(),
        userId,
        'Simulation test: Patient marked safe.'
      );
      console.log(`âœ“ Event Status After Cancellation: ${cancelledEvent.status}\n`);
    }

    console.log('================================================================');
    console.log('SUMMARY AUDIT TRAIL LOGS');
    console.log('================================================================');
    const allEvents = await EmergencyEvent.find({ userId: user._id }).sort({ createdAt: -1 });
    console.log(`Total Emergency Audit Events logged for Sarah: ${allEvents.length}`);
    allEvents.forEach((ev, idx) => {
      console.log(
        `${idx + 1}. [${ev.createdAt.toISOString()}] Trigger: ${ev.triggerType} | Risk: ${ev.riskLevel} | Status: ${ev.status}`
      );
    });

    console.log('\nðŸ”Œ Disconnecting from MongoDB...');
    await mongoose.disconnect();
    console.log('âœ… Emergency Response System Simulation Completed Successfully.');
  } catch (error) {
    console.error('âŒ Error during emergency simulation:', error);
    try { await mongoose.disconnect(); } catch {}
  }
}

simulate();
