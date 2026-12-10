'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function RegistroPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (nombre.trim().length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener como mínimo 6 caracteres.');
      return;
    }
    if (password !== confirmarPassword) {
      setError('Las contraseñas ingresadas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await register(nombre.trim(), email.trim(), password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo completar el registro.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container" style={{ paddingTop: '2.5rem', maxWidth: '460px' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span className="brand-icon" style={{ width: '44px', height: '44px', fontSize: '1.3rem', marginBottom: '0.6rem' }}>
            ✓
          </span>
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Crear Cuenta en TaskFlow</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Regístrate para gestionar tus tareas personales de forma segura
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>⚠️ {error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="nombre">Nombre completo *</label>
            <input
              id="nombre"
              type="text"
              className="input"
              placeholder="Ej. Fernando Frías"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">Correo electrónico *</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="usuario@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña (mínimo 6 caracteres) *</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="confirmar">Confirmar contraseña *</label>
            <input
              id="confirmar"
              type="password"
              className="input"
              placeholder="••••••••"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Registrando cuenta...' : 'Crear mi cuenta'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
          ¿Ya tienes una cuenta?{' '}
          <Link href="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </section>
  );
}
