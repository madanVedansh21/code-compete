import jwt from "jsonwebtoken";
import { generateAccessToken } from "../utils/jwt.utils.js";

export const refreshAccessToken = (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ message: "No refresh token found" });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const newAccessToken = generateAccessToken(decoded.userId);

    res.json({ accessToken: newAccessToken }); // this just gives the new access token in response
  } catch (err) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};