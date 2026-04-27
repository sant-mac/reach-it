# Reach It

Reach It es un MVP web para gestionar habitos diarios, registrar cumplimiento y visualizar rachas de constancia

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Base de datos: SQLite
- Autenticacion: JWT + bcrypt

## Ejecutar el proyecto

1. Instala dependencias:

```bash
npm run install:all
```

2. Crea el admin inicial:

```bash
npm run seed:admin
```

3. Levanta el backend:

```bash
npm run dev:backend
```

4. En otra terminal, levanta el frontend:

```bash
npm run dev:frontend
```

## Accesos

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- Admin por defecto:
  - Email: `admin@reachit.com`
  - Password: `admin123`

## Modulos incluidos

### Usuario

- Registro e inicio de sesion
- Crear, editar y eliminar habitos
- Evitar habitos duplicados por titulo
- Marcar o desmarcar cumplimiento diario
- Ver racha actual y mejor racha por habito
- Ver perfil con resumen general y mejor habito

### Admin

- Iniciar sesion como administrador
- Ver listado de usuarios registrados
- Ver habitos de cada usuario

## Como funciona el check-in

El check-in **no se hace al iniciar sesion**. Solo se registra cuando el usuario pulsa el boton `Marcar hoy` en el dashboard.

Ese flujo llama al endpoint:

- `POST /habits/:id/check-in`

## Sistema de rachas

- Si un habito se marca en dias consecutivos, la racha actual aumenta.
- Si se deja pasar un dia sin marcarlo, la racha actual se rompe.
- La mejor racha conserva el valor maximo historico del habito.

## Probar rachas con fechas manuales

El backend permite enviar una fecha manual en el check-in para pruebas:

```bash
curl -X POST http://localhost:4000/habits/HABIT_ID/check-in \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN" \
  -d '{"date":"2026-04-25","completed":true}'
```

Esto sirve para simular dias consecutivos o dejar huecos y comprobar si una racha se pierde.

## API principal

### Auth

- `POST /auth/register`
- `POST /auth/login`

### Habitos

- `GET /habits`
- `POST /habits`
- `PUT /habits/:id`
- `DELETE /habits/:id`
- `POST /habits/:id/check-in`
- `GET /habits/:id/streak`

### Perfil

- `GET /profile/summary`

### Admin

- `GET /admin/users`
- `GET /admin/users/:id/habits`

## Validaciones incluidas

- Nombre obligatorio en registro
- Email valido
- Contrasena minima de 6 caracteres
- Titulo obligatorio para habitos
- No permitir habitos repetidos para el mismo usuario
- Proteccion de rutas por autenticacion y rol

## Estado actual del MVP

Este proyecto cumple una primera version funcional para:

- gestionar habitos
- registrar actividad diaria
- mostrar rachas y progreso
- almacenar informacion con seguridad basica
- probar y mejorar la experiencia de usuario
