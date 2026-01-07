const router = require('express').Router();
const Book = require('../models/Book');
const auth = require('../middleware/Auth');

// Get all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Add book
router.post('/', auth, async (req, res) => {
  const { title, author, isbn, totalCopies } = req.body;
  try {
    const newBook = new Book({ title, author, isbn, totalCopies, availableCopies: totalCopies });
    await newBook.save();
    res.json(newBook);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Update book
router.put('/:id', auth, async (req, res) => {
  try {
    const updated = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Delete book
router.delete('/:id', auth, async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Book deleted' });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;