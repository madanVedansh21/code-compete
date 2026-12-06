import User from "../models/user.models.js";
import { v2 as cloudinary } from "cloudinary";
import { issueAuthTokens } from "../utils/jwt.utils.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const googleCallback = async (req, res) => {
  try {
    const profile = req.user; // the thing that google returns as user info

    const googleId = profile.id;
    const email = profile.emails[0].value.trim().toLowerCase();
    const fullName = profile.displayName;
    const avatar = profile.photos?.[0]?.value;

    let user = await User.findOne({
      $or: [{ googleId }, { email }],
    });

    if (user && !user.googleId) {
      user.googleId = googleId;
      if (!user.avatarUrl && avatar) {
        user.avatarUrl = avatar;
      }
      await user.save();
    }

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
            " Cloudinary upload failed, using original avatar URL",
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

    // Issue access + refresh JWTs, persist refresh token, and set httpOnly cookie
    const { accessToken } = await issueAuthTokens(user, res);

    //  REDIRECT TO FRONTEND
    res.redirect(
      `${process.env.FRONTEND_URL}/oauth-success?token=${accessToken}`,
    ); // here not sending json response but redirecting to frontend with access token in query params
  } catch (error) {
    console.error("OAuth callback error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_failed`);
  }
};
