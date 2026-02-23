require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");

const app = express();

// middleware
app.use(cors());
app.use(express.json());


// DB connect
connectDB();
app.use("/", authRoutes);

// test route
app.get("/", (req, res) => {
  res.send("Server Running ");
});
app.use("/students", studentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(` Server running on port ${PORT}`)
);