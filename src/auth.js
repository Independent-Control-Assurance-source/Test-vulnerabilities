// 7. Password hashing with scrypt
const crypto = require("crypto");
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(String(pw), salt, 64).toString("hex");
}
module.exports = { hashPassword };
