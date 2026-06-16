// Helpers to turn server-side client calls into consistent JSON responses for the BFF routes.
import { NextResponse } from "next/server";
import { EsemneazaError } from "./esemneaza";

// Wraps a handler so that EsemneazaError (and unexpected errors) become clean JSON responses.
export async function handle<T>(fn: () => Promise<T>): Promise<NextResponse> {
  try {
    const data = await fn();
    return NextResponse.json(data ?? { ok: true });
  } catch (err) {
    if (err instanceof EsemneazaError) {
      return NextResponse.json(
        { error: err.message, details: err.body },
        { status: err.status || 502 },
      );
    }
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
