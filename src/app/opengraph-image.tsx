import { preview, size } from "@/lib/preview";

export { size };
export const dynamic = "force-static";
export const contentType = "image/png";
export const alt = "Felipe Fernandes — portfólio";

export default function Image() {
  return preview();
}
