# Chat en tiempo real — Frontend + Backend

Aplicación de chat en tiempo real con autenticación JWT, conversaciones, historial persistente y mensajes mediante Socket.IO.

**Autor:** Wilson Eduardo Pinos Zúñiga  
**Repositorio:** <https://github.com/WilsonPinos/chat-tiempo-real>

## Estructura

```text
chat-tiempo-real/
├── chat-backend/        # Bun + Express + Socket.IO + Prisma + PostgreSQL
├── chat-frontend/       # React + Vite + Tailwind CSS + Socket.IO Client
├── Informes PDF/       # Informes del frontend y backend
├── postman/             # Colección de la API REST
└── README.md
```

## Tecnologías

- **Backend:** Bun, Express 5, Socket.IO 4, Prisma 7, PostgreSQL 17, JWT, bcryptjs y Zod.
- **Frontend:** React 19, Vite, Tailwind CSS 4 y Socket.IO Client 4.

## Backend

```bash
cd chat-backend
cp .env.example .env
# Completa DATABASE_URL, JWT_SECRET y CLIENT_ORIGIN
docker compose up -d
bun install
bun run db:generate
bun run db:migrate --name init   # solo si la base es nueva
bun run dev
```

Comprobar:

```bash
curl http://localhost:3000/api/health
```

Más detalles en [`chat-backend/README.md`](chat-backend/README.md).

## Frontend

En otra terminal:

```bash
cd chat-frontend
bun install
cp .env.example .env.local
bun --bun run dev --host localhost --port 5173 --strictPort
```

Abrir <http://localhost:5173> en dos pestañas o en una ventana normal y otra privada.

Más detalles en [`chat-frontend/README.md`](chat-frontend/README.md).

## Informes

- [Informe del frontend (PDF)](<Informes PDF/INFORME-FRONTEND.pdf>)
- [Informe del backend (PDF)](<Informes PDF/INFORME-BACKEND.pdf>)

## Postman

La colección está en [`postman/chat-backend.postman_collection.json`](postman/chat-backend.postman_collection.json). No contiene tokens vigentes ni contraseñas.

## Seguridad

- No se incluyen `.env`, `.env.local`, `node_modules` ni `dist`.
- Los secretos se configuran localmente a partir de los archivos `.env.example`.
- Las capturas de los informes están saneadas: no muestran tokens, contraseñas ni correos de las cuentas de prueba.
- Las cuentas temporales usadas en las pruebas fueron eliminadas de PostgreSQL.
