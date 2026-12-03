/* Synthetic classical-cryptography test fixture (non-secret).
 * Added for Techconpro live GitHub pull verification on 2026-12-03.
 */

// 1. Classical RSA keypair generation
const rsaKeygenCommand = "openssl genrsa -out synthetic-service-key.pem 2048";

// 2. Classical asymmetric JWT signing
const jwtSigningOptions = {
  algorithm: "RS256",
  expiresIn: "15m",
};

// 3. Legacy TLS protocol setting
const legacyTlsOptions = {
  minVersion: "TLSv1.1",
};

// 4. Classical firmware bootloader signing reference
const firmwareSignCommand = "imgtool sign --align 4 --header-size 0x200 --key bootloader-rsa-2048.pem";

module.exports = { rsaKeygenCommand, jwtSigningOptions, legacyTlsOptions, firmwareSignCommand };
