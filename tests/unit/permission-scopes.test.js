import { describe, expect, it } from "vitest";
import {
  canAccessCourse, canAccessEnrollment, canAccessUser, canDelegateRole, canManageRole,
  courseScope, enrollmentScope, expandPermissions, requirePermission, templateScope, userScope
} from "../../backend/src/lib/permissions.js";

const actor = (scope, permissions = [], organizationId = "org-a") => ({
  id: "actor", organizationId, role: { name: "custom", scope, permissions }
});

describe("alcance efectivo de un rol personalizado", () => {
  it.each([
    ["GLOBAL", true, true, true],
    ["ORGANIZATION", true, true, false],
    ["OWN", true, false, false]
  ])("%s controla usuarios, cursos e inscripciones", (scope, own, same, foreign) => {
    const user = actor(scope);
    const cases = [
      ["actor", "org-a", own],
      ["other", "org-a", same],
      ["other", "org-b", foreign]
    ];
    for (const [id, organizationId, allowed] of cases) {
      const course = { instructorId: id, organizationId };
      expect(canAccessUser(user, { id, organizationId })).toBe(allowed);
      expect(canAccessCourse(user, course)).toBe(allowed);
      expect(canAccessEnrollment(user, { course, organizationId })).toBe(allowed);
    }
  });

  it("limita también las consultas de listados", () => {
    const user = actor("ORGANIZATION");
    for (const scope of [userScope, courseScope, enrollmentScope]) {
      expect(scope(user)).toEqual({ organizationId: "org-a" });
      expect(() => scope(actor("ORGANIZATION", [], null))).toThrow(/asignada a una organización/);
    }
    expect(templateScope(user)).toEqual({ createdBy: { organizationId: "org-a" } });
    expect(enrollmentScope(actor("OWN"))).toEqual({ studentId: "actor" });
    expect(enrollmentScope(actor("OWN", ["grades.review"]))).toEqual({
      OR: [{ studentId: "actor" }, { course: { instructorId: "actor" } }]
    });
  });

  it("impide delegar permisos, alcance y roles protegidos", () => {
    const user = actor("ORGANIZATION", ["roles.view"]);
    const role = { name: "custom_target", scope: "OWN", permissions: ["roles.view"], organizationId: "org-a" };
    expect(canManageRole(user, role)).toBe(true);
    expect(canManageRole(user, { ...role, organizationId: "org-b" })).toBe(false);
    expect(canManageRole(user, { ...role, isSystem: true })).toBe(false);
    expect(canDelegateRole(user, { ...role, scope: "GLOBAL" })).toBe(false);
    expect(canDelegateRole(user, { ...role, permissions: ["settings.edit"] })).toBe(false);
    expect(canDelegateRole(user, { ...role, name: "platform_admin" })).toBe(false);
    expect(() => requirePermission(user, "settings.edit")).toThrow(expect.objectContaining({ status: 403 }));
    expect(expandPermissions(["users.authorize"])).toEqual(["users.assign_roles", "users.authorize", "users.view"]);
  });
});
