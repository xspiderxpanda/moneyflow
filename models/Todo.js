const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // จะมี createdAt, updatedAt ให้ด้วย
  }
);

module.exports = mongoose.model('Todo', todoSchema);
