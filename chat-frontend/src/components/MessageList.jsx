import { useEffect, useRef } from "react";

const timeFormatter = new Intl.DateTimeFormat("es", {
  hour: "2-digit",
  minute: "2-digit",
});

function formatTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : timeFormatter.format(date);
}

export default function MessageList({ messages, userId, loading }) {
  const listRef = useRef(null);
  const lastMessageId = messages.at(-1)?.id;

  useEffect(() => {
    const list = listRef.current;
    if (list && messages.length > 0) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages.length, lastMessageId]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {loading && messages.length === 0 && (
        <p className="py-4 text-sm text-slate-600" role="status">
          Cargando historial…
        </p>
      )}

      {!loading && messages.length === 0 && (
        <div className="my-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-sm font-medium text-slate-700">
            Todavía no hay mensajes.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Escribe el primero para iniciar la conversación.
          </p>
        </div>
      )}

      <ol
        ref={listRef}
        className="my-3 flex max-h-[45vh] min-h-64 flex-1 flex-col gap-3 overflow-y-auto scroll-smooth px-1 py-2"
        aria-label="Historial de mensajes"
        aria-busy={loading}
      >
        {messages.map((message) => {
          const senderId = message.senderId || message.sender?.id;
          const own = senderId === userId;
          return (
            <li
              key={message.id}
              className={`flex ${own ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] break-words rounded-2xl px-4 py-2.5 shadow-sm ${
                  own
                    ? "rounded-br-md bg-indigo-600 text-white"
                    : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {!own && (
                  <strong className="mb-0.5 block text-xs font-semibold text-indigo-700">
                    {message.sender?.name || "Usuario"}
                  </strong>
                )}
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </p>
                <time
                  dateTime={message.createdAt}
                  className={`mt-1 block text-right text-[11px] ${
                    own ? "text-indigo-100/80" : "text-slate-400"
                  }`}
                >
                  {formatTime(message.createdAt)}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
