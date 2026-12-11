import { beforeEach, describe, expect, it, vi } from "vitest";

const { prisma } = vi.hoisted(() => ({
  prisma: {
    enrollment: { findUnique: vi.fn() },
    certificate: { upsert: vi.fn(), findUnique: vi.fn() }
  }
}));

vi.mock("../../backend/src/lib/prisma.js", () => ({ prisma }));

import { Prisma } from "../../backend/node_modules/@prisma/client/default.js";
import { certificateTemplateSnapshot, issueCertificateForEnrollment, shouldIssueCertificate } from "../../backend/src/services/certificate.service.js";

const enrollmentId = "enrollment-id";
const enrollment = {
  id: enrollmentId,
  studentId: "student-id",
  courseId: "course-id",
  organizationId: null,
  student: { firstName: "Ada", lastName: "Lovelace" },
  organization: null,
  course: {
    title: "Curso",
    passingGrade: 70,
    certificateTemplate: { name: "Plantilla" }
  },
  courseProgress: { completionPercent: 100, passed: true, finalGrade: 100 },
  certificate: null
};

describe("Emisión de certificados", () => {
  beforeEach(() => {
    prisma.enrollment.findUnique.mockResolvedValue(enrollment);
  });

  it("emite al completar el curso cuando existe una plantilla", () => {
    expect(shouldIssueCertificate({ courseCompleted: true, passed: true, certificateTemplate: { id: "template" } })).toBe(true);
  });

  it("no emite si no se aprobo", () => { expect(shouldIssueCertificate({ courseCompleted: true, passed: false, certificateTemplate: { id: "template" } })).toBe(false); });

  it("no emite si el curso no está completo", () => {
    expect(shouldIssueCertificate({ courseCompleted: false, certificateTemplate: { id: "template" } })).toBe(false);
  });

  it("no emite para un curso sin certificado", () => {
    expect(shouldIssueCertificate({ courseCompleted: true, passed: true, certificateTemplate: null })).toBe(false);
  });

  it("conserva una copia visual de la plantilla emitida", () => {
    const template = { name: "Institucional", backgroundImage: "data:image/png;base64,AA==", nameX: 50, nameY: 52, nameWidth: 60, fontSize: 42, textColor: "#112233", fontFamily: "serif", createdById: "ignored" };
    expect(certificateTemplateSnapshot(template)).toEqual({ name: "Institucional", backgroundImage: "data:image/png;base64,AA==", nameX: 50, nameY: 52, nameWidth: 60, fontSize: 42, textColor: "#112233", fontFamily: "serif" });
  });

  it("devuelve el certificado creado por una solicitud concurrente", async () => {
    const uniqueError = new Prisma.PrismaClientKnownRequestError("Unique constraint", {
      code: "P2002",
      clientVersion: "test"
    });
    const certificate = { enrollmentId, certificateId: "CERT-EXISTING", revokedAt: null };
    prisma.certificate.upsert.mockRejectedValue(uniqueError);
    prisma.certificate.findUnique.mockResolvedValue(certificate);

    await expect(issueCertificateForEnrollment(enrollmentId)).resolves.toBe(certificate);
  });

  it("propaga el conflicto si no existe un certificado para esa inscripción", async () => {
    const uniqueError = new Prisma.PrismaClientKnownRequestError("Unique constraint", {
      code: "P2002",
      clientVersion: "test"
    });
    prisma.certificate.upsert.mockRejectedValue(uniqueError);
    prisma.certificate.findUnique.mockResolvedValue(null);

    await expect(issueCertificateForEnrollment(enrollmentId)).rejects.toBe(uniqueError);
  });

  it("rechaza un certificado revocado encontrado tras un conflicto concurrente", async () => {
    const uniqueError = new Prisma.PrismaClientKnownRequestError("Unique constraint", {
      code: "P2002",
      clientVersion: "test"
    });
    prisma.certificate.upsert.mockRejectedValue(uniqueError);
    prisma.certificate.findUnique.mockResolvedValue({ enrollmentId, revokedAt: new Date() });

    await expect(issueCertificateForEnrollment(enrollmentId)).rejects.toMatchObject({
      status: 409,
      message: "Este certificado fue revocado. Contacta a la administración"
    });
  });
});
