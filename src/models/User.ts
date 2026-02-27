import { Schema, model, models } from 'mongoose';

const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true },
  role: { type: String, enum: ['Individual', 'Institute'], default: null },
  password: { type: String },
});

const User = models.User || model('User', UserSchema);

export default User;
