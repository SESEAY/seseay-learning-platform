import { useEffect, useState } from "react";
import CertificateQrOverlay from "./CertificateQrOverlay.jsx";
import { assetUrl } from "../lib/api.js";
import {
  certificateCanvasStyle,
  certificateNameStyle,
  certificateQrDataUrl,
  certificateVerificationUrl
} from "../lib/certificate-preview.js";

export default function CertificateArtwork({ certificate }) {
  const template = certificate.templateSnapshot;
  const verificationUrl = certificateVerificationUrl(certificate.certificateId);
  const whiteBackground = Boolean(template.qrWhiteBackground);
  const [qr, setQr] = useState(null);
  const qrSrc = qr?.verificationUrl === verificationUrl && qr.whiteBackground === whiteBackground ? qr.src : null;

  useEffect(() => {
    let active = true;
    certificateQrDataUrl(verificationUrl, whiteBackground).then((src) => {
      if (active) setQr({ verificationUrl, whiteBackground, src });
    }).catch(() => {});
    return () => { active = false; };
  }, [verificationUrl, whiteBackground]);

  return (
    <div className="mx-auto overflow-hidden rounded-md border border-border bg-white shadow-sm">
      <div className="relative" style={certificateCanvasStyle}>
        <img src={assetUrl(template.backgroundImage)} alt={`Certificado de ${certificate.studentName}`} className="block h-auto w-full" />
        <span className="absolute flex items-center justify-center text-center font-bold leading-tight" style={certificateNameStyle(template)}>
          {certificate.studentName}
        </span>
        {template.qrPlacement && qrSrc && (
          <CertificateQrOverlay placement={template.qrPlacement}>
            <img src={qrSrc} alt="Código QR para consultar el certificado" className="block h-full w-full" />
          </CertificateQrOverlay>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 p-3 text-slate-900 sm:p-5">
        <div className="min-w-0">
          <a href={verificationUrl} className="text-sm font-semibold underline">Consultar certificado en línea</a>
          <p className="mt-1 break-all text-xs">{certificate.certificateId}</p>
        </div>
        {!template.qrPlacement && qrSrc && (
          <img src={qrSrc} alt="Código QR para consultar el certificado" className="aspect-square w-[18%] min-w-20 max-w-36 shrink-0" />
        )}
      </div>
    </div>
  );
}
