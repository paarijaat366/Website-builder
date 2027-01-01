export const rules = {
  salon: {
    color: "#8B3A62",
    sections: [
      { type: "hero", title: "Look your best", text: "Hair and beauty services" },
      { type: "services", title: "Our services", items: [{ name: "Haircut", price: 300 }] },
      { type: "gallery", title: "Gallery", images: [] as string[] },
      { type: "contact", title: "Visit us", phone: "", address: "" },
    ],
  },
  restaurant: {
    color: "#B3261E",
    sections: [
      { type: "hero", title: "Taste the difference", text: "Fresh food, every day" },
      { type: "services", title: "Our menu", items: [{ name: "Thali", price: 150 }] },
      { type: "gallery", title: "Gallery", images: [] as string[] },
      { type: "contact", title: "Visit us", phone: "", address: "" },
    ],
  },
};