import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Northline — Admin Dashboard",
        short_name: "Northline",
        description: "A modern SaaS admin dashboard for managing users, products, orders, and more.",
        theme_color: "#0A0A0B",
        background_color: "#0A0A0B",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        // Cache the app shell (JS/CSS/HTML) so the dashboard's UI loads
        // instantly and works offline. Mock data lives in the JS bundle
        // itself, so cached pages remain fully interactive offline.
        globPatterns: ["**/*.{js,css,html,svg,ico}"],
        navigateFallback: "/index.html",
        runtimeCaching: [
          {
            // Avatars/product images are fetched from external placeholder
            // services (dicebear, picsum) — cache them so they persist
            // across sessions and survive brief connectivity drops.
            urlPattern: ({ url }) =>
              url.hostname.includes("dicebear.com") || url.hostname.includes("picsum.photos"),
            handler: "CacheFirst",
            options: {
              cacheName: "external-images",
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules")) {
            if (id.includes("recharts") || id.includes("d3-")) return "vendor-charts"
            if (id.includes("xlsx")) return "vendor-xlsx"
            if (id.includes("jspdf") || id.includes("html2canvas")) return "vendor-pdf"
            if (id.includes("@radix-ui")) return "vendor-radix"
            if (id.includes("react-dom") || id.includes("/react/") || id.includes("react-router")) {
              return "vendor-react"
            }
          }
        },
      },
    },
  },
})
