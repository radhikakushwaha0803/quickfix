const mongoose = require('mongoose');

const CATEGORIES = [
  'Electrician',
  'Plumbing',
  'AC Repair',
  'Home Cleaning',
  'Carpentry',
  'Painting',
  'Appliance Repair',
  'Pest Control',
];

const serviceSchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: [true, 'Title is required'], trim: true },
    category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
    description: { type: String, trim: true },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    area: { type: String, required: [true, 'Service area is required'], trim: true },
    isActive: { type: Boolean, default: true },

    // Updated automatically whenever a review is added
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

serviceSchema.index({ title: 'text', description: 'text' });

const Service = mongoose.model('Service', serviceSchema);
Service.CATEGORIES = CATEGORIES;
module.exports = Service;
