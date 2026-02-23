import CryptoJS from "crypto-js";
import forge from "node-forge";
import api from "./api";

export const getServerPublicKey = async () => {
  const res = await api.get("/public-key");
  return res.data;
};

export const encryptPayload = async (data) => {
  // ✅ generate REAL random AES key
  const aesKey = CryptoJS.lib.WordArray.random(32);
  const iv = CryptoJS.lib.WordArray.random(16);

  // ✅ AES encrypt
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), aesKey, {
    iv: iv,
  });

  // ⭐ convert WordArray → Base64 properly
  const aesKeyBase64 = CryptoJS.enc.Base64.stringify(aesKey);
  const ivBase64 = CryptoJS.enc.Base64.stringify(iv);

  // ✅ get RSA public key
  const pem = await getServerPublicKey();
  const publicKey = forge.pki.publicKeyFromPem(pem);

  // ✅ encrypt AES key using RSA
  // use RSA-OAEP with SHA-256 to match modern Node crypto defaults
  const encryptedKey = forge.util.encode64(
    publicKey.encrypt(aesKeyBase64, "RSA-OAEP", {
      md: forge.md.sha256.create(),
      mgf1: forge.mgf.mgf1.create(forge.md.sha256.create()),
    }),
  );

  return {
    key: encryptedKey,
    iv: ivBase64,
    data: encrypted.toString(),
  };
};
