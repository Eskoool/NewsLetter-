# 📰 Bits de conocimiento - Newsletter Personal

Newsletter web responsive y moderna con sistema de gestión de contenido, suscripciones y panel de administración.

## ✨ Características

### Para Usuarios
- 📱 **Diseño Responsive** - Perfectamente adaptado a móviles, tablets y escritorio
- 📬 **Suscripción a Newsletter** - Recibe contenido directamente en tu email
- 👍 **Sistema de Votación** - Vota las publicaciones que más te gusten
- 💬 **Comentarios** - Participa en la conversación
- 🔗 **Compartir en Redes Sociales** - Twitter, Facebook, LinkedIn, WhatsApp
- 🔐 **Autenticación Segura** - Sistema de registro y login con JWT

### Para Administradores
- ✏️ **Editor de Contenido Rico** - Texto, imágenes y videos
- 📊 **Panel de Estadísticas** - Visualiza métricas en tiempo real
- 🎯 **Gestión de Publicaciones** - CRUD completo
- 👥 **Gestión de Suscriptores** - Control total de la base de datos
- 🚀 **Publicación Inmediata o Borradores** - Control total del flujo de trabajo

### Integraciones
- 🔄 **n8n Webhooks** - Automatización de emails y workflows
- 🎨 **Identidad Visual Única** - Logo y diseño personalizado

## 🛠️ Stack Tecnológico

### Backend
- Node.js + Express
- SQLite (escalable a PostgreSQL)
- JWT para autenticación
- bcryptjs para encriptación

### Frontend
- HTML5 + CSS3 + JavaScript Vanilla
- Diseño Mobile-First
- API REST para comunicación

## 📦 Instalación

### Requisitos Previos
- Node.js 16+ y npm
- Git

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/NewsLetter-.git
cd NewsLetter-
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Edita el archivo `.env` con tus configuraciones.

4. **Inicializar la base de datos**
```bash
npm run init-db
```

5. **Iniciar el servidor**
```bash
npm run dev
```

6. **Abrir en el navegador**
```
http://localhost:3000
```

## 🎯 Uso

### Acceso al Panel de Administrador

1. Ve a `http://localhost:3000`
2. Haz clic en "Iniciar Sesión"
3. Usa las credenciales por defecto:
   - Email: `admin@bitsdeconocimiento.com`
   - Contraseña: `Admin123!`
4. Haz clic en "Panel Admin" en el menú

### Crear una Publicación

1. Accede al panel de administrador
2. Haz clic en "Nueva Publicación"
3. Completa el formulario
4. Haz clic en "Guardar Publicación"

## 📁 Estructura del Proyecto

```
NewsLetter-/
├── backend/          # Servidor Node.js
├── frontend/         # Aplicación web
├── .env             # Variables de entorno
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil

### Publicaciones
- `GET /api/posts` - Listar publicaciones
- `POST /api/posts` - Crear publicación (admin)
- `PUT /api/posts/:id` - Actualizar publicación (admin)
- `DELETE /api/posts/:id` - Eliminar publicación (admin)

### Comentarios
- `GET /api/comments/post/:postId` - Obtener comentarios
- `POST /api/comments/post/:postId` - Crear comentario

### Suscripciones
- `POST /api/subscriptions/subscribe` - Suscribirse
- `POST /api/subscriptions/confirm` - Confirmar suscripción
- `GET /api/subscriptions` - Listar suscriptores (admin)

## 🚀 Despliegue en Producción

Cambia las siguientes variables en `.env`:
```env
NODE_ENV=production
JWT_SECRET=clave-super-segura-aleatoria
ADMIN_PASSWORD=contraseña-muy-segura
```

## 📝 Licencia

Este proyecto está bajo la licencia MIT.

---

**¡Hecho con ❤️ para compartir conocimiento!**