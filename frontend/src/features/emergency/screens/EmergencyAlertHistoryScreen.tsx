import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import Theme from '../../../core/theme/theme';
import { Heading, Subheading, BodyText, Caption } from '../../../core/components/Typography';
import { Card } from '../../../core/components/Card';
import { useAuth } from '../../../core/context/AuthContext';
import { emergencyService, EmergencyEvent } from '../services/emergencyService';

export const EmergencyAlertHistoryScreen: React.FC = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<EmergencyEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const data = await emergencyService.getAlertHistory(user.id);
      setAlerts(data);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to load emergency history logs.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskStyle = (riskLevel?: string) => {
    switch (riskLevel) {
      case 'RED':
        return { color: Theme.colors.danger, bg: Theme.colors.danger + '18', label: 'RED — EMERGENCY' };
      case 'ORANGE':
        return { color: Theme.colors.warning, bg: Theme.colors.warning + '18', label: 'ORANGE — ALERT' };
      case 'YELLOW':
      default:
        return { color: Theme.colors.info, bg: Theme.colors.info + '18', label: 'YELLOW — MONITOR' };
    }
  };

  const formatTriggerLabel = (type: string) => {
    return type.replace(/_/g, ' ');
  };

  if (isLoading && alerts.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
        <BodyText style={styles.loadingText}>Fetching emergency logs...</BodyText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Heading style={styles.title}>Emergency History</Heading>
        <BodyText style={styles.subtitle}>Audit trail of emergency incidents and biometric telemetry</BodyText>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {alerts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Subheading style={styles.emptyIcon}>🛡️</Subheading>
            <Subheading style={styles.emptyTitle}>All Vitals Clear</Subheading>
            <Caption style={styles.emptyText}>
              No emergency incidents logged. Your belt telemetry and maternal health status are normal.
            </Caption>
          </Card>
        ) : (
          alerts.map((alert) => {
            const risk = getRiskStyle(alert.riskLevel);
            const formattedDate = new Date(alert.createdAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <Card key={alert._id} style={styles.alertCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.titleCol}>
                    <Subheading style={styles.alertTitle}>
                      {formatTriggerLabel(alert.triggerType)}
                    </Subheading>
                    <Caption style={styles.alertTime}>{formattedDate} • Status: {alert.status.toUpperCase()}</Caption>
                  </View>
                  <View style={[styles.badge, { backgroundColor: risk.bg }]}>
                    <Caption style={{ color: risk.color, fontWeight: 'bold', fontSize: 10 }}>
                      {risk.label}
                    </Caption>
                  </View>
                </View>

                <BodyText style={styles.alertMessage}>{alert.triggerDetails}</BodyText>

                {/* Dispatch Status */}
                <View style={styles.deliveryRow}>
                  <Caption style={styles.deliveryTitle}>Status:</Caption>
                  <Caption style={alert.emergencyContactsNotified ? styles.activeStatus : styles.inactiveStatus}>
                    {alert.emergencyContactsNotified ? '✅ Contacts Notified' : 'ℹ️ Contacts Not Notified'}
                  </Caption>
                  <Caption style={[alert.callsInitiated ? styles.activeStatus : styles.inactiveStatus, { marginLeft: 8 }]}>
                    {alert.callsInitiated ? '📞 Call Initiated' : '📞 No Direct Call'}
                  </Caption>
                </View>

                {/* Vitals Summary if available */}
                {(alert.heartRate || alert.spo2 || alert.temperature || alert.stressScore) && (
                  <View style={styles.vitalsRow}>
                    {alert.heartRate ? <Caption style={styles.vitalText}>❤️ {alert.heartRate} BPM</Caption> : null}
                    {alert.spo2 ? <Caption style={styles.vitalText}>🫁 {alert.spo2}% SpO2</Caption> : null}
                    {alert.temperature ? <Caption style={styles.vitalText}>🌡 {alert.temperature}°C</Caption> : null}
                    {alert.stressScore ? <Caption style={styles.vitalText}>🧠 {alert.stressScore}/100 Stress</Caption> : null}
                  </View>
                )}
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.sm,
  },
  title: {
    fontSize: Theme.typography.sizes.xl,
    color: Theme.colors.primaryDark,
  },
  subtitle: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.sizes.sm,
  },
  scroll: {
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxl,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Theme.spacing.sm,
    color: Theme.colors.textSecondary,
  },
  emptyCard: {
    alignItems: 'center',
    padding: Theme.spacing.xl,
    marginTop: Theme.spacing.lg,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: Theme.spacing.sm,
  },
  emptyTitle: {
    fontWeight: Theme.typography.weights.bold,
    marginBottom: Theme.spacing.xs,
  },
  emptyText: {
    textAlign: 'center',
    color: Theme.colors.textSecondary,
  },
  alertCard: {
    marginBottom: Theme.spacing.md,
    padding: Theme.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Theme.spacing.xs,
  },
  titleCol: {
    flex: 1,
    marginRight: Theme.spacing.sm,
  },
  alertTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: Theme.typography.weights.bold,
    textTransform: 'capitalize',
  },
  alertTime: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.sizes.xs,
  },
  badge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: Theme.borders.radius.sm,
  },
  alertMessage: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.text,
    marginVertical: Theme.spacing.xs,
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Theme.spacing.xs,
  },
  deliveryTitle: {
    marginRight: Theme.spacing.xs,
    fontWeight: 'bold',
  },
  activeStatus: {
    color: Theme.colors.success,
    fontWeight: 'bold',
  },
  inactiveStatus: {
    color: Theme.colors.textSecondary,
  },
  vitalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.divider,
  },
  vitalText: {
    fontWeight: 'bold',
    color: Theme.colors.text,
  },
});

export default EmergencyAlertHistoryScreen;
