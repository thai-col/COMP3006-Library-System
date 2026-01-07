import React, { useState, useEffect } from 'react';
import { getAllBorrows, deleteBook, getBooks, updateBook, addBook, getUsers } from '../services/api';

const AdminPanel = () => {
  const [borrows, setBorrows] = useState([]);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    totalCopies: 1
  });
  const [editingBook, setEditingBook] = useState(null);
  const [editForm, setEditForm] = useState({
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
      const usersData = await getUsers();
      setBooks(booksData);
      setBorrows(borrowsData);
      setUsers(usersData);
    } catch (err) {
      console.log('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const totalBooks = books.reduce((sum, book) => sum + book.totalCopies, 0);
  const availableBooks = books.reduce((sum, book) => sum + book.availableCopies, 0);
  const borrowedBooks = totalBooks - availableBooks;
  const overdueBorrows = borrows.filter(borrow => {
    if (borrow.returned) return false;
    const borrowDate = new Date(borrow.borrowDate);
    const dueDate = new Date(borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    return dueDate < new Date();
  }).length;
  const activeBorrows = borrows.filter(borrow => !borrow.returned).length;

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

  const handleEditBook = async (e) => {
    e.preventDefault();
    try {
      await updateBook(editingBook._id, editForm);
      setEditingBook(null);
      setEditForm({ title: '', author: '', totalCopies: 1 });
      fetchData();
    } catch (err) {
      console.log('Failed to update book');
    }
  };

  const startEdit = (book) => {
    setEditingBook(book);
    setEditForm({
      title: book.title,
      author: book.author,
      totalCopies: book.totalCopies
    });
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
        <h2>Library Statistics</h2>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <strong>Total Books:</strong> {totalBooks}
          </div>
          <div>
            <strong>Available:</strong> {availableBooks}
          </div>
          <div>
            <strong>Borrowed:</strong> {borrowedBooks}
          </div>
          <div>
            <strong>Active Loans:</strong> {activeBorrows}
          </div>
          <div>
            <strong>Registered Users:</strong> {users.length}
          </div>
          <div style={{ color: overdueBorrows > 0 ? 'red' : 'black' }}>
            <strong>Overdue:</strong> {overdueBorrows}
          </div>
        </div>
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

        {editingBook && (
          <div style={{ marginBottom: '20px' }}>
            <h3>Edit Book</h3>
            <form onSubmit={handleEditBook}>
              <input
                type="text"
                placeholder="Title"
                name="title"
                value={editForm.title}
                onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                required
              />
              <input
                type="text"
                placeholder="Author"
                name="author"
                value={editForm.author}
                onChange={(e) => setEditForm({...editForm, author: e.target.value})}
                required
              />
              <input
                type="number"
                placeholder="Copies"
                name="totalCopies"
                value={editForm.totalCopies}
                onChange={(e) => setEditForm({...editForm, totalCopies: e.target.value})}
                min="1"
                required
              />
              <button type="submit" className="green">Update Book</button>
              <button type="button" onClick={() => setEditingBook(null)}>Cancel</button>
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
                    <button className="blue" onClick={() => startEdit(book)} style={{ marginRight: '10px' }}>
                      Edit
                    </button>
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
        <h2>Users ({users.length})</h2>
        {users.length === 0 ? (
          <p>No users</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{new Date(parseInt(user._id.substring(0, 8), 16) * 1000).toLocaleDateString()}</td>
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
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Returned</th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((borrow) => {
                const borrowDate = new Date(borrow.borrowDate);
                const dueDate = new Date(borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000);
                const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
                const isOverdue = daysLeft < 0 && !borrow.returned;
                return (
                  <tr key={borrow._id}>
                    <td>{borrow.userId?.name || 'Unknown'}</td>
                    <td>{borrow.bookId?.title || 'Unknown'}</td>
                    <td>{borrowDate.toLocaleDateString()}</td>
                    <td>{dueDate.toLocaleDateString()}</td>
                    <td style={{ color: isOverdue ? 'red' : daysLeft <= 3 && !borrow.returned ? 'orange' : 'green' }}>
                      {borrow.returned ? 'Returned' : isOverdue ? 'Overdue' : `${daysLeft} days left`}
                    </td>
                    <td>{borrow.returned ? 'Yes' : 'No'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {overdueBorrows > 0 && (
        <div className="card">
          <h2>Overdue Books ({overdueBorrows})</h2>
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Book</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Days Overdue</th>
              </tr>
            </thead>
            <tbody>
              {borrows.filter(borrow => {
                if (borrow.returned) return false;
                const borrowDate = new Date(borrow.borrowDate);
                const dueDate = new Date(borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000);
                return dueDate < new Date();
              }).map((borrow) => {
                const borrowDate = new Date(borrow.borrowDate);
                const dueDate = new Date(borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000);
                const daysOverdue = Math.floor((new Date() - dueDate) / (1000 * 60 * 60 * 24));
                return (
                  <tr key={borrow._id}>
                    <td>{borrow.userId?.name || 'Unknown'}</td>
                    <td>{borrow.bookId?.title || 'Unknown'}</td>
                    <td>{borrowDate.toLocaleDateString()}</td>
                    <td>{dueDate.toLocaleDateString()}</td>
                    <td style={{ color: 'red' }}>{daysOverdue} days</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;