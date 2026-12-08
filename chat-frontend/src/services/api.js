export const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export async function api(path, { method = "GET", token, body, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${BACKEND_URL}/api${path}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      "No se pudo conectar con el servidor. Verifica que el backend esté en marcha.",
      { cause: error },
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const details = Array.isArray(data?.details) ? data.details : [];
    const detailMessage = details
      .map((item) => item?.message)
      .filter(Boolean)
      .join(" ");
    const error = new Error(
      detailMessage ||
        data?.error ||
        data?.message ||
        `Error HTTP ${response.status}`,
    );
    error.status = response.status;
    error.details = details;
    throw error;
  }
  return data;
}
