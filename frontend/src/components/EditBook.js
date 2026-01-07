import React, { useState } from 'react';
import { updateBook } from '../services/api';

const EditBook = ({ book, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: book.title,
    author: book.author,
    isbn: book.isbn || '',
    totalCopies: book.totalCopies,
    availableCopies: book.availableCopies
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateBook(book._id, formData);
      onUpdate();
      alert('Book updated successfully!');
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed to update book');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.form}>
      <h3>Edit Book</h3>
      <form onSubmit={handleSubmit}>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Title"
          required
          style={styles.input}
        />
        <input
          name="author"
          value={formData.author}
          onChange={handleChange}
          placeholder="Author"
          required
          style={styles.input}
        />
        <input
          name="totalCopies"
          type="number"
          value={formData.totalCopies}
          onChange={handleChange}
          placeholder="Total Copies"
          min="0"
          required
          style={styles.input}
        />
        <input
          name="availableCopies"
          type="number"
          value={formData.availableCopies}
          onChange={handleChange}
          placeholder="Available Copies"
          min="0"
          max={formData.totalCopies}
          required
          style={styles.input}
        />
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Updating...' : 'Update Book'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  form: {
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    margin: '1rem 0',
  },
  input: {
    display: 'block',
    width: '100%',
    padding: '0.5rem',
    margin: '0.5rem 0',
    border: '1px solid #ddd',
    borderRadius: '4px',
  },
  button: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default EditBook;