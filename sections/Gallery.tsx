export default function Gallery({ color, title, images }: any) {
  if (!images?.length) return null;
  return (
    <section className="mx-auto max-w-4xl px-8 py-20">
      <h2 className="mb-10 text-3xl font-bold" style={{ color }}>{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {images.map((url: string) => (
          <img key={url} src={url} alt={title}
               className="aspect-square w-full rounded-xl object-cover" />
        ))}
      </div>
    </section>
  );
}