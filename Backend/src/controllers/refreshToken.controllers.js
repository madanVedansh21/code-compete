import jwt from "jsonwebtoken";
import { generateAccessToken } from "../utils/jwt.utils.js";
import User from "../models/User.js"; // Adjust the path as necessary
import { verifyRefreshToken } from "../utils/token.utils.js"; // Adjust the path as necessary

export const refreshAccessToken = async (req, res) => {
  const refreshToken = req.cookies.refreshToken; // Browser sends it automatically

  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    // 1. Verify JWT signature & expiry
    const decoded = verifyRefreshToken(refreshToken);

    // 2. Check if token exists in database
    const user = await User.findOne({
      _id: decoded.userId,
      "refreshTokens.token": refreshToken,
    });

    if (!user) {
      return res.status(401).json({ message: "Token revoked or invalid" });
    }

    // 3. Issue new access token
    const newAccessToken = generateAccessToken(decoded.userId);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};
