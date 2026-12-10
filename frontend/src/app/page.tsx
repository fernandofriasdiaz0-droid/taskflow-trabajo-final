'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { usuario } = useAuth();

  return (
    <section className="container" style={{ paddingTop: '3.5rem', paddingBottom: '2rem' }}>
      <div
        className="card"
        style={{
          padding: '3rem 2rem',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          color: '#ffffff',
          border: 'none',
          marginBottom: '2rem',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            background: 'rgba(255,255,255,0.18)',
            padding: '0.3rem 0.9rem',
            borderRadius: '999px',
            fontSize: '0.82rem',
            fontWeight: 700,
            marginBottom: '1rem',
          }}
        >
          ✓ Productividad Personal Segura con JWT + MongoDB
        </span>
        <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.8rem)', fontWeight: 800, marginBottom: '0.85rem', lineHeight: 1.2 }}>
          Organiza tus actividades diarias con TaskFlow
        </h1>
        <p style={{ maxWidth: '640px', margin: '0 auto 1.75rem', color: '#e0e7ff', fontSize: '1.05rem' }}>
          Registra tus tareas, edita detalles, controla tu avance desde el Dashboard y mantén tu espacio personal
          100% privado y sincronizado en la nube.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {usuario ? (
            <>
              <Link href="/dashboard" className="btn" style={{ background: '#ffffff', color: '#4f46e5' }}>
                📊 Ir a mi Dashboard
              </Link>
              <Link href="/tareas" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
                📝 Gestionar mis Tareas
              </Link>
            </>
          ) : (
            <>
              <Link href="/registro" className="btn" style={{ background: '#ffffff', color: '#4f46e5' }}>
                🚀 Comenzar Gratis (Registro)
              </Link>
              <Link href="/login" className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
                🔐 Iniciar Sesión
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <article className="card">
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--primary)' }}>🔒 Privacidad por Usuario</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Contraseñas encriptadas con <strong>bcrypt</strong>, sesiones con <strong>JWT</strong> y aislamiento total:
            cada usuario administra únicamente sus propias tareas.
          </p>
        </article>
        <article className="card">
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--primary)' }}>📊 Dashboard en Tiempo Real</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Visualiza al instante cuántas actividades tienes pendientes, cuántas completaste y tu porcentaje de avance.
          </p>
        </article>
        <article className="card">
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--primary)' }}>📱 Adaptable a Móviles</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Construido con <strong>Next.js (React)</strong>, HTML5 semántico y CSS3 responsive conectado a MongoDB.
          </p>
        </article>
      </div>
    </section>
  );
}
