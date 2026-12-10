import { Router } from 'express';
import {
  listarMisTareas,
  obtenerResumenTareas,
  obtenerTareaPorId,
  crearTarea,
  actualizarTarea,
  cambiarEstadoTarea,
  eliminarTarea,
} from '../controllers/tarea.controller';
import { verificarToken } from '../middleware/auth.middleware';

const router = Router();

// Todas las rutas de tareas requieren usuario autenticado mediante JWT
router.use(verificarToken);

router.get('/resumen', obtenerResumenTareas);
router.get('/', listarMisTareas);
router.get('/:id', obtenerTareaPorId);
router.post('/', crearTarea);
router.put('/:id', actualizarTarea);
router.patch('/:id/estado', cambiarEstadoTarea);
router.delete('/:id', eliminarTarea);

export default router;
