import jwt from "jsonwebtoken";
import { appEnv } from "../config.js";

export function makeAdminToken(payload) {
  return jwt.sign(payload, appEnv.JWT_SECRET, {
    expiresIn: "12h"
  });
}

export function checkAdminToken(token) {
  return jwt.verify(token, appEnv.JWT_SECRET);
}
