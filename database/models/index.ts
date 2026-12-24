import type mongoose from 'mongoose';
import { createUserSchemas, IUser, IPregnancyProfile, IGuidanceRule } from '../schemas/userSchema';
import {
  createMonitoringSchemas,
  IDevice,
  ICalibrationSession,
  IMonitoringSession,
  IContractionReading,
} from '../schemas/monitoringSchema';
import {
  createEmergencySchemas,
  IEmergencyContact,
  IEmergencyContacts,
  IEmergencyAlert,
  IEmergencySettings,
  IEmergencyEvent,
} from '../schemas/emergencySchema';
import {
  createHealthSchemas,
  IHealthSyncReading,
  IHealthAlert,
  IHealthSummary,
  IHealthSyncBatch,
} from '../schemas/healthSchema';

export type {
  IUser,
  IPregnancyProfile,
  IGuidanceRule,
  IDevice,
  ICalibrationSession,
  IMonitoringSession,
  IContractionReading,
  IEmergencyContact,
  IEmergencyContacts,
  IEmergencyAlert,
  IEmergencySettings,
  IEmergencyEvent,
  IHealthSyncReading,
  IHealthAlert,
  IHealthSummary,
  IHealthSyncBatch,
};

function getOrCreateModel<T>(mongooseInstance: typeof mongoose, name: string, schema: mongoose.Schema<T>) {
  return (mongooseInstance.models[name] as mongoose.Model<T>) || mongooseInstance.model<T>(name, schema);
}

/**
 * Registers and returns all Mongoose models using the provided Mongoose instance.
 */
export function initDatabaseModels(mongooseInstance: typeof mongoose) {
  const { Schema } = mongooseInstance;

  const { UserSchema, PregnancyProfileSchema, GuidanceRuleSchema } = createUserSchemas(Schema);
  const { DeviceSchema, CalibrationSessionSchema, MonitoringSessionSchema, ContractionReadingSchema } =
    createMonitoringSchemas(Schema);
  const { EmergencyContactsSchema, EmergencyAlertSchema, EmergencySettingsSchema, EmergencyEventSchema } =
    createEmergencySchemas(Schema);
  const { HealthSyncBatchSchema } = createHealthSchemas(Schema);

  return {
    User: getOrCreateModel<IUser>(mongooseInstance, 'User', UserSchema),
    PregnancyProfile: getOrCreateModel<IPregnancyProfile>(mongooseInstance, 'PregnancyProfile', PregnancyProfileSchema),
    GuidanceRule: getOrCreateModel<IGuidanceRule>(mongooseInstance, 'GuidanceRule', GuidanceRuleSchema),
    Device: getOrCreateModel<IDevice>(mongooseInstance, 'Device', DeviceSchema),
    CalibrationSession: getOrCreateModel<ICalibrationSession>(
      mongooseInstance,
      'CalibrationSession',
      CalibrationSessionSchema
    ),
    MonitoringSession: getOrCreateModel<IMonitoringSession>(
      mongooseInstance,
      'MonitoringSession',
      MonitoringSessionSchema
    ),
    ContractionReading: getOrCreateModel<IContractionReading>(
      mongooseInstance,
      'ContractionReading',
      ContractionReadingSchema
    ),
    EmergencyContacts: getOrCreateModel<IEmergencyContacts>(
      mongooseInstance,
      'EmergencyContacts',
      EmergencyContactsSchema
    ),
    EmergencyAlert: getOrCreateModel<IEmergencyAlert>(mongooseInstance, 'EmergencyAlert', EmergencyAlertSchema),
    EmergencySettings: getOrCreateModel<IEmergencySettings>(
      mongooseInstance,
      'EmergencySettings',
      EmergencySettingsSchema
    ),
    EmergencyEvent: getOrCreateModel<IEmergencyEvent>(mongooseInstance, 'EmergencyEvent', EmergencyEventSchema),
    HealthSyncBatch: getOrCreateModel<IHealthSyncBatch>(mongooseInstance, 'HealthSyncBatch', HealthSyncBatchSchema),
  };
}
