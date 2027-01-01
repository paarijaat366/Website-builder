export default function Contact({ color, title, phone, address }: any) {
  return (
    <section className="mx-auto max-w-4xl px-8 py-20 text-center">
      <h2 className="mb-4 text-3xl font-bold" style={{ color }}>{title}</h2>
      <p className="mb-8">{address}</p>
      {phone && (
        <div className="flex justify-center gap-4">
          <a className="rounded-full px-6 py-3 text-white" style={{ backgroundColor: color }}
             href={`tel:+91${phone}`}>Call us</a>
          <a className="rounded-full bg-green-600 px-6 py-3 text-white"
             href={`https://wa.me/91${phone}`}>WhatsApp</a>
        </div>
      )}
    </section>
  );
}