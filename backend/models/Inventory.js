import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  id: { type: String },
  name: { type: String, required: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['base', 'sauce', 'cheese', 'veggie'] 
  },
  price: { type: Number, required: true, default: 0 },
  stock: { type: Number, required: true, default: 0 },
  threshold: { type: Number, required: true, default: 20 },
  color: { type: String, default: '#E2E8F0' },
  description: { type: String, default: '' },
  image: { type: String, default: '' }
}, { timestamps: true });

const Inventory = mongoose.models.Inventory || mongoose.model('Inventory', inventorySchema);
export default Inventory;
