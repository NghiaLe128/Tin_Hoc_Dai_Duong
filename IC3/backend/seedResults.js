require("dotenv").config();
const mongoose = require("mongoose");
const Result = require("./models/Result");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const sampleResults = [
  {
    studentName: "Nguyễn Văn A",
    class: "10A1",
    school: "Trường THPT Nguyễn Huệ",
    score: 8.5,
    answers: [1, 2, 1, 3, 2, 1, 4, 2, 3, 1]
  },
  {
    studentName: "Trần Thị B",
    class: "10A2",
    school: "Trường THPT Lê Quý Đôn",
    score: 9.0,
    answers: [2, 1, 3, 1, 2, 3, 1, 2, 4, 3]
  },
  {
    studentName: "Lê Văn C",
    class: "11A1",
    school: "Trường THPT Chu Văn An",
    score: 7.5,
    answers: [1, 1, 2, 2, 1, 2, 3, 1, 2, 1]
  },
  {
    studentName: "Phạm Thị D",
    class: "11A2",
    school: "Trường THPT Nguyễn Huệ",
    score: 8.0,
    answers: [3, 2, 1, 4, 3, 2, 1, 3, 2, 4]
  },
  {
    studentName: "Hoàng Văn E",
    class: "12A1",
    school: "Trường THPT Lê Quý Đôn",
    score: 9.5,
    answers: [1, 2, 3, 1, 2, 3, 4, 1, 2, 3]
  }
];

async function seedResults() {
  try {
    await Result.deleteMany({});
    console.log("Cleared existing results");
    
    await Result.insertMany(sampleResults);
    console.log("Sample results inserted successfully");
    
    mongoose.connection.close();
    process.exit();
  } catch (err) {
    console.error("Error seeding results:", err);
    process.exit(1);
  }
}

seedResults();
