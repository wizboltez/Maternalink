import mongoose from 'mongoose';
import { initDatabaseModels } from '../../../database/models';

export const {
  User,
  PregnancyProfile,
  GuidanceRule,
  Device,
  CalibrationSession,
  MonitoringSession,
  ContractionReading,
  EmergencyContacts,
  EmergencyAlert,
  EmergencySettings,
  EmergencyEvent,
  HealthSyncBatch,
} = initDatabaseModels(mongoose);

export type * from '../../../database/models';
export { mongoose };
