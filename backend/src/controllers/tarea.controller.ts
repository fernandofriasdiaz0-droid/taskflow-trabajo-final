import { NextFunction, Request, Response } from 'express';
import { TareaModel } from '../models/tarea.model';

/**
 * Obtiene exclusivamente las tareas del usuario autenticado
 */
export const listarMisTareas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const usuarioId = req.usuario!.id;
    const { estado, prioridad, buscar } = req.query;

    const filtro: Record<string, unknown> = { usuarioId };

    if (estado === 'pendiente' || estado === 'completada') {
      filtro.estado = estado;
    }

    if (prioridad === 'baja' || prioridad === 'media' || prioridad === 'alta') {
      filtro.prioridad = prioridad;
    }

    if (buscar && String(buscar).trim()) {
      const regex = new RegExp(String(buscar).trim(), 'i');
      filtro.$or = [{ titulo: regex }, { descripcion: regex }, { categoria: regex }];
    }

    const tareas = await TareaModel.find(filtro).sort({ estado: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      total: tareas.length,
      data: tareas,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtiene el resumen estadístico del Dashboard exclusivamente del usuario autenticado
 */
export const obtenerResumenTareas = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const usuarioId = req.usuario!.id;
    const tareas = await TareaModel.find({ usuarioId }).sort({ updatedAt: -1 });

    const total = tareas.length;
    const completadas = tareas.filter((t) => t.estado === 'completada').length;
    const pendientes = total - completadas;
    const porcentajeCompletado = total > 0 ? Math.round((completadas / total) * 100) : 0;

    const porPrioridad = {
      alta: tareas.filter((t) => t.prioridad === 'alta' && t.estado === 'pendiente').length,
      media: tareas.filter((t) => t.prioridad === 'media' && t.estado === 'pendiente').length,
      baja: tareas.filter((t) => t.prioridad === 'baja' && t.estado === 'pendiente').length,
    };

    res.status(200).json({
      success: true,
      data: {
        total,
        pendientes,
        completadas,
        porcentajeCompletado,
        porPrioridad,
        recientes: tareas.slice(0, 5),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtiene una tarea individual verificando que pertenezca al usuario autenticado
 */
export const obtenerTareaPorId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tarea = await TareaModel.findById(req.params.id);
    if (!tarea) {
      res.status(404).json({ success: false, message: 'Tarea no encontrada.' });
      return;
    }

    if (String(tarea.usuarioId) !== req.usuario!.id) {
      res.status(403).json({
        success: false,
        message: 'Acceso denegado: no puedes consultar tareas que pertenecen a otro usuario.',
      });
      return;
    }

    res.status(200).json({ success: true, data: tarea });
  } catch (error) {
    next(error);
  }
};

/**
 * Crea una nueva tarea asociada estrictamente al usuario autenticado en el token JWT
 */
export const crearTarea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { titulo, descripcion, prioridad, categoria, fechaLimite } = req.body;

    if (!titulo || String(titulo).trim().length < 3) {
      res.status(400).json({
        success: false,
        message: 'El título de la tarea es obligatorio y debe tener al menos 3 caracteres.',
      });
      return;
    }

    const nuevaTarea = await TareaModel.create({
      titulo: String(titulo).trim(),
      descripcion: descripcion ? String(descripcion).trim() : '',
      estado: 'pendiente',
      prioridad: ['baja', 'media', 'alta'].includes(prioridad) ? prioridad : 'media',
      categoria: categoria ? String(categoria).trim() : 'Personal',
      fechaLimite: fechaLimite ? String(fechaLimite).trim() : '',
      usuarioId: req.usuario!.id,
    });

    res.status(201).json({
      success: true,
      message: 'Tarea creada correctamente.',
      data: nuevaTarea,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Edita el título, descripción y metadatos verificando propiedad del usuario
 */
export const actualizarTarea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tarea = await TareaModel.findById(req.params.id);

    if (!tarea) {
      res.status(404).json({ success: false, message: 'Tarea no encontrada.' });
      return;
    }

    if (String(tarea.usuarioId) !== req.usuario!.id) {
      res.status(403).json({
        success: false,
        message: 'Acceso denegado: no puedes modificar tareas de otro usuario.',
      });
      return;
    }

    const { titulo, descripcion, estado, prioridad, categoria, fechaLimite } = req.body;

    if (titulo !== undefined) {
      if (String(titulo).trim().length < 3) {
        res.status(400).json({
          success: false,
          message: 'El título debe tener al menos 3 caracteres.',
        });
        return;
      }
      tarea.titulo = String(titulo).trim();
    }

    if (descripcion !== undefined) tarea.descripcion = String(descripcion).trim();
    if (estado === 'pendiente' || estado === 'completada') tarea.estado = estado;
    if (['baja', 'media', 'alta'].includes(prioridad)) tarea.prioridad = prioridad;
    if (categoria !== undefined) tarea.categoria = String(categoria).trim() || 'Personal';
    if (fechaLimite !== undefined) tarea.fechaLimite = String(fechaLimite).trim();

    await tarea.save();

    res.status(200).json({
      success: true,
      message: 'Tarea actualizada correctamente.',
      data: tarea,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cambia rápidamente el estado de una tarea entre 'pendiente' y 'completada'
 */
export const cambiarEstadoTarea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tarea = await TareaModel.findById(req.params.id);

    if (!tarea) {
      res.status(404).json({ success: false, message: 'Tarea no encontrada.' });
      return;
    }

    if (String(tarea.usuarioId) !== req.usuario!.id) {
      res.status(403).json({
        success: false,
        message: 'Acceso denegado: no puedes cambiar el estado de tareas de otro usuario.',
      });
      return;
    }

    const nuevoEstado =
      req.body.estado === 'pendiente' || req.body.estado === 'completada'
        ? req.body.estado
        : tarea.estado === 'completada'
          ? 'pendiente'
          : 'completada';

    tarea.estado = nuevoEstado;
    await tarea.save();

    res.status(200).json({
      success: true,
      message:
        nuevoEstado === 'completada'
          ? '¡Tarea marcada como completada!'
          : 'Tarea marcada como pendiente.',
      data: tarea,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Elimina una tarea verificando que pertenezca exclusivamente al usuario autenticado
 */
export const eliminarTarea = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tarea = await TareaModel.findById(req.params.id);

    if (!tarea) {
      res.status(404).json({ success: false, message: 'Tarea no encontrada.' });
      return;
    }

    if (String(tarea.usuarioId) !== req.usuario!.id) {
      res.status(403).json({
        success: false,
        message: 'Acceso denegado: no puedes eliminar tareas de otro usuario.',
      });
      return;
    }

    await tarea.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Tarea eliminada correctamente.',
      data: { _id: tarea._id },
    });
  } catch (error) {
    next(error);
  }
};
