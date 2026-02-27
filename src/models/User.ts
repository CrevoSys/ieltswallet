import { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, enum: ['Individual', 'Institute'], default: null },
  password: { type: String },
  onboardingData: {
    // Individual fields
    learningType: String,
    currentEducation: String,
    targetCountry: String,
    targetLearningLength: String,
    // Institute fields
    instituteName: String,
    // General
    completed: { type: Boolean, default: false }
  },
  credits: { type: Number, default: 5 },
  plan: { type: String, enum: ['Free', 'Pro', 'Institute'], default: 'Free' },
  renewalDate: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
});

const User = models.User || model('User', UserSchema);

export default User;
