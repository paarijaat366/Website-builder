"use client";
import { useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { rules } from "../../rules";
import Website from "../../sections/Website";

const steps = ["Style", "Details", "Content", "Submit"];
const templates = [
  { id: "classic", label: "Classic", hint: "Clean cards", look: "bg-white font-sans" },
  { id: "elegant", label: "Elegant", hint: "Soft serif", look: "bg-stone-100 font-serif italic" },
  { id: "bold", label: "Bold", hint: "Dark and loud", look: "bg-neutral-900 text-white font-black uppercase" },
];
const input = "w-full rounded-lg border border-gray-300 bg-white p-3";
const button = "rounded-lg border border-gray-300 bg-white px-4 py-2 disabled:opacity-40";
const primary = "rounded-lg bg-black px-5 py-2 text-white disabled:opacity-40";

export default function Order() {
  const [step, setStep] = useState(0);
  const [type, setType] = useState<keyof typeof rules>("salon");
  const [template, setTemplate] = useState("classic");
  const [name, setName] = useState("My Business");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [items, setItems] = useState([{ name: "Haircut", price: 300 }]);
  const [images, setImages] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [changes, setChanges] = useState<any>({});
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const captcha = useRef<TurnstileInstance>(null);

  function resetCaptcha() {
    captcha.current?.reset();
    setToken("");
  }

  function updateItem(index: number, field: "name" | "price", value: string) {
    setItems(items.map((item, i) =>
      i === index ? { ...item, [field]: field === "price" ? Number(value) : value } : item
    ));
  }

  async function upload(file?: File) {
    if (!file || images.length >= 6) return;
    setBusy(true);
    const body = new FormData();
    body.append("token", token);
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    resetCaptcha();
    const data = await res.json();
    setBusy(false);
    if (res.ok) setImages((old) => [...old, data.url]);
    else alert(data.error);
  }

  async function applyNote() {
    setBusy(true);
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note, token }),
    });
    resetCaptcha();
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return alert(data.error);
    setChanges(data);
    if (data.template) setTemplate(data.template);
    if (data.unsupported) alert("Needs custom work: " + data.unsupported);
  }

  const base = rules[type];
  const blueprint = {
    ...base,
    name,
    template,
    ...(changes.color && { color: changes.color }),
    sections: base.sections.map((s) =>
      s.type === "services" ? { ...s, items }
      : s.type === "gallery" ? { ...s, images }
      : s.type === "contact" ? { ...s, phone, address }
      : s.type === "hero" ? {
          ...s,
          title: changes.heroTitle ?? s.title,
          text: changes.heroText ?? s.text,
        }
      : s
    ),
  };

  async function submit() {
    setBusy(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blueprint, email, token, note, unsupported: changes.unsupported }),
    });
    resetCaptcha();
    setBusy(false);
    alert(res.ok ? "Order saved!" : "Something went wrong");
  }

  const missing = [
    !name.trim() && "business name",
    !email.includes("@") && "email",
    !/^\d{10}$/.test(phone) && "10-digit phone",
    items.some((i) => !i.name.trim()) && "item names",
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 lg:grid lg:grid-cols-2">
      <div className="space-y-6 p-6 lg:h-screen lg:overflow-y-auto">
        <h1 className="text-2xl font-bold">Create your website</h1>

        <div className="flex gap-2">
          {steps.map((label, i) => (
            <button key={label} onClick={() => setStep(i)}
                    className={`flex-1 border-b-4 pb-2 text-sm ${i === step ? "border-black font-semibold" : "border-gray-200"}`}>
              {i + 1}. {label}
            </button>
          ))}
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <select className={input} value={type}
                    onChange={(e) => setType(e.target.value as keyof typeof rules)}>
              <option value="salon">Salon</option>
              <option value="restaurant">Restaurant</option>
            </select>
            <div className="grid grid-cols-3 gap-3">
              {templates.map((t) => (
                <button key={t.id} onClick={() => setTemplate(t.id)}
                        className={`overflow-hidden rounded-xl border-2 bg-white ${template === t.id ? "border-black" : "border-gray-200"}`}>
                  <div className={`py-8 text-2xl ${t.look}`}>Aa</div>
                  <p className="pt-2 font-semibold">{t.label}</p>
                  <p className="pb-2 text-xs text-gray-500">{t.hint}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <input className={input} value={name} placeholder="Business name"
                   onChange={(e) => setName(e.target.value)} />
            <input className={input} type="email" value={email} placeholder="Your email"
                   onChange={(e) => setEmail(e.target.value)} />
            <input className={input} value={phone} placeholder="10-digit phone"
                   onChange={(e) => setPhone(e.target.value)} />
            <input className={input} value={address} placeholder="Address"
                   onChange={(e) => setAddress(e.target.value)} />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h2 className="font-semibold">Services or menu</h2>
            {items.map((item, i) => (
              <div key={i} className="flex gap-2">
                <input className={input} value={item.name} placeholder="Item name"
                       onChange={(e) => updateItem(i, "name", e.target.value)} />
                <input className={`${input} max-w-28`} type="number" value={item.price}
                       onChange={(e) => updateItem(i, "price", e.target.value)} />
                <button onClick={() => setItems(items.filter((_, n) => n !== i))}>Remove</button>
              </div>
            ))}
            <button className={button}
                    onClick={() => setItems([...items, { name: "", price: 0 }])}>
              + Add item
            </button>
            <h2 className="pt-4 font-semibold">Photos ({images.length}/6)</h2>
            <input type="file" accept="image/jpeg,image/png,image/webp"
                   disabled={busy || !token || images.length >= 6}
                   onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <textarea className={input} rows={3} value={note} maxLength={500}
                      placeholder="Any changes? e.g. Make it gold and elegant"
                      onChange={(e) => setNote(e.target.value)} />
            <button className={button} onClick={applyNote}
                    disabled={busy || !token || !note.trim()}>
              {busy ? "Working..." : "Apply changes"}
            </button>
            {missing.length > 0 && (
              <p className="text-sm text-red-600">Still needed: {missing.join(", ")}</p>
            )}
            <button className={`${primary} block w-full`} onClick={submit}
                    disabled={busy || !token || missing.length > 0}>
              Submit order
            </button>
          </div>
        )}

        <Turnstile ref={captcha} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                   onSuccess={setToken} onExpire={() => setToken("")} />

        <div className="flex justify-between">
          <button className={button} disabled={step === 0}
                  onClick={() => setStep(step - 1)}>Back</button>
          <button className={primary} disabled={step === steps.length - 1}
                  onClick={() => setStep(step + 1)}>Next</button>
        </div>
      </div>

      <div className="border-l lg:h-screen lg:overflow-y-auto">
        <div style={{ zoom: 0.6 }}>
          <Website blueprint={blueprint} />
        </div>
      </div>
    </div>
  );
}