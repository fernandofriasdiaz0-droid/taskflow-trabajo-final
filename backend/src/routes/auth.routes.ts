import { Router } from 'express';
import { registrar, login, obtenerPerfil } from '../controllers/auth.controller';
import { verificarToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', registrar);
router.post('/login', login);
router.get('/perfil', verificarToken, obtenerPerfil);

export default router;
