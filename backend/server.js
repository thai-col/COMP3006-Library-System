const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const socketio = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = socketio(server, { cors: { origin: '*' } });

const PORT = 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/library_db';
const JWT_SECRET = process.env.JWT_SECRET || 'library_system_secret_2024';

app.use(cors());
app.use(express.json());

//mongo connection
console.log('Connecting to MongoDB...');

mongoose.connect(MONGODB_URI)
.then(() => {
  console.log('Connected');
  autoCreateAdmin();
})
.catch(err => {
  console.log(err.message);
});

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: 'user' }
});
const User = mongoose.model('User', UserSchema);

const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  isbn: { type: String, default: '' },
  availableCopies: { type: Number, default: 1 },
  totalCopies: { type: Number, default: 1 }
});
const Book = mongoose.model('Book', BookSchema);

const BorrowSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  borrowDate: { type: Date, default: Date.now },
  returnDate: { type: Date },
  returned: { type: Boolean, default: false }
});
const Borrow = mongoose.model('Borrow', BorrowSchema);

const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ msg: 'No token, access denied' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

const admin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ msg: 'Access denied. Admin only.' });
  }
  next();
};

//register user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: 'User already exists' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    user = new User({
      name,
      email,
      password: hashedPassword
    });
    
    await user.save();
    
    const payload = {
      userId: user._id,
      role: user.role
    };
    
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    const payload = {
      userId: user._id,
      role: user.role
    };
    
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//get current user
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//get all users (admin only)
app.get('/api/users', [auth, admin], async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//get all books
app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//create book (admin only)
app.post('/api/books', [auth, admin], async (req, res) => {
  try {
    const { title, author, isbn, totalCopies } = req.body;
    
    const newBook = new Book({
      title,
      author,
      isbn: isbn || '',
      totalCopies: totalCopies || 1,
      availableCopies: totalCopies || 1
    });
    
    const book = await newBook.save();
    
    io.emit('newBook', book);
    
    res.json(book);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//delete book (admin only)
app.delete('/api/books/:id', [auth, admin], async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ msg: 'Book not found' });
    }
    
    await Book.findByIdAndDelete(req.params.id);
    
    io.emit('bookDeleted', { id: req.params.id });
    
    res.json({ msg: 'Book removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//borrow a book
app.post('/api/borrow/:bookId', auth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({ msg: 'Book not found' });
    }
    
    if (book.availableCopies < 1) {
      return res.status(400).json({ msg: 'No copies available' });
    }
    
    const existingBorrow = await Borrow.findOne({
      userId: req.user.userId,
      bookId: req.params.bookId,
      returned: false
    });
    
    if (existingBorrow) {
      return res.status(400).json({ msg: 'You already borrowed this book' });
    }
    
    const borrow = new Borrow({
      userId: req.user.userId,
      bookId: req.params.bookId
    });
    
    await borrow.save();
    
    book.availableCopies -= 1;
    await book.save();
    
    io.emit('bookBorrowed', {
      bookId: book._id,
      availableCopies: book.availableCopies,
      userId: req.user.userId
    });
    
    res.json({
      msg: 'Book borrowed successfully',
      borrow: {
        id: borrow._id,
        bookId: borrow.bookId,
        borrowDate: borrow.borrowDate
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//return a book
app.post('/api/return/:borrowId', auth, async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.borrowId);
    if (!borrow) {
      return res.status(404).json({ msg: 'Borrow record not found' });
    }
    
    if (borrow.userId.toString() !== req.user.userId) {
      return res.status(403).json({ msg: 'Not authorized to return this book' });
    }
    
    if (borrow.returned) {
      return res.status(400).json({ msg: 'Book already returned' });
    }
    
    borrow.returned = true;
    borrow.returnDate = new Date();
    await borrow.save();
    
    const book = await Book.findById(borrow.bookId);
    if (book) {
      book.availableCopies += 1;
      await book.save();
      
      io.emit('bookReturned', {
        bookId: book._id,
        availableCopies: book.availableCopies
      });
    }
    
    res.json({
      msg: 'Book returned successfully',
      borrow
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//get user's borrowed books
app.get('/api/my-books', auth, async (req, res) => {
  try {
    const borrows = await Borrow.find({ userId: req.user.userId, returned: false })
      .populate('bookId', 'title author')
      .sort({ borrowDate: -1 });
    
    res.json(borrows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//get all borrows (admin only)
app.get('/api/borrows', [auth, admin], async (req, res) => {
  try {
    const borrows = await Borrow.find()
      .populate('userId', 'name email')
      .populate('bookId', 'title author')
      .sort({ borrowDate: -1 });
    
    res.json(borrows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

//websockets
io.on('connection', (socket) => {
  console.log('New client connected');
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

app.use((req, res) => {
  res.status(404).json({ msg: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`running on http://localhost:${PORT}`);
});