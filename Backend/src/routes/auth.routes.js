import express from "express";
import passport from "passport";
import { googleCallback } from "../controllers/googleOauth.controllers.js";
import { refreshAccessToken } from "../controllers/refreshToken.controllers.js";
import { logoutUser } from "../controllers/remAuth.controllers.js";
const router = express.Router();

// *--------- GOOGLE OAUTH ROUTES ---------* //
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  googleCallback
);

// *------------ JWT ROUTES ---------------* //
router.post("/refresh", refreshAccessToken);
router.post("/logout", logoutUser);

export default router;
