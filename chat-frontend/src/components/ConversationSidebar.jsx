export default function ConversationSidebar({
  users,
  conversations,
  selected,
  member,
  onMemberChange,
  onRefresh,
  onCreate,
  onSelect,
  creating,
  blocked = false,
}) {
  return (
    <aside className="flex min-w-0 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Conversaciones</h2>
        <button
          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
          type="button"
          onClick={onRefresh}
          disabled={blocked}
        >
          Actualizar lista
        </button>
      </div>

      <form
        className="grid gap-2 rounded-xl bg-slate-50 p-3"
        onSubmit={onCreate}
      >
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Nuevo chat con
          <select
            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-normal outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-60"
            value={member}
            onChange={(event) => onMemberChange(event.target.value)}
            disabled={blocked}
            required
          >
            <option value="">Selecciona un usuario</option>
            {users.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="rounded-lg bg-indigo-600 p-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={creating || blocked || !member}
        >
          {creating ? "Creando…" : "Crear conversación"}
        </button>
        {users.length === 0 && (
          <p className="text-xs text-slate-500">
            Aún no hay otros usuarios registrados.
          </p>
        )}
      </form>

      <nav className="grid gap-2" aria-label="Conversaciones">
        {conversations.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-200 p-3 text-sm text-slate-500">
            Todavía no tienes conversaciones. Crea una con otro usuario.
          </p>
        )}
        {conversations.map((chat) => {
          const active = selected === chat.id;
          return (
            <button
              key={chat.id}
              type="button"
              aria-pressed={active}
              disabled={blocked}
              onClick={() => onSelect(chat.id)}
              className={`break-words rounded-xl border p-3 text-left text-sm transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:opacity-50 ${
                active
                  ? "border-indigo-300 bg-indigo-50 text-indigo-950"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className="block font-medium">
                {chat.title || "Conversación sin título"}
              </span>
              {Array.isArray(chat.members) && chat.members.length > 0 && (
                <span className="mt-0.5 block truncate text-xs text-slate-500">
                  {chat.members.map((person) => person.name).join(", ")}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
