import mongoose from 'mongoose';

const pizzaSchema = new mongoose.Schema({
  _id: { type: String, default: () => new mongoose.Types.ObjectId().toString() },
  id: { type: String },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, default: 'Veg' },
  image: { type: String, default: '' },
  ingredients: [{ type: String }],
  base: { type: String, required: true },
  sauce: { type: String, required: true },
  cheese: { type: String, required: true },
  veggies: [{ type: String }],
  rating: { type: Number, default: 4.8 },
  isPopular: { type: Boolean, default: false }
}, { timestamps: true });

const Pizza = mongoose.models.Pizza || mongoose.model('Pizza', pizzaSchema);
export default Pizza;
