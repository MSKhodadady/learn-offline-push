import { getMaxFileSizeBytes } from "@/lib/files/monolith";

export async function GET(req: Request) {
  const mf = getMaxFileSizeBytes();

  return new Response(JSON.stringify({ mf }), { status: 200 });
}
