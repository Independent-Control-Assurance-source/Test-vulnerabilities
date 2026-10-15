// 7. Weak hashing: passwords stored with MD5
const crypto = require("crypto");
function hashPassword(pw) {
  return crypto.createHash("md5").update(String(pw)).digest("hex");
}
module.exports = { hashPassword };
