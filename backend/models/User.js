const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: false, select: false },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  googleId: { type: String, default: '', sparse: true, index: true },
  avatar: { type: String, default: '' },
  tokenVersion: { type: Number, default: 0 },
  profile: {
    fullName: { type: String, default: '' },
    targetRole: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    website: { type: String, default: '' },
    bio: { type: String, default: '' },
    byokApiKey: { type: String, default: '' },
    preferredProvider: { type: String, default: 'openai' },
  },
  createdAt: { type: Date, default: Date.now },
});

userSchema.set('toJSON', {
  transform(_doc, record) {
    record.id = record._id.toString();
    delete record._id;
    delete record.__v;
    delete record.passwordHash;
    delete record.tokenVersion;
    if (record.profile && record.profile.byokApiKey) {
      const key = record.profile.byokApiKey;
      record.profile.byokApiKey = key.length > 8 ? `${key.slice(0, 4)}...${key.slice(-4)}` : '••••';
      record.profile.hasCustomApiKey = true;
    }
    return record;
  },
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

module.exports = User;
