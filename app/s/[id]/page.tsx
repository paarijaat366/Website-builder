import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { db } from "../../../lib/db";
import Website from "../../../sections/Website";

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const { data } = await db().from("orders").select("blueprint").eq("id", id).single();
  const sections: any[] = data?.blueprint.sections ?? [];
  const hero = sections.find((s) => s.type === "hero");
  const image = sections.find((s) => s.type === "gallery")?.images?.[0];
  const title = data?.blueprint.name ?? "Website";
  const description = hero?.text ?? "";

  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : [] },
    robots: { index: false },
  };
}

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
  const contact = data.blueprint.sections.find((s: any) => s.type === "contact");
const business = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: data.blueprint.name,
  telephone: contact?.phone ? `+91${contact.phone}` : undefined,
  address: contact?.address || undefined,
};

return (
  <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(business).replace(/</g, "\\u003c"),
    }} />
    <Website blueprint={data.blueprint} />
  </>
);
}