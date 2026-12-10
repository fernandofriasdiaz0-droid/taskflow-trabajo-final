import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface JwtPayloadUsuario {
  id: string;
  nombre: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      usuario?: JwtPayloadUsuario;
    }
  }
}

export const getJwtSecret = (): string =>
  process.env.JWT_SECRET || 'taskflow_dev_secret_2026_cambiar_en_produccion';

export const verificarToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Acceso restringido. Debes iniciar sesión para continuar.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayloadUsuario;
    req.usuario = decoded;
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: 'Sesión inválida o expirada. Por favor, inicia sesión nuevamente.',
    });
  }
};
