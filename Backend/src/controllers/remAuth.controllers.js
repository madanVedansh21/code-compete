export const logoutUser = (req, res) => {
  res.clearCookie("refreshToken", {
    httpOnly: true,
    sameSite: "strict",
    secure: false, // true in prod
  });

  res.json({ message: "Logged out" });
};
