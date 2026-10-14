import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Linking,
  ActivityIndicator,
} from 'react-native';
import Theme from '../../../core/theme/theme';
import { Heading, Subheading, BodyText, Caption } from '../../../core/components/Typography';
import { Card } from '../../../core/components/Card';
import { useAuth } from '../../../core/context/AuthContext';
import { emergencyService, EmergencyEvent, EmergencyContact } from '../services/emergencyService';
import { EmergencyCallService } from '../services/emergencyCallService';

export const ActiveEmergencyScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { user } = useAuth();
  const initialEvent = route?.params?.event as EmergencyEvent | undefined;

  const [activeEvent, setActiveEvent] = useState<EmergencyEvent | null>(initialEvent || null);
  const [primaryContact, setPrimaryContact] = useState<EmergencyContact | null>(null);
  const [isLoading, setIsLoading] = useState(!initialEvent);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    loadActiveEmergencyAndContacts();
    const interval = setInterval(loadActiveEmergencyAndContacts, 5000); // Polling state updates
    return () => clearInterval(interval);
  }, []);

  const loadActiveEmergencyAndContacts = async () => {
    if (!user?.id) return;
    try {
      const [activeRes, contactsRes] = await Promise.all([
        emergencyService.getActiveEmergency(user.id),
        emergencyService.getContacts().catch(() => []),
      ]);

      if (activeRes.active && activeRes.event) {
        setActiveEvent(activeRes.event);
      } else if (!initialEvent) {
        setActiveEvent(null);
      }

      if (contactsRes && contactsRes.length > 0) {
        const sorted = [...contactsRes].sort((a, b) => a.priority - b.priority);
        setPrimaryContact(sorted[0]);
      }
    } catch (err) {
      console.error('Failed to load active emergency details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!activeEvent?._id) {
      navigation.goBack();
      return;
    }
    setIsCancelling(true);
    try {
      await emergencyService.cancelEmergency(activeEvent._id, 'Patient confirmed safe in mobile app.');
      setShowCancelModal(false);
      Alert.alert('Emergency Dismissed', 'Your emergency alert has been cancelled and resolved.');
      navigation.navigate('MainTabs');
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to cancel emergency event.');
    } finally {
      setIsCancelling(false);
    }
  };

  const openGoogleMaps = () => {
    if (activeEvent?.latitude && activeEvent?.longitude) {
      const url = `https://www.google.com/maps?q=${activeEvent.latitude},${activeEvent.longitude}`;
      Linking.openURL(url).catch(() => Alert.alert('Error', 'Unable to open Google Maps.'));
    } else {
      Alert.alert('Location Unavailable', 'GPS location snapshot was not captured for this event.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Theme.colors.danger} />
        <BodyText style={{ marginTop: 12 }}>Loading Active Emergency System State...</BodyText>
      </View>
    );
  }

  const isRed = !activeEvent || activeEvent.riskLevel === 'RED';
  const headerBgColor = isRed ? '#D32F2F' : activeEvent?.riskLevel === 'ORANGE' ? '#ED6C02' : '#0288D1';

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header Banner */}
      <View style={[styles.headerBanner, { backgroundColor: headerBgColor }]}>
        <Heading style={styles.headerTitle}>🚨 EMERGENCY MODE ACTIVE</Heading>
        <Subheading style={styles.headerSubtitle}>
          Trigger: {activeEvent?.triggerDetails || activeEvent?.triggerType || 'Manual SOS Activated'}
        </Subheading>
        <Caption style={styles.headerTime}>
          Timestamp: {activeEvent?.createdAt ? new Date(activeEvent.createdAt).toLocaleTimeString() : new Date().toLocaleTimeString()}
        </Caption>
      </View>

      <View style={styles.content}>
        {/* Status Dispatch Checklist Card */}
        <Card style={styles.card}>
          <Heading style={styles.cardTitle}>System Dispatch Status</Heading>
          <View style={styles.statusRow}>
            <BodyText style={styles.statusCheck}>
              {activeEvent?.latitude ? '✓' : '⏳'} Location: {activeEvent?.latitude ? 'GPS Detected' : 'Acquiring GPS'}
            </BodyText>
          </View>
          <View style={styles.statusRow}>
            <BodyText style={styles.statusCheck}>
              {activeEvent?.emergencyContactsNotified ? '✓' : '⏳'} Emergency Contacts Notified
            </BodyText>
          </View>
          <View style={styles.statusRow}>
            <BodyText style={styles.statusCheck}>
              {activeEvent?.callsInitiated ? '✓' : '⏳'} Priority Contact Call Dispatched
            </BodyText>
          </View>
          <View style={styles.statusRow}>
            <BodyText style={styles.statusCheck}>
              {activeEvent?.emergencyServiceStatus === 'pending' || activeEvent?.emergencyServiceStatus === 'dispatched'
                ? '✓'
                : '⏳'}{' '}
              Emergency Services Connection Protocol
            </BodyText>
          </View>
        </Card>

        {/* Patient Vitals Card */}
        <Card style={styles.card}>
          <Heading style={styles.cardTitle}>Patient Biometric Snapshot</Heading>
          <BodyText style={styles.infoRow}>👤 Patient Name: {user?.name || 'Maternal Patient'}</BodyText>
          {activeEvent?.heartRate ? (
            <BodyText style={styles.infoRow}>❤️ Heart Rate: {activeEvent.heartRate} BPM</BodyText>
          ) : null}
          {activeEvent?.spo2 ? (
            <BodyText style={styles.infoRow}>🫁 SpO2 Saturation: {activeEvent.spo2}%</BodyText>
          ) : null}
          {activeEvent?.temperature ? (
            <BodyText style={styles.infoRow}>🌡 Body Temp: {activeEvent.temperature}°C</BodyText>
          ) : null}
          {activeEvent?.stressScore ? (
            <BodyText style={styles.infoRow}>🧠 Stress Index: {activeEvent.stressScore}/100</BodyText>
          ) : null}
          {activeEvent?.contractionStatus ? (
            <BodyText style={styles.infoRow}>⏱ Contraction Status: {activeEvent.contractionStatus}</BodyText>
          ) : null}

          {activeEvent?.latitude && activeEvent?.longitude ? (
            <TouchableOpacity style={styles.mapsButton} onPress={openGoogleMaps}>
              <BodyText style={styles.mapsButtonText}>📍 Open Location in Google Maps</BodyText>
            </TouchableOpacity>
          ) : null}
        </Card>

        {/* Emergency Action Buttons */}
        <Card style={styles.card}>
          <Heading style={styles.cardTitle}>Direct Emergency Actions</Heading>

          {primaryContact ? (
            <TouchableOpacity
              style={styles.callButton}
              onPress={() => EmergencyCallService.makePhoneCall(primaryContact.phone, primaryContact.name)}
            >
              <BodyText style={styles.callButtonText}>
                📞 Call Priority Contact ({primaryContact.name})
              </BodyText>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={styles.callAmbulanceButton}
            onPress={() => EmergencyCallService.callEmergencyServices('108')}
          >
            <BodyText style={styles.callAmbulanceButtonText}>🚑 Call Emergency Services (108 / 112)</BodyText>
          </TouchableOpacity>
        </Card>

        {/* Cancel Button */}
        <TouchableOpacity style={styles.cancelButton} onPress={() => setShowCancelModal(true)}>
          <BodyText style={styles.cancelButtonText}>CANCEL / I'M SAFE</BodyText>
        </TouchableOpacity>
      </View>

      {/* Deliberate Confirmation Modal */}
      <Modal visible={showCancelModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Heading style={styles.modalTitle}>Confirm Emergency Cancellation</Heading>
            <BodyText style={styles.modalMessage}>
              Are you sure you want to cancel emergency mode? Only confirm if you are completely safe and do not require medical help.
            </BodyText>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalKeepButton} onPress={() => setShowCancelModal(false)}>
                <BodyText style={styles.modalKeepText}>KEEP EMERGENCY ACTIVE</BodyText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmDismissButton}
                onPress={handleConfirmCancel}
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <BodyText style={styles.modalConfirmDismissText}>YES, I AM SAFE</BodyText>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBanner: {
    padding: 24,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    color: '#FFE0E0',
    fontSize: 16,
    marginTop: 6,
    textAlign: 'center',
  },
  headerTime: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  content: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    padding: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: Theme.colors.text,
  },
  statusRow: {
    marginBottom: 8,
  },
  statusCheck: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2E7D32',
  },
  infoRow: {
    fontSize: 15,
    marginBottom: 6,
    color: Theme.colors.text,
  },
  mapsButton: {
    marginTop: 12,
    backgroundColor: '#E8F0FE',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  mapsButtonText: {
    color: '#1A73E8',
    fontWeight: 'bold',
  },
  callButton: {
    backgroundColor: '#2E7D32',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  callButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  callAmbulanceButton: {
    backgroundColor: '#C62828',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  callAmbulanceButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  cancelButton: {
    backgroundColor: '#616161',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 380,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 14,
    color: '#424242',
    marginBottom: 20,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'column',
    gap: 10,
  },
  modalKeepButton: {
    backgroundColor: '#D32F2F',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalKeepText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  modalConfirmDismissButton: {
    backgroundColor: '#E0E0E0',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalConfirmDismissText: {
    color: '#212121',
    fontWeight: 'bold',
  },
});

export default ActiveEmergencyScreen;
