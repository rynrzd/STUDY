import { ImageResponse } from "next/og";
import { EmblemeAvecStudy } from "@/components/site/EmblemeAvecStudy";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function IconeApple() {
  return new ImageResponse(<EmblemeAvecStudy pixels={size.width} />, size);
}
