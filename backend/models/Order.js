import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  pizzaId: { type: String },
  name: { type: String, required: true },
  isCustom: { type: Boolean, default: false },
  base: { type: String },
  sauce: { type: String },
  cheese: { type: String },
  veggies: [{ type: String }],
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true }
}, { _id: false });

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  id: { type: String },
  orderNumber: { 
    type: String, 
    required: true, 
    unique: true, 
    default: () => `SLZ-${Math.floor(100000 + Math.random() * 900000)}` 
  },
  user: { type: mongoose.Schema.Types.Mixed, required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  paymentStatus: { 
    type: String, 
    enum: ['pending', 'paid', 'failed'], 
    default: 'pending' 
  },
  paymentMethod: { type: String, default: 'razorpay' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  orderStatus: { 
    type: String, 
    enum: ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'],
    default: 'Order Received'
  },
  deliveryAddress: { type: String, required: true },
  phone: { type: String, required: true },
  statusHistory: [statusHistorySchema]
}, { timestamps: true });

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;
