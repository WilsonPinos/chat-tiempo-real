import { useState } from "react";
import { api } from "../services/api.js";

export default function AuthForm({ onSession }) {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const path = register ? "/auth/register" : "/auth/login";
      onSession(await api(path, { method: "POST", body: data }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="w-full max-w-md">
      <div className="mb-6 text-center">
        <span
          className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-7"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 10h8M8 14h5m-9 6 3.2-3.2A8 8 0 1 0 4 17v3Z"
            />
          </svg>
        </span>
        <h1 className="text-3xl font-bold tracking-tight">Chat en tiempo real</h1>
        <p className="mt-1 text-sm text-slate-600">
          Conversa con tus contactos sin recargar la página.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-1 text-xl font-semibold">
          {register ? "Crear una cuenta" : "Iniciar sesión"}
        </h2>
        <p className="mb-5 text-sm text-slate-500">
          {register
            ? "Solo necesitas un nombre, un correo y una contraseña."
            : "Ingresa con el correo y la contraseña de tu cuenta."}
        </p>

        <form className="grid gap-4" onSubmit={submit}>
          {register && (
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Nombre
              <input
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-normal outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
                name="name"
                autoComplete="name"
                placeholder="Tu nombre"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
          )}

          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Correo
            <input
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-normal outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              required
            />
          </label>

          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Contraseña
            <input
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-normal outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15"
              name="password"
              type="password"
              autoComplete={register ? "new-password" : "current-password"}
              placeholder={register ? "Mínimo 8 caracteres" : "Tu contraseña"}
              required
              minLength={register ? 8 : 1}
              maxLength={72}
            />
          </label>

          <button
            className="mt-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={busy}
          >
            {busy
              ? "Enviando…"
              : register
                ? "Crear cuenta"
                : "Entrar al chat"}
          </button>
        </form>

        {error && (
          <p
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="mt-5 border-t border-slate-100 pt-4 text-center">
          <button
            className="text-sm font-semibold text-indigo-700 transition hover:text-indigo-900 disabled:opacity-50"
            type="button"
            disabled={busy}
            onClick={() => {
              setRegister(!register);
              setError("");
            }}
          >
            {register ? "Ya tengo una cuenta" : "Crear una cuenta nueva"}
          </button>
        </div>
      </div>
    </section>
  );
}
