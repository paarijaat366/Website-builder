import { createClient } from "@supabase/supabase-js";
import { orderSchema } from "../../../lib/schema";

export async function POST(request: Request) {
  const result = orderSchema.safeParse(await request.json().catch(() => null));
if (!result.success) {
  console.error("Invalid order:", result.error.issues);
  return Response.json({ error: "Please check your details" }, { status: 400 });
}
const { blueprint, email, note, unsupported } = result.data;

  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!);
  const { error } = await db.from("orders").insert({ blueprint, email, note, unsupported })

  if (error) {
    console.error(error);
    return Response.json({ error: "Could not save" }, { status: 500 });
  }
  
  return Response.json({ ok: true });
}