import type mongoose from 'mongoose';
import type { Document, Schema as MongooseSchema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  passwordHash?: string;
  name: string;
  age: number;
  role: 'mother' | 'doctor' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface IPregnancyProfile extends Document {
  userId: mongoose.Types.ObjectId;
  pregnancyWeek: number;
  trimester: number;
  expectedDeliveryDate: Date;
  weight: number;
  bloodGroup: string;
  gestationalAgeWeeks: number;
  dueDate: Date;
  doctorName?: string;
  emergencyContact?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGuidanceRule extends Document {
  minWeek: number;
  maxWeek: number;
  nutritionTips: string[];
  hydrationTips: string[];
  exerciseTips: string[];
  medicalTests: string[];
  doctorVisits: string[];
  precautions: string[];
}

export function createUserSchemas(Schema: typeof MongooseSchema) {
  const UserSchema = new Schema<IUser>(
    {
      email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
      password: { type: String, required: true },
      name: { type: String, required: true, trim: true },
      age: { type: Number, required: true },
      role: { type: String, enum: ['mother', 'doctor', 'admin'], default: 'mother' },
    },
    { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
  );

  UserSchema.virtual('passwordHash')
    .get(function (this: IUser) {
      return this.password;
    })
    .set(function (this: IUser, val: string) {
      this.password = val;
    });

  const PregnancyProfileSchema = new Schema<IPregnancyProfile>(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
      pregnancyWeek: { type: Number, required: true, min: 0, max: 50 },
      trimester: { type: Number, required: true, min: 1, max: 3 },
      expectedDeliveryDate: { type: Date, required: true },
      weight: { type: Number, required: true },
      bloodGroup: { type: String, required: true, trim: true },
      gestationalAgeWeeks: { type: Number, default: 0 },
      dueDate: { type: Date, default: Date.now },
      doctorName: { type: String, default: 'Not specified', trim: true },
      emergencyContact: { type: String, default: 'Not specified', trim: true },
    },
    { timestamps: true }
  );

  const GuidanceRuleSchema = new Schema<IGuidanceRule>({
    minWeek: { type: Number, required: true, index: true },
    maxWeek: { type: Number, required: true, index: true },
    nutritionTips: [{ type: String, required: true }],
    hydrationTips: [{ type: String, required: true }],
    exerciseTips: [{ type: String, required: true }],
    medicalTests: [{ type: String, required: true }],
    doctorVisits: [{ type: String, required: true }],
    precautions: [{ type: String, required: true }],
  });

  return { UserSchema, PregnancyProfileSchema, GuidanceRuleSchema };
}
