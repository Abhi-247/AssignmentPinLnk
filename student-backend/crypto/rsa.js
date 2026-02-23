const crypto = require("crypto");

// generate RSA key pair
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
});

// export keys
module.exports = {
  publicKey,
  privateKey,
};