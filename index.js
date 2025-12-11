const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Todo = require('./models/Todo');
const Transaction = require('./models/Transaction');


const app = express();
const PORT = 3000;

// 👇 ตรงนี้เปลี่ยนเป็น connection string ของคุณเอง
require('dotenv').config();
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware พื้นฐาน
app.use(express.json()); // ให้ express อ่าน JSON body ได้
app.use(express.urlencoded({ extended: true })); // เผื่อใช้กับ form
app.use(express.static(path.join(__dirname, 'public'))); // เสิร์ฟไฟล์ static

// เชื่อมต่อ MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });

/**
 * REST API CRUD: /api/todos
 *
 * - POST   /api/todos        -> create
 * - GET    /api/todos        -> read all
 * - GET    /api/todos/:id    -> read one
 * - PUT    /api/todos/:id    -> update
 * - DELETE /api/todos/:id    -> delete
 */


app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


// CREATE – เพิ่มรายการใหม่
app.post('/api/transactions', async (req, res) => {
  try {
    const { title, type, amount, date, note } = req.body;

    if (!title || !type || amount == null) {
      return res.status(400).json({ message: 'title, type, amount จำเป็นต้องมี' });
    }

    const transaction = await Transaction.create({
      title,
      type,
      amount,
      date: date || new Date(),
      note,
    });

    res.status(201).json(transaction);
  } catch (err) {
    console.error('Error creating transaction:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// READ ALL – ดึงทั้งหมด + สรุปยอด
app.get('/api/transactions', async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ date: -1 });

    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    res.json({
      summary: { income, expense, balance },
      transactions,
    });
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// UPDATE – แก้ไขรายการ
app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, type, amount, date, note } = req.body;

    const transaction = await Transaction.findByIdAndUpdate(
      id,
      { title, type, amount, date, note },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (err) {
    console.error('Error updating transaction:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE – ลบรายการ
app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findByIdAndDelete(id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error('Error deleting transaction:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


// CREATE - สร้าง todo ใหม่
app.post('/api/todos', async (req, res) => {
  try {
    const { title, completed } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'title is required' });
    }

    const todo = await Todo.create({ title, completed });
    res.status(201).json(todo);
  } catch (err) {
    console.error('Error creating todo:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// READ ALL - ดึง todo ทั้งหมด
app.get('/api/todos', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 }); // ใหม่สุดอยู่บน
    res.json(todos);
  } catch (err) {
    console.error('Error fetching todos:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// READ ONE - ดึง todo ตัวเดียว
app.get('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json(todo);
  } catch (err) {
    console.error('Error fetching todo:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// UPDATE - อัปเดต todo
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const todo = await Todo.findByIdAndUpdate(
      id,
      { title, completed },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json(todo);
  } catch (err) {
    console.error('Error updating todo:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// DELETE - ลบ todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findByIdAndDelete(id);

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json({ message: 'Todo deleted successfully' });
  } catch (err) {
    console.error('Error deleting todo:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});


