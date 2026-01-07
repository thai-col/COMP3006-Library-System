import React, { useState, useEffect } from 'react';
import { getUserBooks, returnBook } from '../services/api';

const UserBooks = () => {
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserBooks();
  }, []);

  const fetchUserBooks = async () => {
    try {
      setLoading(true);
      const data = await getUserBooks();
      setBorrowedBooks(data);
    } catch (err) {
      console.log('Error loading books');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (borrowId) => {
    try {
      await returnBook(borrowId);
      fetchUserBooks();
    } catch (err) {
      console.log('Failed to return');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading your books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>My Books</h1>
        <p>Books borrowed: {borrowedBooks.length}</p>
      </div>

      {borrowedBooks.length === 0 ? (
        <div className="card">
          <p>You have no borrowed books</p>
        </div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Book Title</th>
                <th>Author</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Days Left</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {borrowedBooks.map((borrow) => {
                const borrowDate = new Date(borrow.borrowDate);
                const dueDate = new Date(borrowDate.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days loan period
                const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
                const isOverdue = daysLeft < 0;
                return (
                  <tr key={borrow._id}>
                    <td>{borrow.bookId?.title || 'Unknown'}</td>
                    <td>{borrow.bookId?.author || 'Unknown'}</td>
                    <td>{borrowDate.toLocaleDateString()}</td>
                    <td>{dueDate.toLocaleDateString()}</td>
                    <td style={{ color: isOverdue ? 'red' : daysLeft <= 3 ? 'orange' : 'green' }}>
                      {isOverdue ? 'Overdue' : `${daysLeft} days`}
                    </td>
                    <td>
                      <button className="green" onClick={() => handleReturn(borrow._id)}>
                        Return
                      </button>
                    </td>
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

export default UserBooks;