import React, { useState, useEffect } from 'react';
import './index.css';

function App() {
  const [entries, setEntries] = useState([]);
  const [input, setInput] = useState('');
  const [editId, setEditId] = useState(null); // Edit ke liye state

  // Fetch entries
  useEffect(() => {
    fetch('http://localhost:5000/api/entries')
      .then(res => res.json())
      .then(data => setEntries(data))
      .catch(err => console.error('Error fetching entries:', err));
  }, []);

  // Add or Update entry
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (editId) {
      // UPDATE Request
      try {
        const res = await fetch(`http://localhost:5000/api/entries/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: input })
        });
        const updated = await res.json();
        setEntries(entries.map(item => item._id === editId ? updated : item));
        setEditId(null);
        setInput('');
      } catch (err) {
        console.error('Error updating entry:', err);
      }
    } else {
      // CREATE Request
      try {
        const res = await fetch('http://localhost:5000/api/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: input })
        });
        const newEntry = await res.json();
        setEntries([newEntry, ...entries]);
        setInput('');
      } catch (err) {
        console.error('Error adding entry:', err);
      }
    }
  };

  // Edit Button Click handler
  const startEdit = (item) => {
    setInput(item.text);
    setEditId(item._id);
  };

  // Delete entry
  const deleteEntry = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/entries/${id}`, {
        method: 'DELETE'
      });
      setEntries(entries.filter(item => item._id !== id));
    } catch (err) {
      console.error('Error deleting entry:', err);
    }
  };

  return (
    <div className="container">
      <h1>Hostel Mess & Meal Tracker</h1>
      <p className="subtitle">Record & Manage Student Meal Status</p>
      
      <form onSubmit={handleSubmit} className="mess-form">
        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="e.g., Ali (Room 12) - Eating Today" 
        />
        <button type="submit">{editId ? 'Update Entry' : 'Save Entry'}</button>
      </form>

      <ul className="mess-list">
        {entries.map(item => (
          <li key={item._id}>
            <span>{item.text}</span>
            <div className="btn-group">
              <button onClick={() => startEdit(item)} className="edit-btn">Edit</button>
              <button onClick={() => deleteEntry(item._id)} className="delete-btn">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;