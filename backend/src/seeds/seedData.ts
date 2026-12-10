import { UsuarioModel } from '../models/usuario.model';
import { TareaModel } from '../models/tarea.model';

export const seedInitialData = async (): Promise<void> => {
  const count = await UsuarioModel.countDocuments();
  if (count > 0) return;

  const user1 = await UsuarioModel.create({
    nombre: 'Fernando Frías Díaz',
    email: 'fernando@taskflow.com',
    password: 'Task123!',
  });

  const user2 = await UsuarioModel.create({
    nombre: 'María López Vega',
    email: 'maria@taskflow.com',
    password: 'Task123!',
  });

  await TareaModel.insertMany([
    {
      titulo: 'Completar informe PDF de TaskFlow',
      descripcion: 'Redactar la descripción general, arquitectura tecnológica y adjuntar capturas reales.',
      estado: 'pendiente',
      prioridad: 'alta',
      categoria: 'Universidad',
      fechaLimite: '2026-12-12',
      usuarioId: user1._id,
    },
    {
      titulo: 'Verificar autenticación JWT y hash Bcrypt',
      descripcion: 'Comprobar que las contraseñas se almacenen encriptadas en MongoDB y las rutas estén protegidas.',
      estado: 'completada',
      prioridad: 'alta',
      categoria: 'Desarrollo',
      fechaLimite: '2026-12-10',
      usuarioId: user1._id,
    },
    {
      titulo: 'Probar diseño responsive en vista móvil',
      descripcion: 'Validar que el Dashboard y la lista de tareas se adapten correctamente a pantallas de celular.',
      estado: 'completada',
      prioridad: 'media',
      categoria: 'UI/UX',
      fechaLimite: '2026-12-10',
      usuarioId: user1._id,
    },
    {
      titulo: 'Publicar frontend Next.js y backend Express en la nube',
      descripcion: 'Configurar variables de entorno en Render y Vercel conectadas a MongoDB Atlas.',
      estado: 'pendiente',
      prioridad: 'alta',
      categoria: 'Despliegue',
      fechaLimite: '2026-12-11',
      usuarioId: user1._id,
    },
    {
      titulo: 'Organizar apuntes de TypeScript y Mongoose',
      descripcion: 'Repasar esquemas, validaciones y middlewares para la sustentación final.',
      estado: 'pendiente',
      prioridad: 'baja',
      categoria: 'Estudio',
      fechaLimite: '2026-12-14',
      usuarioId: user1._id,
    },
    // Tareas exclusivas de María (para evidenciar separación estricta de usuarios)
    {
      titulo: 'Preparar presentación de marketing trimestral',
      descripcion: 'Tarea privada perteneciente únicamente a la cuenta de María.',
      estado: 'pendiente',
      prioridad: 'alta',
      categoria: 'Trabajo',
      fechaLimite: '2026-12-13',
      usuarioId: user2._id,
    },
    {
      titulo: 'Renovar suscripción de herramientas de diseño',
      descripcion: 'Verificar facturación anual antes del cierre de mes.',
      estado: 'completada',
      prioridad: 'media',
      categoria: 'Personal',
      fechaLimite: '2026-12-09',
      usuarioId: user2._id,
    },
  ]);

  console.log('🌱 Seed TaskFlow: 2 usuarios independientes y sus respectivas tareas iniciales creados.');
};
