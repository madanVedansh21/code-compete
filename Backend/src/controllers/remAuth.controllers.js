import User from "../models/user.models.js";
import {
  REFRESH_COOKIE_OPTIONS,
  verifyRefreshToken,
} from "../utils/jwt.utils.js";

export const logoutUser = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;

  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      await User.updateOne(
        { _id: decoded.userId, "refreshToken.token": refreshToken },
        { $unset: { refreshToken: 1 } },
      );
    } catch {
      // Ignore expired/invalid refresh token during logout; still clear cookie
    }
  }

  res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);

  res.json({ success: true, message: "Logged out" });
};
