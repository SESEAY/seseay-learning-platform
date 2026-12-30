import QRCode from "qrcode";
import { assetUrl } from "./api.js";
const DESIGN_CANVAS_WIDTH = 900;
function qrColors(whiteBackground) {
  return { dark: "#000000ff", light: whiteBackground ? "#ffffffff" : "#ffffff00" };
}

export const certificateCanvasStyle = { containerType: "inline-size" };

export function certificateVerificationUrl(certificateId) {
  return new URL(`/certificados/${encodeURIComponent(certificateId)}`, window.location.origin).href;
}

export function certificateQrDataUrl(verificationUrl, whiteBackground) {
  return QRCode.toDataURL(verificationUrl, { width: 256, color: qrColors(whiteBackground) });
}

export function certificateQrPlacementStyle({ x, y, size }) {
  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${size}cqmin`,
    transform: `translate(${-x}%, ${-y}%)`
  };
}

export function certificateNameStyle(template) {
  const fontSize = Number(template.fontSize) || 42;
  return {
    left: `${template.nameX}%`,
    top: `${template.nameY}%`,
    width: `${template.nameWidth}%`,
    transform: "translate(-50%, -50%)",
    color: template.textColor,
    fontFamily: template.fontFamily,
    fontSize: `${(fontSize / DESIGN_CANVAS_WIDTH) * 100}cqw`
  };
}

export async function downloadCertificatePng(certificate) {
  const template = certificate?.templateSnapshot;
  if (!template?.backgroundImage) throw new Error("El certificado no tiene una plantilla disponible");

  const image = new Image();
  image.crossOrigin = "anonymous";
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error("No fue posible cargar la plantilla del certificado"));
    image.src = assetUrl(template.backgroundImage);
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(image.naturalWidth, 600);
  const artworkHeight = Math.round(image.naturalHeight * canvas.width / image.naturalWidth);
  const placement = template.qrPlacement;
  const qrSize = placement
    ? Math.max(1, Math.round(Math.min(canvas.width, artworkHeight) * placement.size / 100))
    : Math.round(canvas.width * 0.18);
  const qr = await QRCode.toCanvas(certificateVerificationUrl(certificate.certificateId), {
    width: qrSize,
    color: qrColors(template.qrWhiteBackground)
  });
  const padding = Math.round(canvas.width * 0.025);
  canvas.height = placement ? artworkHeight : artworkHeight + qr.height + padding * 2;
  const context = canvas.getContext("2d");
  if (template.pngWhiteBackground) {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(image, 0, 0, canvas.width, artworkHeight);
  context.fillStyle = template.textColor;
  context.font = `700 ${(Number(template.fontSize) / DESIGN_CANVAS_WIDTH) * canvas.width}px ${template.fontFamily}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(
    certificate.studentName,
    canvas.width * (template.nameX / 100),
    artworkHeight * (template.nameY / 100),
    canvas.width * (template.nameWidth / 100)
  );

  if (placement) {
    const x = Math.round((canvas.width - qrSize) * placement.x / 100);
    const y = Math.round((artworkHeight - qrSize) * placement.y / 100);
    context.imageSmoothingEnabled = false;
    context.drawImage(qr, x, y, qrSize, qrSize);
  } else {
    const footerY = artworkHeight + padding;
    const textWidth = canvas.width - qr.width - padding * 3;
    const fontSize = Math.round(canvas.width * 0.023);
    context.drawImage(qr, canvas.width - qr.width - padding, footerY);
    context.fillStyle = "#17202a";
    context.textAlign = "left";
    context.font = `700 ${fontSize}px sans-serif`;
    context.fillText("Escanea el QR para consultar el certificado", padding, footerY + qr.height / 2 - fontSize, textWidth);
    context.font = `${fontSize}px sans-serif`;
    context.fillText(certificate.certificateId, padding, footerY + qr.height / 2 + fontSize, textWidth);
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("No fue posible generar la descarga del certificado");
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `certificado-${certificate.certificateId}.png`;
  anchor.click();
  URL.revokeObjectURL(url);
}
