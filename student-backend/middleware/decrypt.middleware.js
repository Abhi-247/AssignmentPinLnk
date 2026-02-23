const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { privateKey } = require("../crypto/rsa");

const decryptMiddleware = (req, res, next) => {
  try {
    // ================= TOKEN VERIFY =================
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "No token" });

    const token = authHeader.split(" ")[1];
    jwt.verify(token, process.env.JWT_SECRET);

    // ================= RSA DECRYPT AES KEY =================
    if (!req.body || !req.body.key || !req.body.iv || !req.body.data) {
      return res.status(400).json({ message: "Missing encrypted payload" });
    }

    const encryptedKeyB64 = req.body.key;
    let encryptedKey;
    try {
      encryptedKey = Buffer.from(encryptedKeyB64, "base64");
    } catch (e) {
      console.error("❌ Invalid encrypted key base64", e.message);
      return res.status(400).json({ message: "Invalid key encoding" });
    }

    let aesKeyBase64;
    try {
      aesKeyBase64 = crypto
        .privateDecrypt(
          {
            key: privateKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: "sha256",
          },
          encryptedKey,
        )
        .toString("utf8");
    } catch (e) {
      console.error("❌ RSA privateDecrypt failed:", e.message);
      return res.status(401).json({ message: "RSA decrypt failed" });
    }
    let aesKey;
    try {
      aesKey = Buffer.from(aesKeyBase64, "base64");
    } catch (e) {
      console.error(
        "❌ Invalid AES key base64 after RSA decrypt:",
        aesKeyBase64,
      );
      return res.status(400).json({ message: "Invalid AES key format" });
    }

    if (aesKey.length !== 32) {
      console.error("❌ Unexpected AES key length:", aesKey.length);
      return res.status(400).json({ message: "Invalid AES key length" });
    }

    // ================= AES DECRYPT DATA =================
    let iv;
    try {
      iv = Buffer.from(req.body.iv, "base64");
    } catch (e) {
      console.error("❌ Invalid IV base64", e.message);
      return res.status(400).json({ message: "Invalid IV encoding" });
    }

    if (iv.length !== 16) {
      console.error("❌ Unexpected IV length:", iv.length);
      return res.status(400).json({ message: "Invalid IV length" });
    }

    let decrypted;
    try {
      const decipher = crypto.createDecipheriv("aes-256-cbc", aesKey, iv);
      decrypted = decipher.update(req.body.data, "base64", "utf8");
      decrypted += decipher.final("utf8");
    } catch (e) {
      console.error("❌ AES decrypt failed:", e.message);
      return res.status(401).json({ message: "AES decrypt failed" });
    }

    try {
      req.decryptedData = JSON.parse(decrypted);
    } catch (e) {
      console.error("❌ JSON parse failed after decrypt:", e.message);
      return res
        .status(400)
        .json({ message: "Invalid JSON in decrypted payload" });
    }

    next();
  } catch (err) {
    console.error(
      "❌ Decryption Error:",
      err && err.message ? err.message : err,
    );
    res.status(401).json({ message: "Decryption failed" });
  }
};

module.exports = decryptMiddleware;
