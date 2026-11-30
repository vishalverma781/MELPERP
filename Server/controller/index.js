import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {dotenvVar }from "../config.js";

const authEssentials = {
  createHash: async (password, salt) => {
    
    const SALT= Number(salt)
    return await bcrypt.hash(password, SALT);
  },

  createToken: (payload) => {
    const secret = dotenvVar.JWT_SECRET || process.env.JWT_SECRET || "abcdefglo23@3s$%csmfmkfer";
    return jwt.sign(payload, secret, { expiresIn: "30d" });
  },

  verifyPassword: async (usergiven, existpassword) => {
    if (!existpassword) return false;
    const g = String(usergiven);
    const e = String(existpassword);
    if (g === e || g.trim() === e.trim()) return true;
    try {
      return await bcrypt.compare(g, e);
    } catch {
      return false;
    }
  },

  verifyToken: (token) => {
    try {
      const secret = dotenvVar.JWT_SECRET || process.env.JWT_SECRET || "abcdefglo23@3s$%csmfmkfer";
      return jwt.verify(token, secret);
    } catch (err) {
      return null; // Return `null` if the token is invalid
    }
  },
};

export default authEssentials;
