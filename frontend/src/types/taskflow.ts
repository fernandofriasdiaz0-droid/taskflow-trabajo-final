export interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  createdAt?: string;
}

export type EstadoTarea = 'pendiente' | 'completada';
export type PrioridadTarea = 'baja' | 'media' | 'alta';

export interface Tarea {
  _id: string;
  titulo: string;
  descripcion: string;
  estado: EstadoTarea;
  prioridad: PrioridadTarea;
  categoria: string;
  fechaLimite?: string;
  usuarioId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResumenTareas {
  total: number;
  pendientes: number;
  completadas: number;
  porcentajeCompletado: number;
  porPrioridad: {
    alta: number;
    media: number;
    baja: number;
  };
  recientes: Tarea[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  total?: number;
  data: T;
}
