const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  studentName: String,
  typeExam: { type: String, enum: ['TRAINING', 'TESTING', 'PRACTICE'] },
  class: String,
  school: String,
  score: Number,
  answers: Array,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Result", resultSchema);