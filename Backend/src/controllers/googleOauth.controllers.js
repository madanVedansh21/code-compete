import User from "../models/user.models.js";
import { v2 as cloudinary } from "cloudinary";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt.utils.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const googleCallback = async (req, res) => {
  try {
    const profile = req.user; // the thing that google returns as user info

    const googleId = profile.id;
    const email = profile.emails[0].value;
    const fullName = profile.displayName;
    const avatar = profile.photos?.[0]?.value;

    let user = await User.findOne({ googleId });

    if (!user) {
      let avatarUrl = avatar; // Default to original Google URL

      if (avatar && process.env.CLOUDINARY_API_KEY) {
        try {
          // upload avatar to cloudinary
          const uploadResult = await cloudinary.uploader.upload(avatar, {
            folder: "user_avatars",
            public_id: `avatar_${googleId}`,
            overwrite: true,
          });
          avatarUrl = uploadResult.secure_url; // Update if upload succeeds
        } catch (cloudinaryError) {
          console.warn(
            "⚠️  Cloudinary upload failed, using original avatar URL",
          );
          // Keep the original Google avatar URL as fallback
        }
      }

      user = await User.create({
        googleId: googleId,
        fullName: fullName,
        email: email,
        avatarUrl: avatarUrl,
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
      `${process.env.FRONTEND_URL}/oauth-success?token=${accessToken}`,
    ); // here not sending json response but redirecting to frontend with access token in query params
  } catch (error) {
    console.error("OAuth callback error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
  }
};
