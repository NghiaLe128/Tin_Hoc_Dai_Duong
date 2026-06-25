const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  studentName: String,
  typeExam: { type: String, enum: ['TRAINING', 'TESTING', 'PRACTICE'] },
  class: String,
  school: String,
  ic3Level: Number,
  level: Number,
  score: Number,
  time: String,
  answers: Array,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Result", resultSchema);