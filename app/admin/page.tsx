import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "../../lib/db";
import { isAdmin } from "../../lib/admin";
import Website from "../../sections/Website";
import { Suspense } from "react";
import { connection } from "next/server";
import { Resend } from "resend";

async function confirmOrder(formData: FormData) {
  "use server";
  if (!isAdmin((await headers()).get("authorization"))) throw new Error("Not allowed");
  const id = String(formData.get("id"));

  const { data: order } = await db().from("orders").select("*").eq("id", id).single();
  if (!order?.email) throw new Error("This order has no email");

  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "onboarding@resend.dev",
    to: order.email,
    subject: "Your website is ready",
    text: `Hi, the website for ${order.blueprint.name} is ready: ${process.env.SITE_URL}/s/${id}`,
  });
  if (error) throw new Error(error.message);

  const { error: saveError } = await db().from("orders")
    .update({ status: "approved" }).eq("id", id);
  if (saveError) throw new Error(saveError.message);
  revalidatePath("/admin");
}

export default function Admin() {
  return (
    <Suspense fallback={<p className="p-6">Loading orders...</p>}>
      <Orders />
    </Suspense>
  );
}

async function Orders() {
  await connection();
  const { data: orders, error } = await db().from("orders")
    .select("*").order("created_at", { ascending: false });
  if (error) return <p>{error.message}</p>;

  return (
    <div className="space-y-8 p-6">
      {orders.map((order) => (
        <div key={order.id} className="border p-4">
          <p className="font-bold">{order.blueprint.name}: {order.status}</p>
          <a className="underline" href={`/s/${order.id}`} target="_blank">Open site</a>
          {order.note && <p className="mt-2">Request: {order.note}</p>}
{order.unsupported && (
  <p className="text-yellow-500">Needs custom work: {order.unsupported}</p>
)}
          <details className="my-3">
            <summary>Preview</summary>
            <Website blueprint={order.blueprint} />
          </details>
          {order.status !== "approved" && (
            <form action={confirmOrder}>
              <input type="hidden" name="id" value={order.id} />
              <button className="bg-green-700 px-4 py-2 text-white">Confirm</button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}