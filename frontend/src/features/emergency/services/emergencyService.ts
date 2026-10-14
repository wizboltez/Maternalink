import { apiClient } from '../../contraction-monitoring/api/contractionApi';

export interface EmergencyContact {
  _id?: string;
  name: string;
  relation: string;
  phone: string;
  whatsapp: string;
  priority: number;
}

export interface EmergencySettings {
  _id?: string;
  userId: string;
  whatsappAlertsEnabled: boolean;
  pushNotificationsEnabled: boolean;
  autoAlertsEnabled: boolean;
  sosButtonEnabled: boolean;
}

export interface EmergencyAlert {
  _id: string;
  userId: string;
  triggerType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  sensorSnapshot: Record<string, any>;
  createdAt: string;
  status: 'active' | 'resolved';
  notificationsSent: {
    push: boolean;
    whatsapp: boolean;
  };
}

export interface EmergencyEvent {
  _id: string;
  userId: string;
  triggerType: string;
  riskLevel: 'YELLOW' | 'ORANGE' | 'RED';
  triggerDetails: string;
  heartRate?: number;
  spo2?: number;
  temperature?: number;
  stressScore?: number;
  contractionStatus?: string;
  fallDetected?: boolean;
  latitude?: number;
  longitude?: number;
  locationTimestamp?: string;
  emergencyContactsNotified: boolean;
  callsInitiated: boolean;
  emergencyServiceStatus: 'none' | 'pending' | 'dispatched' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  status: 'active' | 'resolved' | 'cancelled';
}

export const emergencyService = {
  // --- Contacts ---
  getContacts: async (): Promise<EmergencyContact[]> => {
    const res = await apiClient.get<EmergencyContact[]>('/emergency/contacts');
    return res.data;
  },

  addContact: async (contact: Omit<EmergencyContact, '_id'>): Promise<EmergencyContact[]> => {
    const res = await apiClient.post<EmergencyContact[]>('/emergency/contacts', contact);
    return res.data;
  },

  updateContact: async (contactId: string, contact: Partial<EmergencyContact>): Promise<EmergencyContact[]> => {
    const res = await apiClient.put<EmergencyContact[]>(`/emergency/contacts/${contactId}`, contact);
    return res.data;
  },

  deleteContact: async (contactId: string): Promise<EmergencyContact[]> => {
    const res = await apiClient.delete<EmergencyContact[]>(`/emergency/contacts/${contactId}`);
    return res.data;
  },

  // --- Settings ---
  getSettings: async (): Promise<EmergencySettings> => {
    const res = await apiClient.get<EmergencySettings>('/emergency/settings');
    return res.data;
  },

  updateSettings: async (settings: Partial<EmergencySettings>): Promise<EmergencySettings> => {
    const res = await apiClient.put<EmergencySettings>('/emergency/settings', settings);
    return res.data;
  },

  // --- Active Emergency Session ---
  getActiveEmergency: async (userId: string): Promise<{ active: boolean; event: EmergencyEvent | null }> => {
    const res = await apiClient.get<{ active: boolean; event: EmergencyEvent | null }>(`/emergency/active/${userId}`);
    return res.data;
  },

  cancelEmergency: async (eventId: string, reason?: string): Promise<{ message: string; event: EmergencyEvent }> => {
    const res = await apiClient.post<{ message: string; event: EmergencyEvent }>(`/emergency/cancel/${eventId}`, { reason });
    return res.data;
  },

  resolveEmergency: async (eventId: string): Promise<{ message: string; event: EmergencyEvent }> => {
    const res = await apiClient.post<{ message: string; event: EmergencyEvent }>(`/emergency/resolve/${eventId}`);
    return res.data;
  },

  // --- History ---
  getAlertHistory: async (userId: string): Promise<EmergencyEvent[]> => {
    const res = await apiClient.get<EmergencyEvent[]>(`/emergency/history/${userId}`);
    return res.data;
  },

  // --- SOS Manual Trigger ---
  triggerManualSos: async (payload: {
    userId: string;
    deviceId?: string;
    latitude?: number;
    longitude?: number;
  }): Promise<any> => {
    const res = await apiClient.post('/emergency/sos', {
      ...payload,
      deviceId: payload.deviceId || 'BELT-SW-001',
      timestamp: new Date().toISOString(),
    });
    return res.data;
  },

  // --- Auto Trigger Simulation ---
  triggerAutoSimulation: async (payload: {
    userId: string;
    triggerType?: string;
    sensorData?: {
      maternalHeartRate?: number;
      fetalHeartRate?: number;
      spO2?: number;
      temperature?: number;
      stressLevel?: number;
      contractionIntensity?: number;
      contractionFrequency?: number;
      fallDetected?: boolean;
      inactivitySeconds?: number;
    };
    location?: {
      latitude: number;
      longitude: number;
      isLastKnown?: boolean;
    };
  }): Promise<any> => {
    const res = await apiClient.post('/emergency/auto', payload);
    return res.data;
  },
};

export default emergencyService;
