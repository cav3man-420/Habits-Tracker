# Habit Tracker - Web App con Supabase

Aplicación de seguimiento de hábitos con backend en Supabase para acceso desde cualquier dispositivo.

## Configuración de Supabase

### 1. Crear proyecto en Supabase
1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto
3. Espera a que el proyecto esté listo (2-3 minutos)

### 2. Configurar base de datos
1. Ve al SQL Editor en el dashboard de Supabase
2. Copia y ejecuta el contenido del archivo `supabase-schema.sql`
3. Esto creará las tablas `habits` y `events` con las políticas de seguridad necesarias

### 3. Habilitar autenticación
1. Ve a Authentication > Providers en el dashboard
2. Habilita "Email" provider (ya está habilitado por defecto)
3. Configura las opciones de email según tus necesidades

### 4. Obtener credenciales
1. Ve a Project Settings > API en el dashboard
2. Copia:
   - `Project URL` (para VITE_SUPABASE_URL)
   - `anon public key` (para VITE_SUPABASE_ANON_KEY)

### 5. Configurar variables de entorno
1. Copia `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edita `.env` con tus credenciales:
   ```
   VITE_SUPABASE_URL=tu_project_url
   VITE_SUPABASE_ANON_KEY=tu_anon_key
   ```

### 6. Instalar dependencias
```bash
npm install
```

### 7. Ejecutar localmente
```bash
npm run dev
```

## Deployment en Vercel

### Opción 1: Desde GitHub
1. Sube tu código a GitHub (asegúrate de NO subir el archivo `.env`)
2. Ve a [vercel.com](https://vercel.com) e importa tu repositorio
3. En Vercel, agrega las variables de entorno:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

### Opción 2: Desde CLI
```bash
npm install -g vercel
vercel
```
Agrega las variables de entorno cuando te las pida.

## Deployment en Netlify

### Desde GitHub
1. Sube tu código a GitHub
2. Ve a [netlify.com](https://netlify.com) e importa tu repositorio
3. Configura:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Agrega las variables de entorno en Site Settings > Environment Variables
5. Deploy

## Primer uso

1. Regístrate en la app con tu email
2. Supabase enviará un email de confirmación
3. Confirma tu email
4. Inicia sesión
5. Empieza a agregar hábitos

## Estructura del proyecto

- `src/lib/supabase.js` - Cliente de Supabase
- `src/context/AuthContext.jsx` - Autenticación con Supabase
- `src/hooks/useHabitTracker.js` - Lógica de hábitos con Supabase
- `supabase-schema.sql` - Esquema de base de datos

## Seguridad

- Row Level Security (RLS) habilitado en todas las tablas
- Los usuarios solo pueden ver/modificar sus propios datos
- Las credenciales están en variables de entorno (nunca en el código)

## Troubleshooting

### Error: "Invalid JWT"
- Verifica que las credenciales en `.env` sean correctas
- Asegúrate de que el proyecto de Supabase esté activo

### Error: "Table not found"
- Ejecuta el script SQL en el SQL Editor de Supabase
- Verifica que las tablas se hayan creado correctamente

### Los datos no se guardan
- Verifica que estés logueado
- Revisa la consola del navegador para errores
- Verifica las políticas RLS en Supabase
