import jwt from "jsonwebtoken";

// Middleware to authenticate a user (student or admin) via JWT.
// Attaches a normalized `req.user = { id, email, isAdmin }` on success.
const authUser = async (req, res, next) => {
  // Accept token either as a custom 'token' header or 'Authorization: Bearer <token>'
  const token =
    req.headers.token || (req.headers.authorization || "").split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized. Login again." });
  }

  try {
    const token_decode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: token_decode.studentId || token_decode.adminId || token_decode.id,
      email: token_decode.email,
      isAdmin: !!token_decode.adminId,
    };
    next();
  } catch (error) {
    console.error("JWT verify error:", error);
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

export default authUser;
