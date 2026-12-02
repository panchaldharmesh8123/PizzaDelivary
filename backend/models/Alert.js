import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  id: { type: String },
  items: [{
    id: String,
    name: String,
    category: String,
    stock: Number,
    threshold: Number
  }],
  recipient: { type: String, required: true },
  emailStatus: { type: String, default: 'sent' },
  message: { type: String },
  sentAt: { type: Date, default: Date.now }
}, { timestamps: true });

const Alert = mongoose.models.Alert || mongoose.model('Alert', alertSchema);
export default Alert;
