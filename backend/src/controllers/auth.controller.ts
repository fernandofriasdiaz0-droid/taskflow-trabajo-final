import { NextFunction, Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { UsuarioModel } from '../models/usuario.model';
import { getJwtSecret } from '../middleware/auth.middleware';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generarToken = (usuario: { _id: unknown; nombre: string; email: string }): string => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '12h') as SignOptions['expiresIn'];
  return jwt.sign(
    {
      id: String(usuario._id),
      nombre: usuario.nombre,
      email: usuario.email,
    },
    getJwtSecret(),
    { expiresIn }
  );
};

export const registrar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || String(nombre).trim().length < 2) {
      res.status(400).json({ success: false, message: 'Ingresa un nombre válido (mínimo 2 caracteres).' });
      return;
    }

    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      res.status(400).json({ success: false, message: 'Ingresa un correo electrónico válido.' });
      return;
    }

    if (!password || String(password).length < 6) {
      res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }

    const emailNormalizado = String(email).toLowerCase().trim();
    const existente = await UsuarioModel.findOne({ email: emailNormalizado });
    if (existente) {
      res.status(409).json({
        success: false,
        message: 'Ya existe una cuenta registrada con ese correo electrónico.',
      });
      return;
    }

    const usuario = await UsuarioModel.create({
      nombre: String(nombre).trim(),
      email: emailNormalizado,
      password: String(password),
    });

    const token = generarToken(usuario);

    res.status(201).json({
      success: true,
      message: 'Cuenta creada exitosamente.',
      data: {
        token,
        usuario: {
          _id: usuario._id,
          nombre: usuario.nombre,
          email: usuario.email,
          createdAt: usuario.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: 'Debes ingresar tu correo electrónico y contraseña.',
      });
      return;
    }

    const usuario = await UsuarioModel.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!usuario || !(await usuario.compararPassword(String(password)))) {
      res.status(401).json({
        success: false,
        message: 'Correo o contraseña incorrectos.',
      });
      return;
    }

    const token = generarToken(usuario);

    res.status(200).json({
      success: true,
      message: `Bienvenido nuevamente, ${usuario.nombre}.`,
      data: {
        token,
        usuario: {
          _id: usuario._id,
          nombre: usuario.nombre,
          email: usuario.email,
          createdAt: usuario.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const obtenerPerfil = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const usuario = await UsuarioModel.findById(req.usuario?.id);
    if (!usuario) {
      res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        _id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        createdAt: usuario.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
