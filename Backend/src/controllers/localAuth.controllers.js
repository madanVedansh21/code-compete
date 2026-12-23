import User from "../models/user.models.js";
import { issueAuthTokens } from "../utils/jwt.utils.js";

const sanitizeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  rating: user.rating,
  streakDetails: user.streakDetails,
  avatarUrl: user.avatarUrl,
  createdAt: user.createdAt,
});

export const signupUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body || {};

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "fullName, email, and password are required",
      });
    }

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { fullName: trimmedName }],
    });

    if (existingUser) {
      const conflictMessage =
        existingUser.email === normalizedEmail
          ? "An account with this email already exists"
          : "This fullName is already taken";
      return res.status(409).json({
        success: false,
        message: conflictMessage,
      });
    }

    // Password is hashed automatically in User model pre-save hook via bcrypt
    const user = await User.create({
      fullName: trimmedName,
      email: normalizedEmail,
      password,
    });

    const { accessToken } = await issueAuthTokens(user, res);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error?.code === 11000 && (error.keyPattern?.email || error.keyPattern?.fullName)) {
      return res.status(409).json({
        success: false,
        message: error.keyPattern.email
          ? "An account with this email already exists"
          : "This fullName is already taken",
      });
    }
    console.error("Error in signupUser:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: "This account uses Google Sign-In. Please log in with Google.",
      });
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    user.lastSeenAt = new Date();
    const { accessToken } = await issueAuthTokens(user, res);

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error in loginUser:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
