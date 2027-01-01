import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { db } from "../../../lib/db";
import Website from "../../../sections/Website";

export const metadata = { robots: { index: false } };

type Props = { params: Promise<{ id: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <Site params={params} />
    </Suspense>
  );
}

async function Site({ params }: Props) {
  await connection();
  const { id } = await params;
  const { data } = await db().from("orders").select("blueprint").eq("id", id).single();
  if (!data) notFound();
  return <Website blueprint={data.blueprint} />;
}