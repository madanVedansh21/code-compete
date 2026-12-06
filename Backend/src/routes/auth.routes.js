import express from "express";
import passport from "passport";
import { googleCallback } from "../controllers/googleOauth.controllers.js";
import { refreshAccessToken } from "../controllers/refreshToken.controllers.js";
import { logoutUser } from "../controllers/remAuth.controllers.js";
import { signupUser, loginUser } from "../controllers/localAuth.controllers.js";
const router = express.Router();

// *--------- LOCAL AUTH ROUTES ---------* //
router.post("/signup", signupUser);
router.post("/login", loginUser);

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
