import User from "../models/user.models.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.utils.js";

export const googleCallback = async (req, res) => {
  const profile = req.user; // the thing that google returns as user info

  const googleId = profile.id;
  const email = profile.emails[0].value;
  const fullName = profile.displayName;
  const avatar = profile.photos?.[0]?.value;

  let user = await User.findOne({ googleId });

  if (!user) {
    user = await User.create({
      googleId: googleId,
      fullName: fullName,
      email: email,
      avatarUrl: avatar,
    });
  }

  //  INTERNAL USER ID
  const userId = user._id;

  //  ACCESS TOKEN
  const accessToken = generateAccessToken(userId);

  //  REFRESH TOKEN
  const refreshToken = generateRefreshToken(userId);

  //  SEND REFRESH TOKEN AS COOKIE
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false, // true in production
    sameSite: "strict",
  });

  //  REDIRECT TO FRONTEND
  res.redirect(
    `${process.env.FRONTEND_URL}/oauth-success?token=${accessToken}`
  );
};
