import { ImageResponse } from "next/og";
import { EmblemeAvecStudy } from "@/components/site/EmblemeAvecStudy";

const ICONES = { "avecstudy-192-v1.png": 192, "avecstudy-512-v1.png": 512 } as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(ICONES).map((image) => ({ image }));
}

export async function GET(_requete: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  if (!Object.hasOwn(ICONES, image)) return new Response(null, { status: 404 });

  const pixels = ICONES[image as keyof typeof ICONES];
  return new ImageResponse(<EmblemeAvecStudy pixels={pixels} />, {
    width: pixels,
    height: pixels,
    headers: { "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
