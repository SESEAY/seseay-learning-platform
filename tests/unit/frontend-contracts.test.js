import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { can, homeForUser } from "../../frontend/src/lib/permissions.js";
import { spanishValidationMessage } from "../../frontend/src/lib/spanish-validation.js";

beforeEach(() => vi.stubEnv("VITE_API_URL", "https://test.example/api/"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it("envía la cookie de sesión a la API y resuelve recursos de la misma instancia", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: "ok" })));
  vi.stubGlobal("fetch", fetch);
  const { api, assetUrl } = await import("../../frontend/src/lib/api.js");
  await expect(api("settings/public")).resolves.toEqual({ data: "ok" });
  expect(fetch).toHaveBeenCalledWith("https://test.example/api/settings/public", expect.objectContaining({
    credentials: "include",
    cache: "no-store"
  }));
  expect(assetUrl("/api/settings/assets/asset")).toBe("https://test.example/api/settings/assets/asset");
});

it("notifica al cliente cuando vence la sesión y conserva los detalles del error", async () => {
  const dispatchEvent = vi.fn();
  vi.stubGlobal("window", { dispatchEvent });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
    error: "Sesión vencida", details: ["vuelve a iniciar sesión"]
  }), { status: 401 })));
  const { api, AUTH_UNAUTHORIZED_EVENT } = await import("../../frontend/src/lib/api.js");
  await expect(api("/auth/me")).rejects.toMatchObject({
    status: 401, message: "Sesión vencida", details: ["vuelve a iniciar sesión"]
  });
  expect(dispatchEvent.mock.calls[0][0].type).toBe(AUTH_UNAUTHORIZED_EVENT);
});

it("distingue desconexiones y respuestas exitosas sin contenido", async () => {
  const fetch = vi.fn()
    .mockRejectedValueOnce(new TypeError("offline"))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetch);
  const { api } = await import("../../frontend/src/lib/api.js");
  await expect(api("/auth/me")).rejects.toThrow(/No fue posible conectar/);
  await expect(api("/auth/logout", { method: "POST" })).resolves.toBeNull();
});

it("dirige a cada usuario a una pantalla que su rol permite abrir", () => {
  expect(homeForUser({ role: "platform_admin" })).toBe("/admin");
  expect(homeForUser({ role: "student", permissions: ["learning.view"] })).toBe("/learning");
  expect(homeForUser({ role: "custom", permissions: ["grades.view"] })).toBe("/grades");
  expect(homeForUser(null)).toBe("/account");
  expect(can({ role: "custom", permissions: ["learning.view"] }, "settings.edit")).toBe(false);
});

it("convierte la respuesta modular de una actividad en bloques editables", async () => {
  const { formFromActivity } = await import("../../frontend/src/components/course-builder/StudentActivityEditor.jsx");
  const form = formFromActivity({
    id: "432978e8-8eb5-4c10-9137-df77cd89e3de",
    title: "Objetivos específicos",
    instructions: null,
    type: "COMPOSITE",
    content: {
      modules: [
        { id: "read-1", type: "READING", title: "", content: { body: "Primer texto completo" }, minimumReadSeconds: 30 },
        { id: "read-2", type: "READING", title: "Introducción", content: { body: "Segundo texto completo" }, minimumReadSeconds: 30 }
      ]
    }
  });

  expect(form.title).toBe("Objetivos específicos");
  expect(form.modules).toHaveLength(2);
  expect(form.modules[0]).toMatchObject({ id: "read-1", type: "READING", readingBody: "Primer texto completo" });
  expect(form.modules[1]).toMatchObject({ id: "read-2", title: "Introducción", readingBody: "Segundo texto completo" });
});

it.each([
  ["checkbox", "valueMissing", "Marca esta casilla para continuar."],
  ["select-one", "valueMissing", "Selecciona una opción."],
  ["email", "typeMismatch", "Ingresa un correo electrónico válido."],
  ["url", "typeMismatch", "Ingresa una URL válida."],
  ["text", "tooShort", "Escribe al menos 8 caracteres."],
  ["number", "rangeOverflow", "El valor debe ser menor o igual que 10."],
  ["text", "patternMismatch", "El valor no tiene el formato requerido."]
])("explica en español la validación de %s", (type, flag, message) => {
  expect(spanishValidationMessage({ type, minLength: 8, max: 10, validity: { [flag]: true } })).toBe(message);
});
