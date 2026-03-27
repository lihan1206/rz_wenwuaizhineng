import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { ApiError } from "../lib/api-error.js";
import { makeAdminToken } from "../lib/jwt-kit.js";
import { AdminUser } from "../models/admin-user.js";
import { routeWrap } from "../middleware/error-mw.js";
import { validateBody } from "../middleware/validate-body.js";

const loginSchema = z.object({
  username: z.string().min(1, "请输入账号"),
  password: z.string().min(1, "请输入密码")
});

export const authRouter = Router();

authRouter.post(
  "/login",
  validateBody(loginSchema),
  routeWrap(async (req, res) => {
    const admin = await AdminUser.findOne({ username: req.body.username });
    if (!admin) {
      throw new ApiError(401, "账号或密码错误");
    }

    const ok = await bcrypt.compare(req.body.password, admin.passwordHash);
    if (!ok) {
      throw new ApiError(401, "账号或密码错误");
    }

    const token = makeAdminToken({
      sub: admin.id,
      username: admin.username,
      nickName: admin.nickName
    });

    res.json({
      token,
      profile: {
        username: admin.username,
        nickName: admin.nickName
      }
    });
  })
);
