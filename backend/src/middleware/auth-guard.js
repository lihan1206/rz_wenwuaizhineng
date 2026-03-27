import { ApiError } from "../lib/api-error.js";
import { checkAdminToken } from "../lib/jwt-kit.js";

export function adminGuard(req, _res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return next(new ApiError(401, "请先登录管理员账号"));
  }

  try {
    const token = auth.replace("Bearer ", "");
    req.admin = checkAdminToken(token);
    next();
  } catch {
    next(new ApiError(401, "登录状态已失效，请重新登录"));
  }
}
