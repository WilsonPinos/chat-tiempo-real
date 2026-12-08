import { useState } from "react";
import AuthForm from "./components/AuthForm.jsx";
import Chat from "./components/Chat.jsx";

const KEY = "laboratorio-chat";

function readSession() {
  try {
    const value = JSON.parse(sessionStorage.getItem(KEY));
    return value?.user?.id && value?.token ? value : null;
  } catch {
    return null;
  }
}

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function App() {
  const [session, setSession] = useState(readSession);

  function signIn(value) {
    sessionStorage.setItem(KEY, JSON.stringify(value));
    setSession(value);
  }

  function signOut() {
    sessionStorage.removeItem(KEY);
    setSession(null);
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        {session ? (
          <>
            <header className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 10h8M8 14h5m-9 6 3.2-3.2A8 8 0 1 0 4 17v3Z"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{session.user.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {session.user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <span className="hidden size-9 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 sm:grid">
                  {initials(session.user.name)}
                </span>
                <button
                  className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
                  onClick={signOut}
                >
                  Cerrar sesión
                </button>
              </div>
            </header>

            <Chat session={session} onUnauthorized={signOut} />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center py-8">
            <AuthForm onSession={signIn} />
          </div>
        )}
      </div>
    </main>
  );
}
