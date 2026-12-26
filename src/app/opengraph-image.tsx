import { ImageResponse } from "next/og";

export const alt = "Capella Ops · Inventario, compras y punto de venta";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center",
      width: "100%", height: "100%", padding: 90, background: "#113F2C", color: "#DCEEE1" }}>
      <div style={{ fontSize: 54 }}>Capella Ops</div>
      <div style={{ fontSize: 92, marginTop: 55, color: "white", lineHeight: 1.1 }}>
        Inventario, compras y punto de venta
      </div>
    </div>,
    size
  );
}
