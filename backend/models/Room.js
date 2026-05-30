const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  floor: { type: Number, required: true },
  type: { type: String, required: true },
  capacity: { type: Number, required: true },
  currentOccupancy: { type: Number, default: 0 },
  rent: { type: Number, required: true },
  status: { type: String, default: 'available' }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);