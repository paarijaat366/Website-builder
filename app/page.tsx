import blueprint from "../blueprint.json";
import Website from "../sections/Website";

export default function Page() {
  return <Website blueprint={blueprint} />;
}