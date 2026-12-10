'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { usuario, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href={usuario ? '/dashboard' : '/'} className="brand">
          <span className="brand-icon">✓</span>
          <span>TaskFlow</span>
        </Link>

        <nav className="nav-links" aria-label="Navegación principal">
          {usuario ? (
            <>
              <Link
                href="/dashboard"
                className={`nav-item ${pathname === '/dashboard' ? 'active' : ''}`}
              >
                📊 Dashboard
              </Link>
              <Link
                href="/tareas"
                className={`nav-item ${pathname === '/tareas' ? 'active' : ''}`}
              >
                📝 Gestión de Tareas
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginLeft: '0.25rem' }}>
                <span className="badge badge-media" title={usuario.email}>
                  👤 {usuario.nombre.split(' ')[0]}
                </span>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                  Cerrar Sesión
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className={`nav-item ${pathname === '/login' ? 'active' : ''}`}>
                Iniciar Sesión
              </Link>
              <Link href="/registro" className="btn btn-primary btn-sm">
                Crear Cuenta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
