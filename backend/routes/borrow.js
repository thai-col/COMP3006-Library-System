const router = require('express').Router();
const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const auth = require('../middleware/Auth');

// Borrow a book
router.post('/:bookId', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book || book.availableCopies < 1) return res.status(400).json({ msg: 'Book not available' });

    book.availableCopies -= 1;
    await book.save();

    const borrow = new Borrow({
      userId: req.user.userId,
      bookId: req.params.bookId
    });
    await borrow.save();

    res.json(borrow);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Return a book
router.post('/return/:borrowId', auth, async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.borrowId);
    if (!borrow) return res.status(404).json({ msg: 'Record not found' });

    borrow.returned = true;
    borrow.returnDate = Date.now();
    await borrow.save();

    const book = await Book.findById(borrow.bookId);
    book.availableCopies += 1;
    await book.save();

    res.json(borrow);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

module.exports = router;