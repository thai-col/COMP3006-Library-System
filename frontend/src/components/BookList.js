import React, { useState, useEffect } from 'react';
import { getBooks, borrowBook } from '../services/api';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = localStorage.getItem('token');

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const data = await getBooks();
      setBooks(data);
    } catch (err) {
      console.log('Error loading books');
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (bookId) => {
    if (!isLoggedIn) {
      return;
    }

    try {
      await borrowBook(bookId);
      fetchBooks();
    } catch (err) {
      console.log('Failed to borrow');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Library Books</h1>
        <p>Available books: {books.length}</p>
      </div>

      <div className="card">
        {books.length === 0 ? (
          <p>No books available</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Available</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.availableCopies}</td>
                  <td>
                    {book.availableCopies > 0 ? (
                      <button 
                        onClick={() => handleBorrow(book._id)}
                        disabled={!isLoggedIn}
                      >
                        {isLoggedIn ? 'Borrow' : 'Login to borrow'}
                      </button>
                    ) : (
                      <button disabled>Out of stock</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BookList;