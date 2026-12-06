import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        // IMPORTANT:
        // NOT creating user or JWT here
        // Just passing the profile forward
        return done(null, profile);
      },
    ),
  );
} else {
  console.warn(
    "⚠️  GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET not set; Google OAuth disabled.",
  );
}
