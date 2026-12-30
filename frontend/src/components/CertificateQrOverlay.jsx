import { certificateQrPlacementStyle } from "../lib/certificate-preview.js";

export default function CertificateQrOverlay({ placement, children, className = "", ...interaction }) {
  return (
    <div className="pointer-events-none absolute inset-0" style={{ containerType: "size" }}>
      <div
        className={`absolute aspect-square ${className}`}
        style={certificateQrPlacementStyle(placement)}
        {...interaction}
      >
        {children}
      </div>
    </div>
  );
}
