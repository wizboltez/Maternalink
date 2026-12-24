import type mongoose from 'mongoose';
import type { Document, Schema as MongooseSchema } from 'mongoose';

export interface IEmergencyContact {
  name: string;
  relation: string;
  phone: string;
  whatsapp: string;
  priority: number;
}

export interface IEmergencyContacts extends Document {
  userId: mongoose.Types.ObjectId;
  contacts: IEmergencyContact[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IEmergencyAlert extends Document {
  userId: mongoose.Types.ObjectId;
  triggerType: 'SOS_BUTTON' | 'HIGH_STRESS' | 'HIGH_HEART_RATE' | 'STRONG_CONTRACTIONS' | 'ABNORMAL_FETAL_HEARTBEAT' | 'FALL_DETECTED' | 'MULTIPLE_RISK_FACTORS';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  sensorSnapshot: Record<string, any>;
  createdAt: Date;
  status: 'active' | 'resolved';
  notificationsSent: {
    push: boolean;
    whatsapp: boolean;
  };
}

export interface IEmergencySettings extends Document {
  userId: mongoose.Types.ObjectId;
  whatsappAlertsEnabled: boolean;
  pushNotificationsEnabled: boolean;
  autoAlertsEnabled: boolean;
  sosButtonEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEmergencyEvent extends Document {
  userId: mongoose.Types.ObjectId;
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
  locationTimestamp?: Date;
  emergencyContactsNotified: boolean;
  callsInitiated: boolean;
  emergencyServiceStatus: 'none' | 'pending' | 'dispatched' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  status: 'active' | 'resolved' | 'cancelled';
}

export function createEmergencySchemas(Schema: typeof MongooseSchema) {
  const EmergencyContactSchema = new Schema<IEmergencyContact>({
    name: { type: String, required: true, trim: true },
    relation: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, required: true, trim: true },
    priority: { type: Number, required: true, min: 1 },
  });

  const EmergencyContactsSchema = new Schema<IEmergencyContacts>(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
      contacts: [EmergencyContactSchema],
    },
    { timestamps: true, collection: 'emergencyContacts' }
  );

  const EmergencyAlertSchema = new Schema<IEmergencyAlert>(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      triggerType: {
        type: String,
        enum: [
          'SOS_BUTTON',
          'HIGH_STRESS',
          'HIGH_HEART_RATE',
          'STRONG_CONTRACTIONS',
          'ABNORMAL_FETAL_HEARTBEAT',
          'FALL_DETECTED',
          'MULTIPLE_RISK_FACTORS',
        ],
        required: true,
      },
      severity: {
        type: String,
        enum: ['low', 'medium', 'high', 'critical'],
        required: true,
        default: 'medium',
      },
      message: { type: String, required: true },
      sensorSnapshot: { type: Schema.Types.Mixed, default: {} },
      status: { type: String, enum: ['active', 'resolved'], default: 'active' },
      notificationsSent: {
        push: { type: Boolean, default: false },
        whatsapp: { type: Boolean, default: false },
      },
    },
    { timestamps: true, collection: 'emergencyAlerts' }
  );

  const EmergencySettingsSchema = new Schema<IEmergencySettings>(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
      whatsappAlertsEnabled: { type: Boolean, default: true },
      pushNotificationsEnabled: { type: Boolean, default: true },
      autoAlertsEnabled: { type: Boolean, default: true },
      sosButtonEnabled: { type: Boolean, default: true },
    },
    { timestamps: true, collection: 'emergencySettings' }
  );

  const EmergencyEventSchema = new Schema<IEmergencyEvent>(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      triggerType: { type: String, required: true },
      riskLevel: { type: String, enum: ['YELLOW', 'ORANGE', 'RED'], required: true },
      triggerDetails: { type: String, required: true },
      heartRate: { type: Number },
      spo2: { type: Number },
      temperature: { type: Number },
      stressScore: { type: Number },
      contractionStatus: { type: String },
      fallDetected: { type: Boolean, default: false },
      latitude: { type: Number },
      longitude: { type: Number },
      locationTimestamp: { type: Date },
      emergencyContactsNotified: { type: Boolean, default: false },
      callsInitiated: { type: Boolean, default: false },
      emergencyServiceStatus: {
        type: String,
        enum: ['none', 'pending', 'dispatched', 'completed', 'failed'],
        default: 'none',
      },
      resolvedAt: { type: Date },
      status: { type: String, enum: ['active', 'resolved', 'cancelled'], default: 'active', index: true },
    },
    { timestamps: true, collection: 'emergency_events' }
  );

  EmergencyEventSchema.index({ userId: 1, status: 1 });

  return {
    EmergencyContactsSchema,
    EmergencyAlertSchema,
    EmergencySettingsSchema,
    EmergencyEventSchema,
  };
}
