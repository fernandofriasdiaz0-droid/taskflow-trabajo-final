import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Endpoint no encontrado: ${req.method} ${req.originalUrl}`,
  });
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof mongoose.Error.ValidationError) {
    const errores = Object.values(err.errors).map((e) => e.message);
    res.status(400).json({
      success: false,
      message: errores[0] || 'Datos inválidos',
      errors: errores,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: 'Identificador de registro inválido.',
    });
    return;
  }

  const mongoErr = err as { code?: number };
  if (mongoErr?.code === 11000) {
    res.status(409).json({
      success: false,
      message: 'El correo electrónico ingresado ya está registrado.',
    });
    return;
  }

  console.error('❌ Error interno del servidor:', err);
  res.status(500).json({
    success: false,
    message: 'Ocurrió un error interno en el servidor.',
  });
};
