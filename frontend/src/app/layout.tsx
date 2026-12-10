import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';

export const metadata: Metadata = {
  title: 'TaskFlow — Gestión Personal de Tareas',
  description:
    'Aplicación web Full Stack con Next.js, Node.js, TypeScript, MongoDB y autenticación JWT para gestión personal de tareas.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="footer">
            <div className="container">
              <strong>TaskFlow v1.0</strong> — Trabajo Final Full Stack (Next.js + Node.js + TypeScript + MongoDB + JWT/Bcrypt) · Jose Fernando Frias Diaz
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
