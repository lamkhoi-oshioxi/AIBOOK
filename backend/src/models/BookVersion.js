// BookVersion model: lưu lịch sử các phiên bản của sách
const mongoose = require('mongoose');

const bookVersionSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  version: { type: Number, required: true }, // Số phiên bản (1, 2, 3...)
  title: { type: String, required: true },
  content: { type: Object, required: true }, // Editor.js JSON
  createdAt: { type: Date, default: Date.now },
  note: { type: String, default: '' } // Ghi chú về phiên bản này
});

// Index để query nhanh
bookVersionSchema.index({ bookId: 1, version: -1 });

module.exports = mongoose.model('BookVersion', bookVersionSchema);
