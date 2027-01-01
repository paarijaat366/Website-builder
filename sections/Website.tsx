import Hero from "./Hero";
import Services from "./Services";
import { themes } from "./themes";
import Contact from "./Contact";
import Gallery from "./Gallery";

const parts: Record<string, any> = { hero: Hero, services: Services, contact: Contact, gallery: Gallery };

export default function Website({ blueprint }: { blueprint: any }) {
  const theme = themes[blueprint.template as keyof typeof themes] ?? themes.classic;

  return (
    <main className={theme.page}>
      {blueprint.sections.map((s: any, i: number) => {
        const Section = parts[s.type];
        return (
          <Section key={i} {...s} name={blueprint.name}
                   color={blueprint.color} theme={theme} />
        );
      })}
    </main>
  );
}