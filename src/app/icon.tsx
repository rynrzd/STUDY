import { ImageResponse } from "next/og";
import { EmblemeAvecStudy } from "@/components/site/EmblemeAvecStudy";

export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icone() {
  return new ImageResponse(<EmblemeAvecStudy pixels={size.width} />, size);
}
