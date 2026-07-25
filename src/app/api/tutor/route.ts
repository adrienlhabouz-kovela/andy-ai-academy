import { NextResponse } from "next/server";

import { tutorContextSchema } from "@/domain/schemas";
import { askTutor } from "@/tutor/service";

/**
 * The only bridge from the browser to a model.
 *
 * Runs server-side so API keys stay on the server. The request body is validated
 * before anything reaches a provider, and safety brackets the model on both
 * sides inside `askTutor`.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = tutorContextSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid tutor context", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const { turn } = await askTutor(parsed.data);
    return NextResponse.json(turn);
  } catch {
    // Never leak provider internals to a child-facing client.
    return NextResponse.json(
      { error: "Tutor unavailable" },
      { status: 503 },
    );
  }
}
