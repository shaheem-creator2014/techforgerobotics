# TechForge Robotics

The TanStack Start homepage combines the existing project catalogue, Supabase content, portfolio, videos, service packages and WhatsApp order form with browser-based electronics tools. The legacy /index redirect and /admin remain in place.

## Local development

Use Node 24 and Bun 1.5 or compatible. Run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run dev
```

Visit the address printed by Vite. For the published catalogue, copy .env.example to .env.local and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Use the existing project's public values. Without both, built-in entries and the static public app snapshot in src/config/published.ts appear and the admin backend is unavailable. Keep service-role keys out of the browser and enforce row-level security and storage policies. See ADMIN-SETUP.md.

## Explore

- Use Ctrl+K or the compass for sections, tools and projects. Search projects by component and filter by level. Share uses a title-based deep link. Renaming a project changes its URL. Saved projects, the last five viewed titles, theme and editor buffers are local to this browser.
- JARVIS matches phrases locally. Try “Open Robotics Lab”, “Show ESP32 projects”, “Show pricing”, “Activate dark mode” or “What is PWM?”. Mic requires browser support and permission. Recognition may send speech to the browser vendor. Type instead when unavailable. Voice replies use the operating system’s voices.
- The lab demonstrates eight simplified circuits. It includes a pin reference and a separate breadboard for planning jumper connections. It does not solve electrical networks or execute firmware. Check the exact board and module datasheets before wiring. Built-in tutorials are new examples, separate from original project files.
- Studio lazy-loads CodeMirror. Run Python starts a fresh Pyodide worker and downloads roughly 14 MB of local runtime files on first use. Stop terminates the worker. Only run trusted scripts. The worker shares the site origin and is not a security sandbox. Arduino and MicroPython are editing and download modes.
- Toolbox uses ideal formulas. Units are shown beside each input. The unit converter changes SI prefixes for the same quantity. Resistance uses two components. The four-band calculator supports gold and silver tolerances.
- Package prices come from src/config/site.ts. The estimate adds optional user-entered external costs. The order form opens a WhatsApp draft for review.
- Install on supporting HTTPS browsers. The production service worker caches the public homepage and visited static tools. Visit the desired tool online before going offline. Supabase, Python runtime, third-party embeds and voice recognition can require connectivity.

## Verification and release

```sh
bun run test
bunx tsc --noEmit
bun run build
node .output/server/index.mjs
# Build Vercel output locally without deploying
VERCEL=1 bun run build
```

The dev and build scripts copy Pyodide assets from node_modules into ignored public/runtime. Use the normal build script on Vercel with Node 24. Nitro selects the Vercel preset when VERCEL is set. Verify both Supabase public variables on the target before any release. Keep the existing Google verification file. Update the canonical hostname in sitemap.xml, robots.txt and the route metadata if the domain changes.

Before publishing, test authenticated admin CRUD with a staging database, voice on a supported device, installation on target mobile browsers, the WhatsApp draft and published media. Do not push to a connected Lovable or Vercel branch until the owner approves release.

## Instruments

Open the second row of homepage tools or use Ctrl+K. Circuit Designer saves LED wiring locally, previews the sequence and generates an ESP32 Arduino sketch. Robot Arm solves planar inverse kinematics for two ideal links without collisions or joint limits. Serial Monitor reads newline-delimited numbers via Web Serial on supported desktop browsers over HTTPS. Disconnect actuators before opening a port because some boards reset. Demo data is generated locally. Stop before exporting to freeze the latest 1,000 samples.

## Ask AI

Open Ask AI on the homepage or from the JARVIS panel. The first submission downloads the selected Unsloth Q4_K_M quantization of Qwen3 (0.6B, 1.7B or 4B) from Hugging Face. These are pretrained models. The client runs inference with wllama and WebAssembly, without a hosted inference service. Browser storage may cache the model. Clear site data to remove stored models and local preferences. Use a recent desktop browser and start with Fast on lower-memory devices.

Text prompts stay in the tab. The model sees up to three prior exchanges subject to a context budget. Closing the chat clears the conversation. It cannot browse, operate hardware or run generated code. Check factual claims and code before use. The separate rule-based assistant still handles site navigation and speech commands.
