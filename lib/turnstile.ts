export async function isHuman(token: unknown) {
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY!,
      response: String(token ?? ""),
    }),
  });
  return (await res.json()).success === true;
}