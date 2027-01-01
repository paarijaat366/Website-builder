export default function Hero({ name, color, title, text, theme }: any) {
  return (
    <section className={`px-8 ${theme.hero}`}
             style={theme.filled ? { backgroundColor: color } : { color }}>
      <div className="mx-auto max-w-4xl">
        <p className="mb-4 text-sm uppercase tracking-widest">{name}</p>
        <h1 className={theme.title}>{title}</h1>
        <p className="mt-6 text-xl opacity-90">{text}</p>
      </div>
    </section>
  );
}