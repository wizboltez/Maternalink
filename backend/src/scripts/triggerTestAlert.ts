import mongoose from 'mongoose';
import { env } from '../config/env';
import { User, EmergencyContacts } from '../config/database';
import { EmergencyService } from '../services/EmergencyService';

async function main() {
  try {
    console.log('ðŸ”Œ Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('âœ… Connected.');

    // Find the latest user who has configured emergency contacts
    const contactsDoc = await EmergencyContacts.findOne({}).sort({ updatedAt: -1 });
    if (!contactsDoc || contactsDoc.contacts.length === 0) {
      console.log('âŒ No user has configured emergency contacts yet. Please add a contact in the React Native app first!');
      await mongoose.disconnect();
      return;
    }

    const user = await User.findById(contactsDoc.userId);
    if (!user) {
      console.log(`âŒ User associated with contact list not found (ID: ${contactsDoc.userId})`);
      await mongoose.disconnect();
      return;
    }

    console.log(`ðŸŽ¯ Found User: ${user.name} (ID: ${user._id})`);
    console.log(`ðŸ“ž Configured contacts count: ${contactsDoc.contacts.length}`);
    contactsDoc.contacts.forEach((c, idx) => {
      console.log(`  ${idx + 1}. ${c.name} (WhatsApp: ${c.whatsapp})`);
    });

    console.log('\nðŸš¨ Triggering test SOS Alert...');
    const result = await EmergencyService.processAlert({
      userId: user._id.toString(),
      triggerType: 'SOS_BUTTON',
      sensorSnapshot: { deviceId: 'test_maternal_belt_123', batteryLevel: 99 },
      location: { latitude: 37.7749, longitude: -122.4194 },
    });

    console.log('\nðŸ“Š Trigger Results:');
    console.log(`  Alert Saved ID: ${result.alert._id}`);
    console.log(`  WhatsApp Delivered: ${result.whatsappSent ? 'âœ… YES' : 'âŒ NO'}`);
    console.log(`  Push Delivered: ${result.pushSent ? 'âœ… YES' : 'âŒ NO'}`);

    await mongoose.disconnect();
  } catch (error) {
    console.error('âŒ Error triggering test alert:', error);
    try { await mongoose.disconnect(); } catch {}
  }
}

main();
