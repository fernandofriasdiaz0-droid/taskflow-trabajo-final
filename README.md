# ✓ TaskFlow — Aplicación Web Full Stack de Gestión Personal de Tareas

> **Trabajo Final — Desarrollo Web Full Stack**  
> **Autor:** Jose Fernando Frias Diaz (`@fernandofriasdiaz0-droid`)  
> **Repositorio GitHub:** [`https://github.com/fernandofriasdiaz0-droid/taskflow-trabajo-final`](https://github.com/fernandofriasdiaz0-droid/taskflow-trabajo-final)  
> **Aplicación Publicada en la Nube (Next.js en Vercel):** [`https://taskflow-trabajo-final.vercel.app`](https://taskflow-trabajo-final.vercel.app)  
> **Servidor API REST (Node.js/Express en Render + MongoDB Atlas):** [`https://taskflow-backend-api-rdtt.onrender.com/api/health`](https://taskflow-backend-api-rdtt.onrender.com/api/health)  
> **Stack:** Node.js + Express + TypeScript + MongoDB (Mongoose) + React / **Next.js** + HTML5 & CSS3 + JWT & Bcrypt

---

## 1. Descripción del Proyecto

**TaskFlow** es una aplicación web Full Stack diseñada para la administración personal y privada de actividades. Permite a cualquier usuario crear una cuenta, iniciar sesión mediante autenticación **JWT**, visualizar métricas de progreso en su **Dashboard** y gestionar sus propias tareas (**crear, listar, editar título/descripción, marcar como completada/pendiente y eliminar con confirmación**).

Cada tarea se almacena en **MongoDB** vinculada mediante `ObjectId` (`usuarioId`) al usuario que la creó, garantizando **separación estricta entre usuarios**: ningún usuario puede consultar, modificar ni eliminar tareas ajenas.

---

## 2. Estructura del Proyecto

```text
taskflow-trabajo-final/
├── backend/                          # Servidor Node.js + Express + TypeScript + Mongoose
│   ├── src/
│   │   ├── config/database.ts        # Conexión a MongoDB Atlas / Local
│   │   ├── models/
│   │   │   ├── usuario.model.ts      # Modelo Usuario con hash bcrypt pre-save
│   │   │   └── tarea.model.ts        # Modelo Tarea referenciado a Usuario (usuarioId)
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts    # Registro, Login y Perfil
│   │   │   └── tarea.controller.ts   # CRUD completo + Resumen Dashboard + Aislamiento por usuario
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts    # Verificación de token Bearer JWT
│   │   │   └── error.middleware.ts   # Manejo centralizado de errores HTTP y Mongoose
│   │   ├── routes/
│   │   │   ├── auth.routes.ts        # /api/auth/*
│   │   │   └── tarea.routes.ts       # /api/tareas/* (rutas protegidas)
│   │   ├── seeds/seedData.ts         # Datos iniciales de demostración (2 usuarios separados)
│   │   └── server.ts                 # Configuración Express, CORS, Seguridad y arranque
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/                         # Interfaz React + Next.js (App Router) + HTML5 + CSS3
│   ├── src/
│   │   ├── app/
│   │   │   ├── registro/page.tsx     # Pantalla de Registro con validaciones
│   │   │   ├── login/page.tsx        # Pantalla de Inicio de Sesión
│   │   │   ├── dashboard/page.tsx    # Pantalla Dashboard (pendientes, completadas, avance %)
│   │   │   └── tareas/page.tsx       # Pantalla Gestión de Tareas (CRUD + filtros + modales)
│   │   ├── components/Navbar.tsx     # Barra de navegación adaptable a móviles
│   │   ├── context/AuthContext.tsx   # Gestión global de sesión y cierre de sesión
│   │   └── services/api.ts           # Consumo de API REST con token JWT
│   ├── .env.example
│   ├── next.config.mjs
│   └── package.json
├── render.yaml                       # Configuración de producción para Render
├── .gitignore                        # Excluye node_modules, .next, dist y archivos .env
└── package.json                      # Scripts unificados de instalación y ejecución
```

---

## 3. Instalación y Ejecución Local

### Requisitos
- **Node.js** v18+
- **MongoDB** local o cadena `MONGODB_URI` de **MongoDB Atlas**

### Pasos
1. Instalar dependencias de backend y frontend:
   ```bash
   npm run install:all
   ```
2. Configurar variables de entorno:
   - Copiar `backend/.env.example` a `backend/.env`
   - Copiar `frontend/.env.example` a `frontend/.env.local`
3. Iniciar ambos servidores (o presionar **`Ctrl + Shift + B`** en VS Code):
   ```bash
   # Terminal 1 — Backend API REST (http://localhost:4000)
   npm run dev:backend

   # Terminal 2 — Frontend Next.js (http://localhost:3000)
   npm run dev:frontend
   ```

---

## 4. Cuentas de Prueba (Verificación de Separación de Usuarios)

| Usuario | Correo | Contraseña | Propósito |
| :--- | :--- | :--- | :--- |
| **Usuario 1** | `fernando@taskflow.com` | `Task123!` | Cuenta con 5 tareas propias (3 pendientes, 2 completadas) |
| **Usuario 2** | `maria@taskflow.com` | `Task123!` | Cuenta independiente con 2 tareas propias distintas |

---

## 5. Endpoints Principales de la API REST

| Método | Ruta | Autenticación | Descripción |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Público | Estado del servidor y conexión a MongoDB |
| `POST` | `/api/auth/register` | Público | Registro de usuario con validación y hash `bcrypt` |
| `POST` | `/api/auth/login` | Público | Inicio de sesión y emisión de token `JWT` |
| `GET` | `/api/auth/perfil` | Bearer JWT | Datos del usuario autenticado |
| `GET` | `/api/tareas/resumen` | Bearer JWT | Métricas del Dashboard exclusivas del usuario |
| `GET` | `/api/tareas` | Bearer JWT | Lista y filtra únicamente las tareas del usuario |
| `POST` | `/api/tareas` | Bearer JWT | Crea una nueva tarea asociada a `req.usuario.id` |
| `PUT` | `/api/tareas/:id` | Bearer JWT | Edita título, descripción y prioridad (verifica propiedad) |
| `PATCH` | `/api/tareas/:id/estado` | Bearer JWT | Marca tarea como `pendiente` o `completada` |
| `DELETE` | `/api/tareas/:id` | Bearer JWT | Elimina una tarea propia del usuario |
