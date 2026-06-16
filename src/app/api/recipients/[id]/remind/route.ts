import { remindRecipient } from "@/lib/esemneaza";
import { handle } from "@/lib/apiResponse";

// POST /api/recipients/[id]/remind — send a reminder to a recipient who hasn't signed.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return handle(() => remindRecipient(id));
}
