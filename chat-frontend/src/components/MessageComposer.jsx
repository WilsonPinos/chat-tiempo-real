export default function MessageComposer({
  value,
  onChange,
  onSend,
  enabled,
  sending = false,
}) {
  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (enabled && !sending && value.trim()) {
        event.currentTarget.form?.requestSubmit();
      }
    }
  }

  return (
    <form className="flex flex-wrap items-end gap-2 border-t border-slate-100 pt-3" onSubmit={onSend}>
      <label className="grid min-w-0 flex-1 gap-1 text-sm font-medium text-slate-700">
        Mensaje
        <textarea
          className="max-h-32 min-h-11 w-full resize-y rounded-lg border border-slate-300 px-3 py-2 text-base font-normal outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:bg-slate-50 disabled:opacity-60"
          rows={1}
          value={value}
          maxLength={4000}
          placeholder={
            enabled ? "Escribe un mensaje…" : "Sin conexión con el chat…"
          }
          disabled={sending}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
      </label>
      <button
        className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!enabled || sending || !value.trim()}
      >
        {sending ? "Enviando…" : "Enviar"}
      </button>
    </form>
  );
}
