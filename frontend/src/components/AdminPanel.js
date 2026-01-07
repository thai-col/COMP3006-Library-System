import React, { useState, useEffect } from 'react';
import { getAllBorrows, deleteBook, getBooks, updateBook, addBook } from '../services/api';

const AdminPanel = () => {
  const [borrows, setBorrows] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    totalCopies: 1
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    if (!isAdmin) return;
    fetchData();
  }, [isAdmin]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const booksData = await getBooks();
      const borrowsData = await getAllBorrows();
      setBooks(booksData);
      setBorrows(borrowsData);
    } catch (err) {
      console.log('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await addBook(bookForm);
      setBookForm({ title: '', author: '', totalCopies: 1 });
      setShowAddForm(false);
      fetchData();
    } catch (err) {
      console.log('Failed to add book');
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (window.confirm('Delete this book?')) {
      try {
        await deleteBook(bookId);
        fetchData();
      } catch (err) {
        console.log('Failed to delete book');
      }
    }
  };

  if (!isAdmin) {
    return (
      <div className="container">
        <div className="card">
          <h2>Access Denied</h2>
          <p>Admin only</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Admin Panel</h1>
        <p>Welcome {user.name}</p>
      </div>

      <div className="card">
        <h2>Books ({books.length})</h2>
        <button onClick={() => setShowAddForm(!showAddForm)} style={{ marginBottom: '20px' }}>
          {showAddForm ? 'Cancel' : 'Add New Book'}
        </button>

        {showAddForm && (
          <div style={{ marginBottom: '20px' }}>
            <h3>Add Book</h3>
            <form onSubmit={handleAddBook}>
              <input
                type="text"
                placeholder="Title"
                name="title"
                value={bookForm.title}
                onChange={(e) => setBookForm({...bookForm, title: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Author"
                name="author"
                value={bookForm.author}
                onChange={(e) => setBookForm({...bookForm, author: e.target.value})}
                required
              />
              <input
                type="number"
                placeholder="Copies"
                name="totalCopies"
                value={bookForm.totalCopies}
                onChange={(e) => setBookForm({...bookForm, totalCopies: e.target.value})}
                min="1"
                required
              />
              <button type="submit" className="green">Add Book</button>
            </form>
          </div>
        )}

        {books.length === 0 ? (
          <p>No books</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Available</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.availableCopies}</td>
                  <td>{book.totalCopies}</td>
                  <td>
                    <button className="red" onClick={() => handleDeleteBook(book._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Borrow Records ({borrows.length})</h2>
        {borrows.length === 0 ? (
          <p>No records</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Book</th>
                <th>Date</th>
                <th>Returned</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((borrow) => (
                <tr key={borrow._id}>
                  <td>{borrow.userId?.name || 'Unknown'}</td>
                  <td>{borrow.bookId?.title || 'Unknown'}</td>
                  <td>{new Date(borrow.borrowDate).toLocaleDateString()}</td>
                  <td>{borrow.returned ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;