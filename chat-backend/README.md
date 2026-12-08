# Chat backend — API REST y Socket.IO

**Repositorio:** <https://github.com/WilsonPinos/chat-tiempo-real>

Backend MVC del chat en tiempo real construido con **Bun**, **Express 5**, **Socket.IO 4**, **Prisma 7** y **PostgreSQL 17**. REST y Socket.IO comparten los mismos servicios de autenticación, permisos y persistencia.

## Requisitos

- [Bun](https://bun.com) 1.4 o superior.
- Docker Desktop con Docker Compose.
- PostgreSQL (se levanta con el `docker-compose.yaml` incluido).

## Configuración

Copia el archivo de ejemplo y completa los valores:

```bash
cp .env.example .env
```

Variables:

| Variable | Descripción |
| --- | --- |
| `PORT` | Puerto del servidor HTTP y Socket.IO. |
| `DATABASE_URL` | Cadena de conexión de PostgreSQL. |
| `JWT_SECRET` | Clave de firma del JWT, de al menos 32 caracteres. |
| `CLIENT_ORIGIN` | Origen permitido para CORS: `http://localhost:5173`. |

No subas `.env` al repositorio.

## Base de datos

Desde esta carpeta:

```bash
docker compose up -d
docker compose ps
bun install
bun run db:generate
```

Si la base es nueva:

```bash
bun run db:migrate --name init
```

La migración `prisma/migrations/20261027214828_init` crea las tablas `User`, `Conversation`, `ConversationMember` y `Message`.

Para inspeccionar la base:

```bash
bun run db:studio
```

## Inicio

```bash
bun run dev
```

Comprobar:

```bash
curl http://localhost:3000/api/health
```

Respuesta esperada: `{"status":"ok"}`. El servidor HTTP y Socket.IO comparten el mismo puerto (`3000`).

## API REST

Todas las rutas de chat requieren `Authorization: Bearer TOKEN`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Registro; devuelve `{ user, token }`. |
| `POST` | `/api/auth/login` | Login; devuelve `{ user, token }`. |
| `GET` | `/api/users` | Usuarios disponibles, sin contraseñas. |
| `GET` | `/api/conversations` | Conversaciones del usuario autenticado. |
| `POST` | `/api/conversations` | Crear conversación con `{ title, memberIds }`. |
| `GET` | `/api/conversations/:id/messages?limit=30` | Historial paginado; devuelve `{ messages, nextCursor }`. |
| `POST` | `/api/conversations/:id/messages` | Guardar mensaje por REST y emitir `message:new`. |
| `GET` | `/api/health` | Comprobar conexión con PostgreSQL. |

Errores habituales: `400` datos inválidos, `401` token ausente o inválido, `403` conversación ajena, `409` correo duplicado, `500` error interno.

## Socket.IO

- Conexión: `io("http://localhost:3000", { auth: { token } })`.
- El servidor verifica el JWT al conectar y une el socket a la sala `user:ID`.
- Envío: `message:send` con `{ conversationId, content }`.
- Confirmación: `{ ok: true, message }` o `{ ok: false, error }`.
- Recepción: `message:new` con el mensaje guardado.
- El mensaje se guarda antes de emitir; si la emisión falla, queda en PostgreSQL y se recupera por REST.
- `senderId` se obtiene del JWT, nunca del cuerpo del mensaje.

## Prueba de chat por terminal

Con el servidor en marcha y dos usuarios ya registrados:

```bash
bun run test:chat "TOKEN_DEL_USUARIO" "ID_DE_LA_CONVERSACION"
```

Abre dos terminales con tokens de participantes distintos y el mismo ID de conversación. Escribe en una y observa la recepción en la otra. Para comprobar la recuperación, desconecta un cliente, envía desde el otro y vuelve a consultar el historial REST.

## Evidencias y entrega

- `../Informes PDF/INFORME-BACKEND.pdf` - informe del backend con arquitectura, matriz de pruebas, figuras y respuestas de análisis. Las capturas están saneadas: no muestran tokens, contraseñas ni correos de las cuentas de prueba.
- `evidencias/pruebas-contrato.txt` - comprobaciones REST + Socket.IO.
- `evidencias/prueba-403.txt` - acceso de un tercero a una conversación ajena.
- `../postman/chat-backend.postman_collection.json` - colección de apoyo sin tokens ni contraseñas.
- No se incluyen `node_modules/`, `.env` ni tokens en la entrega.

## Estructura

```text
chat-backend/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── scripts/
│   └── test-chat.js
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   ├── sockets/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── .env.example
├── docker-compose.yaml
├── bun.lock
├── package.json
├── prisma.config.js
└── README.md
```
