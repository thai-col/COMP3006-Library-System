const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  isbn: String,
  availableCopies: { type: Number, default: 1 },
  totalCopies: Number
});

module.exports = mongoose.model('Book', BookSchema);