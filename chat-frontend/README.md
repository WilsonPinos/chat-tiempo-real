# Chat en tiempo real — Frontend

**Repositorio:** <https://github.com/WilsonPinos/chat-tiempo-real>

Cliente web del backend MVC de chat. Está construido con **React 19**, **Vite**, **Tailwind CSS 4** y **Socket.IO**, y consume la API REST y los eventos del backend existente.

## Requisitos

- [Bun](https://bun.com) 1.4 o superior.
- Backend del chat en marcha en `http://localhost:3000`.
- PostgreSQL disponible (el backend lo gestiona con Docker Compose).

## Puesta en marcha

### 1. Backend

Desde la carpeta del backend:

```bash
docker compose up -d
bun install
bun run db:generate
bun run dev
```

Comprueba que responde:

```bash
curl http://localhost:3000/api/health
```

Debe devolver `{"status":"ok"}`.

> Si ya existe un contenedor llamado `postgres`, puedes reutilizarlo con `docker start postgres` en lugar de volver a ejecutar Compose.

### 2. Frontend

Desde esta carpeta:

```bash
bun install
cp .env.example .env.local
bun --bun run dev --host localhost --port 5173 --strictPort
```

Abre <http://localhost:5173>. Para probar dos usuarios, usa dos pestañas o una ventana normal y otra privada: la sesión se guarda en `sessionStorage`, por lo que cada pestaña mantiene su propia cuenta.

### 3. Compilar

```bash
bun --bun run build
```

El resultado queda en `dist/`.

## Variables de entorno

`.env.example`:

```dotenv
VITE_BACKEND_URL=http://localhost:3000
```

- `.env.local` es local y está excluido por `.gitignore`.
- Vite solo expone al navegador las variables que empiezan por `VITE_`.
- `JWT_SECRET` y `DATABASE_URL` se quedan únicamente en el backend.

## Estructura

```text
frontend/
├── src/
│   ├── components/
│   │   ├── AuthForm.jsx
│   │   ├── Chat.jsx
│   │   ├── ConnectionBadge.jsx
│   │   ├── ConversationSidebar.jsx
│   │   ├── MessageComposer.jsx
│   │   └── MessageList.jsx
│   ├── hooks/
│   │   └── useChatSocket.js
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

`Chat` concentra el estado y pasa datos a los componentes hijos mediante props. Las acciones suben con callbacks (`onSelect`, `onSend`, `onCreate`, etc.). `api.js` centraliza las solicitudes REST y `useChatSocket.js` gestiona el ciclo de vida de Socket.IO.

## Contrato del backend que se consume

| Operación | Ruta | Respuesta utilizada |
| --- | --- | --- |
| Registro | `POST /api/auth/register` | `{ user, token }` |
| Login | `POST /api/auth/login` | `{ user, token }` |
| Usuarios | `GET /api/users` | `{ users: [...] }` |
| Conversaciones | `GET /api/conversations` | `{ conversations: [...] }` |
| Crear conversación | `POST /api/conversations` | `{ conversation }` |
| Historial | `GET /api/conversations/:id/messages?limit=30` | `{ messages, nextCursor }` |
| Enviar por REST | `POST /api/conversations/:id/messages` | `{ message }` |

Todas las rutas de chat requieren `Authorization: Bearer TOKEN`. Los errores del backend llegan como `{ error }` o `{ error, details }`; `api.js` los convierte en `Error` con `status`.

### Socket.IO

- URL: `VITE_BACKEND_URL` (sin `/api`).
- Autenticación: `io(BACKEND_URL, { auth: { token } })`.
- Envío: `message:send` con `{ conversationId, content }` y confirmación `{ ok, message }` o `{ ok: false, error }`.
- Recepción: `message:new` con el mensaje guardado.

El mensaje se pinta al recibir `message:new` y también al recibir la confirmación del emisor. `mergeMessages` combina por `message.id`, de modo que nunca se duplica. Al reconectar (`connectionCount`), la conversación abierta vuelve a consultar el historial por REST.

## Pruebas realizadas

Todas las pruebas se ejecutaron contra el backend real y PostgreSQL:

| Prueba | Resultado | Evidencia |
| --- | --- | --- |
| Registro e inicio de sesión | Correcto: se crean cuentas y la sesión sobrevive a la recarga de la pestaña. | Prueba de API y UI. |
| Envío bidireccional | Correcto: Ana y Luis se ven sin recargar y cada mensaje aparece una sola vez. | Prueba de UI con dos pestañas. |
| Persistencia | Correcto: tras recargar, el historial vuelve desde PostgreSQL. | Prueba de UI tras recarga. |
| Reconexión | Correcto: al recargar, el socket vuelve a conectar y se refresca el historial abierto. | Prueba de UI y reinicio del backend. |
| Acceso ajeno | Correcto: un tercer usuario recibe HTTP 403 al leer y al escribir; el mensaje no se guarda. | Prueba REST con un tercer usuario. |
| Diseño adaptable | Correcto: a 390 px los paneles se apilan y no hay desbordamiento horizontal. | Prueba de UI a 390 px. |
| Entrada vacía | Correcto: el botón se desactiva con espacios y el backend rechaza el mensaje vacío por Socket.IO. | Prueba de UI y validación del backend. |
| Cruce REST y socket | Correcto: un mensaje enviado por REST llega a la otra sesión por `message:new`. | Prueba REST + Socket.IO. |

La prueba técnica automatizada cubrió además: health, formas de respuesta `{ users }` / `{ conversations }` / `{ conversation }`, autenticación de Socket.IO, rechazo de token inválido y no duplicación en el historial. Resultado: **18 comprobaciones correctas, 0 fallos**.

También se ejecutó la matriz completa con **computer-use** sobre Chrome, con dos y tres cuentas reales: registro, cierre y apertura de sesión, conversación, envío bidireccional, persistencia tras recarga, recuperación de mensajes enviados sin conexión, cruce REST → Socket.IO, HTTP 403 con un tercer usuario, diseño móvil a 400 px y reconexión automática tras reiniciar el backend. El detalle está en `../Informes PDF/INFORME-FRONTEND.pdf`.

Para repetir las pruebas manuales:

1. Registra dos cuentas en pestañas distintas.
2. Crea la conversación una sola vez y pulsa **Actualizar lista** en la otra pestaña.
3. Envía mensajes en ambos sentidos.
4. Recarga las pestañas y vuelve a abrir la conversación.
5. Prueba el acceso con un tercer usuario y verifica el HTTP 403.
6. Reduce la ventana a 390 px para comprobar el apilado.

## Notas de integración

- El backend devuelve los mensajes con `sender.id`, no con `senderId`. `MessageList` acepta ambos formatos para reconocer los mensajes propios.
- Los listados vienen envueltos (`{ users }`, `{ conversations }`) y la creación devuelve `{ conversation }`; el frontend los desenvuelve en `Chat.jsx`.
- Los errores de validación de Zod incluyen `details`; se muestra el primer mensaje concreto al usuario.
- No se implementa renovación automática del JWT: si vence, la aplicación cierra la sesión al recibir un 401.
