import { expect } from "@playwright/test";

export function templateInput(name) {
  return {
    name,
    backgroundImage: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9sAAAAASUVORK5CYII=",
    nameX: 50, nameY: 50, nameWidth: 80, fontSize: 32,
    textColor: "#000000", fontFamily: "sans-serif"
  };
}

const api = process.env.E2E_API_URL ?? "http://localhost:4000/api";

export async function call(client, method, path, status, data) {
  const response = await client.fetch(api + path, { method, data });
  const body = await response.text();
  if (status === undefined) return { status: response.status(), payload: body ? JSON.parse(body) : null };
  expect(response.status(), method + " " + path + " " + (response.ok() ? "" : body)).toBe(status);
  if (!body) return undefined;
  if (!response.headers()["content-type"]?.includes("application/json")) return undefined;
  const payload = JSON.parse(body);
  return payload.data ?? payload.user;
}
