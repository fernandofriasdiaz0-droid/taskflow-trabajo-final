import { ApiResponse, EstadoTarea, PrioridadTarea, ResumenTareas, Tarea, Usuario } from '../types/taskflow';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const TOKEN_STORAGE_KEY = 'taskflow_jwt_token';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const json = await res.json().catch(() => ({
    success: false,
    message: 'Error de conexión con el servidor.',
  }));

  if (!res.ok) {
    throw new Error(json.message || `Error HTTP ${res.status}`);
  }

  return json as ApiResponse<T>;
}

export const taskflowApi = {
  register: (payload: { nombre: string; email: string; password: string }) =>
    request<{ token: string; usuario: Usuario }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; usuario: Usuario }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPerfil: () => request<Usuario>('/auth/perfil'),

  getResumen: () => request<ResumenTareas>('/tareas/resumen'),

  getTareas: (filtros?: { estado?: string; buscar?: string; prioridad?: string }) => {
    const params = new URLSearchParams();
    if (filtros?.estado && filtros.estado !== 'todas') params.set('estado', filtros.estado);
    if (filtros?.prioridad && filtros.prioridad !== 'todas') params.set('prioridad', filtros.prioridad);
    if (filtros?.buscar && filtros.buscar.trim()) params.set('buscar', filtros.buscar.trim());
    const qs = params.toString();
    return request<Tarea[]>(`/tareas${qs ? `?${qs}` : ''}`);
  },

  crearTarea: (payload: {
    titulo: string;
    descripcion: string;
    prioridad: PrioridadTarea;
    categoria: string;
    fechaLimite?: string;
  }) =>
    request<Tarea>('/tareas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  actualizarTarea: (
    id: string,
    payload: {
      titulo: string;
      descripcion: string;
      prioridad?: PrioridadTarea;
      categoria?: string;
      fechaLimite?: string;
      estado?: EstadoTarea;
    }
  ) =>
    request<Tarea>(`/tareas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  cambiarEstado: (id: string, estado: EstadoTarea) =>
    request<Tarea>(`/tareas/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado }),
    }),

  eliminarTarea: (id: string) =>
    request<{ _id: string }>(`/tareas/${id}`, {
      method: 'DELETE',
    }),
};
