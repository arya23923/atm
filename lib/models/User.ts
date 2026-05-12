import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  accountNumber: { type: String, required: true, unique: true },
  accountHolder: { type: String, required: true },
  pin: { type: String, required: true }, // Hashed PIN
  balance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.User || mongoose.model('User', UserSchema);