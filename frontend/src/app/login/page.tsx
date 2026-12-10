'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Credenciales inválidas.');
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
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Iniciar Sesión</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
            Accede a tu espacio privado de actividades en TaskFlow
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>⚠️ {error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="fernando@taskflow.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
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

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Verificando acceso...' : 'Ingresar a TaskFlow'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <small style={{ display: 'block', color: 'var(--muted)', marginBottom: '0.5rem', textAlign: 'center' }}>
            Cuentas de demostración (para probar aislamiento entre usuarios):
          </small>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setEmail('fernando@taskflow.com');
                setPassword('Task123!');
              }}
            >
              👤 Usuario 1 (Fernando)
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setEmail('maria@taskflow.com');
                setPassword('Task123!');
              }}
            >
              👤 Usuario 2 (María)
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
          ¿Aún no tienes cuenta?{' '}
          <Link href="/registro" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Regístrate gratis
          </Link>
        </p>
      </div>
    </section>
  );
}
