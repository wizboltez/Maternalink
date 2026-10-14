import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, ActivityIndicator, Alert, View } from 'react-native';
import Theme from '../theme/theme';
import { BodyText } from './Typography';
import { useAuth } from '../context/AuthContext';
import { emergencyService } from '../../features/emergency/services/emergencyService';
import { EmergencyCallService } from '../../features/emergency/services/emergencyCallService';
import { LocationService } from '../services/locationService';

export const SosButton: React.FC<{ navigation?: any; style?: any }> = ({ navigation, style }) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handlePress = () => {
    Alert.alert(
      '🚨 EMERGENCY SOS',
      'Are you sure you want to activate Emergency SOS? This will immediately notify your emergency contacts, dispatch your GPS location, and initiate priority calling.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'ACTIVATE NOW',
          style: 'destructive',
          onPress: async () => {
            if (!user?.id) {
              Alert.alert('Authentication Error', 'User session not found.');
              return;
            }
            setLoading(true);
            try {
              const location = await LocationService.getCurrentLocation();
              const result = await emergencyService.triggerManualSos({
                userId: user.id,
                latitude: location.latitude,
                longitude: location.longitude,
              });

              if (navigation) {
                navigation.navigate('ActiveEmergency', { event: result.event });
              } else {
                Alert.alert('🚨 SOS Activated', 'Emergency contacts have been notified with your current GPS location.');
              }

              // Automatically initiate priority phone call
              let phoneToCall = result?.callDetails?.dialerPayload?.phoneNumber;
              if (!phoneToCall) {
                try {
                  const contacts = await emergencyService.getContacts();
                  if (contacts && contacts.length > 0) {
                    const sorted = [...contacts].sort((a, b) => a.priority - b.priority);
                    phoneToCall = sorted[0]?.phone;
                  }
                } catch {
                  // ignore
                }
              }

              if (phoneToCall) {
                await EmergencyCallService.makePhoneCall(phoneToCall, 'Priority Contact');
              }
            } catch (err: any) {
              console.error('SOS activation error:', err);
              Alert.alert('SOS Trigger Failed', err?.response?.data?.error || 'Unable to connect to backend server.');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={handlePress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#FFF" />
      ) : (
        <BodyText style={styles.text}>🚨 EMERGENCY SOS</BodyText>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#D32F2F',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});

export default SosButton;
