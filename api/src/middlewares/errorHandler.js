export function notFound(_req, _res, next) {
  next(Object.assign(new Error("Rota não encontrada."), { statusCode: 404 }));
}
export function errorHandler(error, _req, res, _next) {
  if (error.code === "ER_DUP_ENTRY")
    return res.status(409).json({ message: "Registro já existente." });
  const status = error.statusCode || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({
    message: status >= 500 ? "Erro interno do servidor." : error.message,
  });
}
