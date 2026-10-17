// Central configuration — edit values here.
export const site = {
  brand: "TECH FORGE",
  tagline: "Build. Code. Innovate.",
  whatsappNumber: "94776471681",
  youtubeUrl: "https://youtube.com/@techforge.26",
  // TikTok profile URL — drives every TikTok button on the site.
  tiktokUrl: "https://www.tiktok.com/@tech.forge26",
};

export const waLink = (text = "Hi Tech Forge! I would like to order a website.") =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const packages = [
  { id: "Basic", name: "BASIC", price: 10, popular: false, features: ["One-page website", "Mobile responsive", "Modern design", "Contact button"] },
  { id: "Business", name: "BUSINESS", price: 20, popular: true, features: ["Multi-section business website", "Professional design", "Contact form", "WhatsApp integration", "Mobile optimization"] },
  { id: "Premium", name: "PREMIUM", price: 40, popular: false, features: ["Custom multi-page website", "Premium interface", "Advanced interactive features", "Custom functionality by agreement"] },
];

export const projects = [
  { title: "JARVIS — AI Assistant", desc: "A futuristic AI assistant interface with an interactive network visualization, inspector panel, filters, and command bar.", tags: ["AI", "Interactive UI", "JARVIS"], details: "JARVIS features a dark, futuristic dashboard with connected visual nodes, categorized information, an inspector panel, and an assistant command bar." },
  { title: "ESP32 Traffic Light System", desc: "A traffic light simulation controlled by an ESP32 microcontroller.", tags: ["ESP32", "LEDs", "C++"], details: "This project uses an ESP32 to cycle red, yellow and green LEDs in a timed traffic light sequence. Great for learning GPIO control and timing logic." },
  { title: "Arduino Knight Rider LEDs", desc: "The classic scanning LED light effect built with Arduino.", tags: ["Arduino", "LEDs"], details: "A row of LEDs lights up back and forth in the famous Knight Rider pattern, demonstrating loops and digital outputs on Arduino." },
  { title: "RGB LED Controller", desc: "Mix colors with an RGB LED using PWM signals.", tags: ["Arduino", "PWM", "RGB"], details: "Control red, green and blue channels of an RGB LED with PWM to create custom colors and transitions." },
  { title: "OLED Display Projects", desc: "Displaying text and graphics on small OLED screens.", tags: ["OLED", "I2C", "ESP32"], details: "Experiments drawing text, shapes and data on an I2C OLED display connected to a microcontroller." },
  { title: "More Projects Coming Soon", desc: "New robotics and electronics builds are on the way.", tags: ["Coming Soon"], details: "Stay tuned on the Tech Forge YouTube channel for upcoming projects." },
];

// Add video embed URLs here, e.g. "https://www.youtube.com/embed/VIDEO_ID"
export const videos = { tiktok: [] as string[], youtube: [] as string[] };
