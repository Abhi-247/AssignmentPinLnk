import api from "./api";

/* ⭐ STEP 1: function to check token expiry */
const isTokenExpired = (token) => {
  try {
    // JWT format: header.payload.signature
    const payload = JSON.parse(atob(token.split(".")[1]));

    const expiryTime = payload.exp * 1000; // seconds → milliseconds
    return Date.now() > expiryTime;
  } catch (err) {
    return true; // treat invalid token as expired
  }
};

/* ⭐ STEP 2: main token function */
const getAccessToken = async () => {
  try {
    const existing = localStorage.getItem("token");

    // ✅ use token only if NOT expired
    if (existing && !isTokenExpired(existing)) {
      console.debug("Using existing valid token");
      return existing;
    }

    console.debug("Requesting new access token...");

    const res = await api.post("/token", {
      client_id: "student_app",
      client_secret: "super_secret",
    });

    const token = res.data?.access_token;
    if (!token) throw new Error("No access_token received");

    localStorage.setItem("token", token);

    return token;
  } catch (err) {
    console.error("Auth failed", err);
    throw err;
  }
};

export default getAccessToken;