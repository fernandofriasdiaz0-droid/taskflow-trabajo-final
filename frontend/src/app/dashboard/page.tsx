'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { taskflowApi } from '../../services/api';
import { ResumenTareas } from '../../types/taskflow';

export default function DashboardPage() {
  const { usuario, loading: authLoading } = useAuth();
  const router = useRouter();

  const [resumen, setResumen] = useState<ResumenTareas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !usuario) {
      router.replace('/login');
    }
  }, [authLoading, usuario, router]);

  const cargarResumen = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await taskflowApi.getResumen();
      setResumen(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el resumen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && usuario) {
      cargarResumen();
    }
  }, [authLoading, usuario]);

  if (authLoading || !usuario) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem' }}>
        <div className="card">Verificando sesión de usuario...</div>
      </div>
    );
  }

  return (
    <section className="container" style={{ paddingTop: '2rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.7rem' }}>Hola, {usuario.nombre} 👋</h1>
          <p style={{ color: 'var(--muted)' }}>
            Panel principal (Dashboard) — Resumen exclusivo de tus actividades personales
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="button" onClick={cargarResumen} className="btn btn-outline">
            🔄 Actualizar
          </button>
          <Link href="/tareas" className="btn btn-primary">
            + Gestionar mis Tareas
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {loading || !resumen ? (
        <div className="card">Cargando resumen de tus tareas desde MongoDB...</div>
      ) : (
        <>
          <div className="kpi-grid">
            <article className="card kpi-card">
              <span>📋 Total de Tareas</span>
              <strong>{resumen.total}</strong>
              <small style={{ color: 'var(--muted)' }}>Registradas en tu cuenta</small>
            </article>

            <article className="card kpi-card">
              <span>⏳ Tareas Pendientes</span>
              <strong style={{ color: '#d97706' }}>{resumen.pendientes}</strong>
              <small style={{ color: 'var(--muted)' }}>Por realizar</small>
            </article>

            <article className="card kpi-card">
              <span>✅ Tareas Completadas</span>
              <strong style={{ color: 'var(--success)' }}>{resumen.completadas}</strong>
              <small style={{ color: 'var(--muted)' }}>Finalizadas con éxito</small>
            </article>

            <article className="card kpi-card">
              <span>📈 Nivel de Avance</span>
              <strong style={{ color: 'var(--primary)' }}>{resumen.porcentajeCompletado}%</strong>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${resumen.porcentajeCompletado}%` }} />
              </div>
            </article>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.15rem' }}>Actividades Recientes</h2>
                <Link href="/tareas" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.88rem' }}>
                  Ver todas →
                </Link>
              </div>

              {resumen.recientes.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                  Aún no has registrado tareas. ¡Crea tu primera actividad desde Gestión de Tareas!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {resumen.recientes.map((t) => (
                    <div
                      key={t._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem',
                        border: '1px solid var(--border)',
                        borderRadius: '10px',
                        gap: '0.75rem',
                      }}
                    >
                      <div>
                        <strong
                          style={{
                            display: 'block',
                            fontSize: '0.93rem',
                            textDecoration: t.estado === 'completada' ? 'line-through' : 'none',
                            color: t.estado === 'completada' ? 'var(--muted)' : 'var(--text)',
                          }}
                        >
                          {t.titulo}
                        </strong>
                        <small style={{ color: 'var(--muted)' }}>
                          {t.categoria} {t.fechaLimite ? `· Vence: ${t.fechaLimite}` : ''}
                        </small>
                      </div>
                      <span className={`badge ${t.estado === 'completada' ? 'badge-completada' : 'badge-pendiente'}`}>
                        {t.estado === 'completada' ? 'Completada' : 'Pendiente'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Pendientes por Prioridad</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#fef2f2', borderRadius: '10px' }}>
                  <span className="badge badge-alta">🔥 Prioridad Alta</span>
                  <strong>{resumen.porPrioridad.alta} pendientes</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#eef2ff', borderRadius: '10px' }}>
                  <span className="badge badge-media">⚡ Prioridad Media</span>
                  <strong>{resumen.porPrioridad.media} pendientes</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: '#f8fafc', borderRadius: '10px' }}>
                  <span className="badge badge-baja">🌱 Prioridad Baja</span>
                  <strong>{resumen.porPrioridad.baja} pendientes</strong>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
