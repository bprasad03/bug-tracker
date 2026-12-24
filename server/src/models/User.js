import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

export const ROLES = ['admin', 'developer', 'reporter'];
const HASH_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true },
    email: { type: String, trim: true, lowercase: true, required: true, unique: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true, default: 'reporter' },
    isActive: { type: Boolean, required: true, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, json) {
        // "select: false" does not cover a user that was just created.
        delete json.password;
        delete json.__v;
        return json;
      },
    },
  },
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, HASH_ROUNDS);
  }
});

export const User = mongoose.model('User', userSchema);
