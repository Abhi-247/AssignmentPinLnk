const router = require("express").Router();
const jwt = require("jsonwebtoken");

// ✅ import RSA public key
const { publicKey } = require("../crypto/rsa");

const CLIENT_ID = "student_app";
const CLIENT_SECRET = "super_secret";

// ============================
// OAuth TOKEN ENDPOINT
// ============================
router.post("/token", (req, res) => {
  const { client_id, client_secret } = req.body;

  if (
    client_id !== CLIENT_ID ||
    client_secret !== CLIENT_SECRET
  ) {
    return res.status(401).json({
      message: "Invalid credentials",
    });
  }

  const token = jwt.sign(
    { app: "student-system" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ access_token: token });
});

// ============================
// PUBLIC KEY ENDPOINT ⭐
// ============================
router.get("/public-key", (req, res) => {
  const pemKey = publicKey.export({
    type: "pkcs1",
    format: "pem",
  });

  res.send(pemKey);
});

module.exports = router;