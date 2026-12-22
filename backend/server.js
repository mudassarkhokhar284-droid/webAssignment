const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// --- Connect to MongoDB ---
mongoose.connect('mongodb://127.0.0.1:27017/hostel_mess_db')
  .then(() => console.log('✔️ MongoDB Connected Successfully!'))
  .catch((err) => console.log('❌ MongoDB Connection Error: ', err));

// --- Create a Database Schema ---
const entrySchema = new mongoose.Schema({
    text: {
        type: String,
        required: true
    }
}, { timestamps: true });

const Entry = mongoose.model('Entry', entrySchema);

// --- CRUD API ROUTES ---
// 1. READ Operation: Get all mess entries
app.get('/api/entries', async (req, res) => {
    try {
        const entries = await Entry.find().sort({ createdAt: -1 }); // Newest first
        res.json(entries);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. CREATE Operation: Add a new mess entry
app.post('/api/entries', async (req, res) => {
    try {
        const newEntry = new Entry({ text: req.body.text });
        const savedEntry = await newEntry.save();
        res.status(201).json(savedEntry);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 3. DELETE Operation: Delete a mess entry
app.delete('/api/entries/:id', async (req, res) => {
    try {
        await Entry.findByIdAndDelete(req.params.id);
        res.json({ message: 'Entry deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 4. UPDATE Operation: Edit an existing entry
app.put('/api/entries/:id', async (req, res) => {
    try {
        const updatedEntry = await Entry.findByIdAndUpdate(
            req.params.id,
            { text: req.body.text },
            { new: true }
        );
        res.json(updatedEntry);
    } catch (err) {
        app.status(400).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
