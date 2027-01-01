"use client";
import { useState } from "react";
import { rules } from "../../rules";
import Website from "../../sections/Website";
import { useRef } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";


export default function Order() {
  const [type, setType] = useState<keyof typeof rules>("salon");
  const [name, setName] = useState("My Business");
  const [items, setItems] = useState([{ name: "Haircut", price: 300 }]);
  const [email, setEmail] = useState("");
  const [template, setTemplate] = useState("classic");
  const [phone, setPhone] = useState("");
const [address, setAddress] = useState("");
const [images, setImages] = useState<string[]>([]);
const [token, setToken] = useState("");
const captcha = useRef<TurnstileInstance>(null);

  function updateItem(index: number, field: "name" | "price", value: string) {
    setItems(items.map((item, i) =>
      i === index ? { ...item, [field]: field === "price" ? Number(value) : value } : item
    ));
    
  }
  async function upload(file?: File) {
  if (!file || images.length >= 6) return;
  const body = new FormData();
  body.append("token", token);
  body.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body });
  captcha.current?.reset();
setToken("");
  const data = await res.json();
  if (res.ok) setImages((old) => [...old, data.url]);
  else alert(data.error);
}
  async function submit() {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blueprint, email, token }),
  });
  captcha.current?.reset();
setToken("");
  alert(res.ok ? "Order saved!" : "Something went wrong");
}

  const base = rules[type];
  const blueprint = {
    ...base,
    name,
    template,
    sections: base.sections.map((s) =>
  s.type === "services" ? { ...s, items }
    : s.type === "gallery" ? { ...s, images }
  : s.type === "contact" ? { ...s, phone, address }
  : s
),
    
  };

  return (
    <div>
      <div className="space-y-2 p-4">
        <select className="border p-2" value={type}
                onChange={(e) => setType(e.target.value as keyof typeof rules)}>
          <option value="salon">Salon</option>
          <option value="restaurant">Restaurant</option>
        </select>
        <select className="ml-2 border p-2" value={template}
        onChange={(e) => setTemplate(e.target.value)}>
  <option value="classic">Classic</option>
  <option value="elegant">Elegant</option>
  <option value="bold">Bold</option>
</select>

        <input className="ml-2 border p-2" value={name} placeholder="Business name"
               onChange={(e) => setName(e.target.value)} />
               <input className="ml-2 border p-2" type="email" value={email} placeholder="Your email"
       onChange={(e) => setEmail(e.target.value)} />
       <input className="ml-2 border p-2" value={phone} placeholder="10-digit phone"
       onChange={(e) => setPhone(e.target.value)} />
<input className="ml-2 border p-2" value={address} placeholder="Address"
       onChange={(e) => setAddress(e.target.value)} />
       <input type="file" accept="image/jpeg,image/png,image/webp"
       onChange={(e) => upload(e.target.files?.[0])} />


        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <input className="border p-2" value={item.name} placeholder="Item name"
                   onChange={(e) => updateItem(i, "name", e.target.value)} />
            <input className="border p-2" type="number" value={item.price}
                   onChange={(e) => updateItem(i, "price", e.target.value)} />
            <button onClick={() => setItems(items.filter((_, n) => n !== i))}>Remove</button>
          </div>
        ))}

        <button className="border px-3 py-2"
                onClick={() => setItems([...items, { name: "", price: 0 }])}>
          + Add item
        </button>
        <Turnstile ref={captcha} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
           onSuccess={setToken} onExpire={() => setToken("")} />
        <button className="ml-2 bg-black px-3 py-2 text-white" onClick={submit}>
  Submit order
</button>
        
      </div>

      <Website blueprint={blueprint} />
    </div>
  );
}