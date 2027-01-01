export default function Services({ color, title, items, theme }: any) {
  return (
    <section className="mx-auto max-w-4xl px-8 py-20">
      <h2 className="mb-10 text-3xl font-bold" style={{ color }}>{title}</h2>
      <div className={theme.list}>
        {items.map((item: any) => (
          <div key={item.name} className={`flex justify-between gap-4 ${theme.card}`}>
            <span>{item.name}</span>
            <span className="font-semibold">₹{item.price}</span>
          </div>
        ))}
      </div>
    </section>
  );
}