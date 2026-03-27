export function validateBody(schema) {
  return function bodyChecker(req, _res, next) {
    req.body = schema.parse(req.body);
    next();
  };
}
