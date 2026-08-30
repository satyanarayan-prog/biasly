import { z } from "zod";

import { runAnalysis } from "@/lib/pipeline/analyze";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const requestSchema = z
  .object({
    articleIds: z.array(z.string().uuid()).min(1).max(100).optional(),
    limit: z.number().int().positive().max(1_000).optional(),
  })
  .strict();

function hasValidAdminSecret(request: Request): boolean {
  const secret = process.env.BIASLY_ADMIN_SECRET;

  return Boolean(secret) && request.headers.get("x-biasly-admin-secret") === secret;
}

export async function POST(request: Request): Promise<Response> {
  if (!hasValidAdminSecret(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = {};

  try {
    const text = await request.text();
    if (text.trim()) {
      body = JSON.parse(text);
    }
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid analysis request.", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    return Response.json(await runAnalysis(parsed.data));
  } catch (error) {
    console.error("[analysis] pipeline failed before completion", error);
    return Response.json({ error: "Analysis pipeline failed." }, { status: 500 });
  }
}
