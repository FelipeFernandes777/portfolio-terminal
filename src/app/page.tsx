import { Portfolio } from "@/components/Portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata([]);

export default function Home() {
  return <Portfolio path={[]} />;
}
