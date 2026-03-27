import { ZodError } from "zod";
import { ApiError } from "../lib/api-error.js";
import { logger } from "../lib/logger.js";

export function routeWrap(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFound(_req, _res, next) {
  next(new ApiError(404, "接口不存在"));
}

export function errorMw(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: err.issues[0]?.message || "提交内容不合法"
    });
  }

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      message: err.message
    });
  }

  logger.error(err);
  return res.status(500).json({
    message: "服务暂时不可用，请稍后再试"
  });
}
