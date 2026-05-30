const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  enrollmentNo: { type: String, required: true, unique: true },
  course: { type: String, required: true },
  year: { type: Number, required: true },
  address: { type: String },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  status: { type: String, default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);