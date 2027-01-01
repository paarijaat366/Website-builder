import { z } from "zod";

const hero = z.object({
  type: z.literal("hero"),
  title: z.string().max(100),
  text: z.string().max(300),
});

const services = z.object({
  type: z.literal("services"),
  title: z.string().max(100),
  items: z.array(z.object({
    name: z.string().trim().min(1).max(80),
    price: z.number().min(0),
  })).max(50),
});
const contact = z.object({
  type: z.literal("contact"),
  title: z.string().max(100),
  phone: z.string().regex(/^\d{10}$/),
  address: z.string().max(200),
});
const gallery = z.object({
  type: z.literal("gallery"),
  title: z.string().max(100),
  images: z.array(
    z.url().startsWith(`${process.env.SUPABASE_URL}/storage/v1/object/public/photos/`)
  ).max(6),
});

export const orderSchema = z.object({
  email: z.email(),
  note: z.string().max(500).default(""),
unsupported: z.string().max(300).default(""),
  blueprint: z.object({
    name: z.string().trim().min(1).max(80),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    sections: z.array(z.discriminatedUnion("type", [hero, services, contact, gallery])).max(10),
    template: z.enum(["classic", "elegant", "bold"]),
  }),
});