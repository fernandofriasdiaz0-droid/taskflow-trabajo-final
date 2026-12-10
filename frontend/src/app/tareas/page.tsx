'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { taskflowApi } from '../../services/api';
import { PrioridadTarea, Tarea } from '../../types/taskflow';

export default function GestionTareasPage() {
  const { usuario, loading: authLoading } = useAuth();
  const router = useRouter();

  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [filtroBuscar, setFiltroBuscar] = useState('');

  // Formulario de nueva tarea
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<PrioridadTarea>('media');
  const [categoria, setCategoria] = useState('Personal');
  const [fechaLimite, setFechaLimite] = useState('');
  const [creando, setCreando] = useState(false);

  // Modal de edición (título y descripción)
  const [tareaEditando, setTareaEditando] = useState<Tarea | null>(null);
  const [editTitulo, setEditTitulo] = useState('');
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editPrioridad, setEditPrioridad] = useState<PrioridadTarea>('media');
  const [editCategoria, setEditCategoria] = useState('Personal');
  const [editFechaLimite, setEditFechaLimite] = useState('');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  // Modal de confirmación de eliminación
  const [tareaPorEliminar, setTareaPorEliminar] = useState<Tarea | null>(null);

  // Mensajes de confirmación y error
  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');

  useEffect(() => {
    if (!authLoading && !usuario) {
      router.replace('/login');
    }
  }, [authLoading, usuario, router]);

  const mostrarConfirmacion = (texto: string) => {
    setMensajeExito(texto);
    setMensajeError('');
  };

  const cargarTareas = async () => {
    setLoading(true);
    try {
      const res = await taskflowApi.getTareas({
        estado: filtroEstado,
        buscar: filtroBuscar,
      });
      setTareas(res.data);
    } catch (err: unknown) {
      setMensajeError(err instanceof Error ? err.message : 'Error al obtener las tareas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && usuario) {
      cargarTareas();
    }
  }, [authLoading, usuario, filtroEstado, filtroBuscar]);

  const handleCrearTarea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (titulo.trim().length < 3) {
      setMensajeError('El título de la tarea debe tener al menos 3 caracteres.');
      return;
    }

    setCreando(true);
    setMensajeError('');
    try {
      const res = await taskflowApi.crearTarea({
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        prioridad,
        categoria: categoria.trim() || 'Personal',
        fechaLimite,
      });
      setTitulo('');
      setDescripcion('');
      setPrioridad('media');
      setFechaLimite('');
      mostrarConfirmacion(res.message || 'Tarea creada correctamente.');
      cargarTareas();
    } catch (err: unknown) {
      setMensajeError(err instanceof Error ? err.message : 'No se pudo crear la tarea.');
    } finally {
      setCreando(false);
    }
  };

  const abrirModalEdicion = (t: Tarea) => {
    setTareaEditando(t);
    setEditTitulo(t.titulo);
    setEditDescripcion(t.descripcion || '');
    setEditPrioridad(t.prioridad);
    setEditCategoria(t.categoria || 'Personal');
    setEditFechaLimite(t.fechaLimite || '');
  };

  const handleGuardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tareaEditando) return;
    if (editTitulo.trim().length < 3) {
      setMensajeError('El título debe tener al menos 3 caracteres.');
      return;
    }

    setGuardandoEdicion(true);
    try {
      const res = await taskflowApi.actualizarTarea(tareaEditando._id, {
        titulo: editTitulo.trim(),
        descripcion: editDescripcion.trim(),
        prioridad: editPrioridad,
        categoria: editCategoria.trim() || 'Personal',
        fechaLimite: editFechaLimite,
      });
      setTareaEditando(null);
      mostrarConfirmacion(res.message || 'Tarea actualizada correctamente.');
      cargarTareas();
    } catch (err: unknown) {
      setMensajeError(err instanceof Error ? err.message : 'No se pudo actualizar la tarea.');
    } finally {
      setGuardandoEdicion(false);
    }
  };

  const handleToggleEstado = async (t: Tarea) => {
    const nuevoEstado = t.estado === 'completada' ? 'pendiente' : 'completada';
    try {
      const res = await taskflowApi.cambiarEstado(t._id, nuevoEstado);
      mostrarConfirmacion(res.message || 'Estado actualizado.');
      cargarTareas();
    } catch (err: unknown) {
      setMensajeError(err instanceof Error ? err.message : 'No se pudo actualizar el estado.');
    }
  };

  const confirmarEliminacion = async () => {
    if (!tareaPorEliminar) return;
    try {
      const res = await taskflowApi.eliminarTarea(tareaPorEliminar._id);
      setTareaPorEliminar(null);
      mostrarConfirmacion(res.message || 'Tarea eliminada correctamente.');
      cargarTareas();
    } catch (err: unknown) {
      setMensajeError(err instanceof Error ? err.message : 'No se pudo eliminar la tarea.');
    }
  };

  if (authLoading || !usuario) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem' }}>
        <div className="card">Verificando sesión...</div>
      </div>
    );
  }

  return (
    <section className="container" style={{ paddingTop: '2rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.7rem' }}>Gestión de Mis Tareas</h1>
        <p style={{ color: 'var(--muted)' }}>
          Crea, edita, marca como completadas o elimina tus actividades personales
        </p>
      </div>

      {mensajeExito && (
        <div className="alert alert-success" role="status">
          <span>✅ {mensajeExito}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setMensajeExito('')}>
            ✕
          </button>
        </div>
      )}

      {mensajeError && (
        <div className="alert alert-error" role="alert">
          <span>⚠️ {mensajeError}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setMensajeError('')}>
            ✕
          </button>
        </div>
      )}

      {/* Formulario para Crear Nueva Tarea */}
      <form onSubmit={handleCrearTarea} className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>➕ Registrar Nueva Tarea</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="nuevoTitulo">Título de la tarea *</label>
            <input
              id="nuevoTitulo"
              className="input"
              placeholder="Ej. Entregar informe final"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="nuevaPrioridad">Prioridad</label>
            <select
              id="nuevaPrioridad"
              className="select"
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value as PrioridadTarea)}
            >
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="nuevaCategoria">Categoría</label>
            <select
              id="nuevaCategoria"
              className="select"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            >
              <option value="Personal">Personal</option>
              <option value="Universidad">Universidad</option>
              <option value="Trabajo">Trabajo</option>
              <option value="Desarrollo">Desarrollo</option>
              <option value="Estudio">Estudio</option>
            </select>
          </div>

          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="nuevaFecha">Fecha límite (opcional)</label>
            <input
              id="nuevaFecha"
              type="date"
              className="input"
              value={fechaLimite}
              onChange={(e) => setFechaLimite(e.target.value)}
            />
          </div>
        </div>

        <div className="field" style={{ marginTop: '0.85rem' }}>
          <label htmlFor="nuevaDesc">Descripción</label>
          <textarea
            id="nuevaDesc"
            className="textarea"
            rows={2}
            placeholder="Añade detalles o notas sobre esta actividad..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={creando}>
          {creando ? 'Guardando en MongoDB...' : '+ Crear Tarea'}
        </button>
      </form>

      {/* Barra de Búsqueda y Filtro por Estado */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
          <input
            className="input"
            placeholder="🔎 Buscar tarea por título o descripción..."
            value={filtroBuscar}
            onChange={(e) => setFiltroBuscar(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {(['todas', 'pendiente', 'completada'] as const).map((est) => (
              <button
                key={est}
                type="button"
                onClick={() => setFiltroEstado(est)}
                className={`btn btn-sm ${filtroEstado === est ? 'btn-primary' : 'btn-outline'}`}
              >
                {est === 'todas' ? 'Todas' : est === 'pendiente' ? '⏳ Pendientes' : '✅ Completadas'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listado de Tareas del Usuario */}
      {loading ? (
        <div className="card">Cargando tus tareas...</div>
      ) : tareas.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--muted)' }}>
          No se encontraron tareas con los filtros seleccionados.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {tareas.map((t) => (
            <article
              key={t._id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                flexWrap: 'wrap',
                borderLeft: `5px solid ${t.estado === 'completada' ? 'var(--success)' : 'var(--primary)'}`,
              }}
            >
              <div style={{ flex: '1 1 320px' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                  <span className={`badge ${t.estado === 'completada' ? 'badge-completada' : 'badge-pendiente'}`}>
                    {t.estado === 'completada' ? '✓ Completada' : '⏳ Pendiente'}
                  </span>
                  <span className={`badge badge-${t.prioridad}`}>
                    Prioridad {t.prioridad}
                  </span>
                  <span className="badge badge-cat">{t.categoria}</span>
                  {t.fechaLimite && (
                    <span className="badge badge-baja">📅 {t.fechaLimite}</span>
                  )}
                </div>

                <h3
                  style={{
                    fontSize: '1.1rem',
                    marginBottom: '0.3rem',
                    textDecoration: t.estado === 'completada' ? 'line-through' : 'none',
                    color: t.estado === 'completada' ? 'var(--muted)' : 'var(--text)',
                  }}
                >
                  {t.titulo}
                </h3>

                {t.descripcion && (
                  <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{t.descripcion}</p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => handleToggleEstado(t)}
                  className={`btn btn-sm ${t.estado === 'completada' ? 'btn-outline' : 'btn-success'}`}
                >
                  {t.estado === 'completada' ? '↩ Marcar Pendiente' : '✓ Completar'}
                </button>
                <button
                  type="button"
                  onClick={() => abrirModalEdicion(t)}
                  className="btn btn-outline btn-sm"
                >
                  ✏️ Editar
                </button>
                <button
                  type="button"
                  onClick={() => setTareaPorEliminar(t)}
                  className="btn btn-danger btn-sm"
                >
                  🗑️ Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal para Editar Título y Descripción */}
      {tareaEditando && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>✏️ Editar Tarea</h2>
            <form onSubmit={handleGuardarEdicion}>
              <div className="field">
                <label htmlFor="editTitulo">Título *</label>
                <input
                  id="editTitulo"
                  className="input"
                  value={editTitulo}
                  onChange={(e) => setEditTitulo(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="editDesc">Descripción</label>
                <textarea
                  id="editDesc"
                  className="textarea"
                  rows={3}
                  value={editDescripcion}
                  onChange={(e) => setEditDescripcion(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="field">
                  <label htmlFor="editPrio">Prioridad</label>
                  <select
                    id="editPrio"
                    className="select"
                    value={editPrioridad}
                    onChange={(e) => setEditPrioridad(e.target.value as PrioridadTarea)}
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="editFecha">Fecha límite</label>
                  <input
                    id="editFecha"
                    type="date"
                    className="input"
                    value={editFechaLimite}
                    onChange={(e) => setEditFechaLimite(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setTareaEditando(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={guardandoEdicion}>
                  {guardandoEdicion ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmación para Eliminar */}
      {tareaPorEliminar && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.6rem' }}>🗑️ Confirmar eliminación</h2>
            <p style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>
              ¿Estás seguro de que deseas eliminar la tarea <strong>&ldquo;{tareaPorEliminar.titulo}&rdquo;</strong>?
              Esta acción no se puede deshacer.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setTareaPorEliminar(null)}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmarEliminacion}>
                Sí, eliminar tarea
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
