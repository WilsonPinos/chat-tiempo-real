import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useChatSocket } from "../hooks/useChatSocket.js";
import ConversationSidebar from "./ConversationSidebar.jsx";
import MessageList from "./MessageList.jsx";
import MessageComposer from "./MessageComposer.jsx";
import ConnectionBadge from "./ConnectionBadge.jsx";

function mergeMessages(previous, incoming) {
  const byId = new Map(previous.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort(
    (a, b) =>
      Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
      a.id.localeCompare(b.id),
  );
}

function unwrapList(data, key) {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.[key]) ? data[key] : [];
}

export default function Chat({ session, onUnauthorized }) {
  const { user, token } = session;
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState("");
  const [member, setMember] = useState("");
  const [byConversation, setByConversation] = useState({});
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);

  function report(err) {
    if (err.name === "AbortError") return;
    if (err.status === 401) onUnauthorized();
    else setError(err.message);
  }

  async function refreshLists(signal) {
    try {
      const [peopleData, chatsData] = await Promise.all([
        api("/users", { token, signal }),
        api("/conversations", { token, signal }),
      ]);
      if (signal?.aborted) return;
      setUsers(unwrapList(peopleData, "users"));
      setConversations(unwrapList(chatsData, "conversations"));
    } catch (err) {
      if (!signal?.aborted) report(err);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    refreshLists(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const addMessages = useCallback((id, messages) => {
    setByConversation((previous) => ({
      ...previous,
      [id]: mergeMessages(previous[id] || [], messages),
    }));
  }, []);

  const receiveMessage = useCallback(
    (message) => {
      if (!message?.conversationId) return;
      addMessages(message.conversationId, [message]);
    },
    [addMessages],
  );

  const { connected, connectionError, connectionCount, send } = useChatSocket(
    token,
    receiveMessage,
  );

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    setLoading(true);
    api(`/conversations/${selected}/messages?limit=30`, {
      token,
      signal: controller.signal,
    })
      .then((data) => {
        if (!controller.signal.aborted) {
          addMessages(selected, data.messages || []);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) report(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, selected, addMessages, connectionCount]);

  async function create(event) {
    event.preventDefault();
    if (!member || creating || sending) return;
    setCreating(true);
    setError("");
    try {
      const person = users.find((item) => item.id === member);
      const result = await api("/conversations", {
        method: "POST",
        token,
        body: {
          title: `${user.name} y ${person?.name || "participante"}`.slice(
            0,
            100,
          ),
          memberIds: [member],
        },
      });
      const chat = result?.conversation || result;
      await refreshLists();
      setSelected(chat.id);
      setDraft("");
      setMember("");
    } catch (err) {
      report(err);
    } finally {
      setCreating(false);
    }
  }

  function selectConversation(id) {
    setSelected(id);
    setDraft("");
    setError("");
  }

  async function sendMessage(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!selected || !content || !connected || sending || creating) return;

    setSending(true);
    setError("");
    try {
      const saved = await send(selected, content);
      addMessages(saved.conversationId, [saved]);
      setDraft("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const activeConversation = conversations.find(
    (chat) => chat.id === selected,
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-x-3">
        <ConnectionBadge connected={connected} />
        {connectionError && (
          <p className="mb-3 text-sm text-red-700" role="alert">
            Socket.IO: {connectionError}
          </p>
        )}
      </div>

      {error && (
        <p
          className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[18rem_minmax(0,1fr)]">
        <ConversationSidebar
          users={users}
          conversations={conversations}
          selected={selected}
          member={member}
          onMemberChange={setMember}
          creating={creating}
          blocked={sending}
          onRefresh={() => refreshLists()}
          onCreate={create}
          onSelect={selectConversation}
        />

        <section className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-semibold">
              {activeConversation?.title || "Chat"}
            </h2>
            {activeConversation?.members?.length > 0 ? (
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {activeConversation.members
                  .map((person) => person.name)
                  .join(", ")}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-500">
                Selecciona una conversación para ver el historial.
              </p>
            )}
          </div>

          {!selected ? (
            <div className="flex flex-1 items-center justify-center py-16">
              <div className="max-w-sm text-center">
                <span
                  className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="size-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 10h8M8 14h5m-9 6 3.2-3.2A8 8 0 1 0 4 17v3Z"
                    />
                  </svg>
                </span>
                <p className="font-medium text-slate-800">
                  Selecciona una conversación
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Elige un chat de la lista o crea uno nuevo con otro usuario
                  registrado.
                </p>
              </div>
            </div>
          ) : (
            <>
              <MessageList
                messages={byConversation[selected] || []}
                userId={user.id}
                loading={loading}
              />
              <MessageComposer
                value={draft}
                onChange={setDraft}
                onSend={sendMessage}
                enabled={connected && !creating}
                sending={sending}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
