import { Linking, Alert, Platform } from 'react-native';

export class EmergencyCallService {
  /**
   * Initiates phone call via device's native phone dialer.
   * Works smoothly on Expo / React Native without ejected native code.
   */
  public static async makePhoneCall(phoneNumber: string, recipientLabel: string = 'Emergency Contact'): Promise<boolean> {
    const sanitizedNumber = phoneNumber.replace(/[^+\d]/g, '');
    if (!sanitizedNumber) {
      Alert.alert('Invalid Number', `The phone number for ${recipientLabel} is invalid.`);
      return false;
    }

    const telUrl = `tel:${sanitizedNumber}`;

    try {
      const supported = await Linking.canOpenURL(telUrl);
      if (supported || Platform.OS === 'android') {
        await Linking.openURL(telUrl);
        return true;
      } else {
        Alert.alert(
          'Call Unavailable',
          `Direct calls are not supported on this device. Please manually call ${recipientLabel} at ${sanitizedNumber}.`
        );
        return false;
      }
    } catch (err) {
      console.error(`❌ [EmergencyCallService] Failed to open phone dialer:`, err);
      Alert.alert(
        'Call Error',
        `Unable to launch phone dialer. Please dial ${sanitizedNumber} directly.`
      );
      return false;
    }
  }

  /**
   * Call default emergency services (e.g. 108 / 112 / 911)
   */
  public static async callEmergencyServices(emergencyNumber: string = '108'): Promise<boolean> {
    return await this.makePhoneCall(emergencyNumber, `Emergency Services (${emergencyNumber})`);
  }
}

export default EmergencyCallService;
