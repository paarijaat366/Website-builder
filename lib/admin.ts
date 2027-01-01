export function isAdmin(header: string | null) {
  const password = process.env.ADMIN_PASSWORD;
  return !!password && header === "Basic " + btoa("admin:" + password);
}