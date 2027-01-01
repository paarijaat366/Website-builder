import { db } from "../../../lib/db";

export async function POST(request: Request) {
  const file = (await request.formData()).get("file");
  const allowed = ["image/jpeg", "image/png", "image/webp"];

  if (!(file instanceof File) || !allowed.includes(file.type) || file.size > 2 * 1024 * 1024) {
    return Response.json({ error: "Use a JPG, PNG or WebP under 2 MB" }, { status: 400 });
  }

  const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
  const storage = db().storage.from("photos");
  const { error } = await storage.upload(path, file, { contentType: file.type });
 if (error) {
  console.error("Upload error:", error);
  return Response.json({ error: error.message }, { status: 500 });
}

  return Response.json({ url: storage.getPublicUrl(path).data.publicUrl });
}