const router = require("express").Router();
const Student = require("../models/Student");
const decryptMiddleware = require("../middleware/decrypt.middleware");
const jwt = require("jsonwebtoken");

// ===============================
// TOKEN VERIFY MIDDLEWARE
// ===============================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) return res.status(401).json({ message: "No token" });

  const token = authHeader.split(" ")[1];

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

// ===============================
// CREATE (Encrypted)
// ===============================
router.post("/", decryptMiddleware, async (req, res) => {
  try {
    const student = await Student.create(req.decryptedData);
    res.json(student);
  } catch (err) {
    console.error("Failed to create student:", err.message || err);
    res.status(400).json({ message: err.message || "Invalid student data" });
  }
});

// ===============================
// READ (Token Protected)
// ===============================
router.get("/", verifyToken, async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

// ===============================
// UPDATE (Encrypted)
// ===============================
router.put("/:id", decryptMiddleware, async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      req.decryptedData,
      { new: true, runValidators: true },
    );

    if (!updated) return res.status(404).json({ message: "Student not found" });
    res.json(updated);
  } catch (err) {
    console.error("Failed to update student:", err.message || err);
    res.status(400).json({ message: err.message || "Invalid student data" });
  }
});

// ===============================
// DELETE (Token Protected)
// ===============================
router.delete("/:id", verifyToken, async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.json({ message: "Student deleted" });
});

module.exports = router;
