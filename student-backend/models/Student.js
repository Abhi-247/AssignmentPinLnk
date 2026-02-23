const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  studentId: { type: Number, required: true },
  grade: { type: String, required: true, trim: true },
});

module.exports = mongoose.model("Student", StudentSchema);
