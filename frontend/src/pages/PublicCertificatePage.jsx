import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CertificateArtwork from "../components/CertificateArtwork.jsx";
import { api } from "../lib/api.js";

function PublicCertificate({ certificateId }) {
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api(`/certificates/verify/${encodeURIComponent(certificateId)}`, {
      credentials: "omit",
      signal: controller.signal
    }).then(({ data }) => {
      if (!controller.signal.aborted) setCertificate(data);
    }).catch((requestError) => {
      if (!controller.signal.aborted) setError(requestError.message);
    });
    return () => controller.abort();
  }, [certificateId]);

  return (
    <main className="container-page py-8 sm:py-12">
      <meta name="robots" content="noindex, nofollow" />
      <div className="mx-auto max-w-5xl">
        <p className="eyebrow">Verificación de credenciales</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Certificado público</h1>
        {error && <p role="alert" className="panel mt-5 p-4 text-error">{error}</p>}
        {!certificate && !error && <p role="status" className="mt-4">Consultando certificado…</p>}
        {certificate && (
          <>
            <section className="panel my-5 p-5" aria-label="Datos del certificado">
              <p className="text-sm font-semibold text-success">Certificado válido</p>
              <h2 className="mt-2 text-xl font-bold">{certificate.studentName}</h2>
              <p className="mt-1">{certificate.courseName}</p>
              <p className="mt-1 text-sm text-text-secondary">
                {certificate.institutionName} · {new Date(certificate.completionDate).toLocaleDateString("es-MX", { timeZone: "UTC" })}
              </p>
              <p className="mt-2 break-all text-sm text-text-secondary">{certificate.certificateId}</p>
            </section>
            {certificate.templateSnapshot && <CertificateArtwork certificate={certificate} />}
          </>
        )}
      </div>
    </main>
  );
}

export default function PublicCertificatePage() {
  const { certificateId } = useParams();
  return <PublicCertificate key={certificateId} certificateId={certificateId} />;
}
