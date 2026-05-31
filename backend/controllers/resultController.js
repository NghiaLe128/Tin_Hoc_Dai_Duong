const Result = require("../models/Result");

exports.submitResult = async (req, res) => {
  try {
    const result = new Result(req.body);
    await result.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getResults = async (req, res) => {
  const results = await Result.find();
  res.json(results);
};