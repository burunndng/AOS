import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // Allow base path to be configurable via environment variable
  // Default to '/' for local dev and Vercel, use '/AOS/' for GitHub Pages
  const base = process.env.VITE_BASE_PATH || '/';

  // Get API keys from environment variables (passed by GitHub Actions) or .env files
  const geminiApiKey = process.env.GEMINI_API_KEY || env.GEMINI_API_KEY;
  const openrouterApiKey = process.env.OPENROUTER_API_KEY || env.OPENROUTER_API_KEY;

  return {
    base,
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '/api'),
        },
      },
    },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['pwa-64x64.svg', 'robots.txt', '404.html'],
        manifest: {
          name: 'Aura OS — Integral Life Practice',
          short_name: 'AuraOS',
          description: 'AI-guided Integral Life Practice: Body, Mind, Spirit, Shadow development through guided wizards, assessments, and coaching.',
          theme_color: '#0c0a09',
          background_color: '#0c0a09',
          display: 'standalone',
          orientation: 'portrait-primary',
          scope: base,
          start_url: base,
          icons: [
            {
              src: `${base}pwa-64x64.svg`,
              sizes: '64x64',
              type: 'image/svg+xml'
            },
            {
              src: `${base}pwa-192x192.svg`,
              sizes: '192x192',
              type: 'image/svg+xml'
            },
            {
              src: `${base}pwa-512x512.svg`,
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'any'
            },
            {
              src: `${base}maskable-icon-512x512.svg`,
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          runtimeCaching: [
            // App shell caching (HTML + critical JS)
            {
              urlPattern: /\/(index\.html)?$/,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'app-shell',
                networkTimeoutSeconds: 3,
                expiration: { maxEntries: 1 },
                cacheableResponse: { statuses: [0, 200] }
              }
            },
            // JS chunks (all .js files)
            {
              urlPattern: /\.js$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'js-chunks',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 30 * 24 * 60 * 60 // 30 days
                }
              }
            },
            // CSS files
            {
              urlPattern: /\.css$/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'css-chunks',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 30 * 24 * 60 * 60
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'jsdelivr-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ],
          skipWaiting: true,
          clientsClaim: true
        }
      })
    ],
    define: {
      'process.env.API_KEY': JSON.stringify(geminiApiKey),
      'process.env.GEMINI_API_KEY': JSON.stringify(geminiApiKey),
      'process.env.OPENROUTER_API_KEY': JSON.stringify(openrouterApiKey),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react')) return 'vendor-react';
              if (id.includes('d3')) return 'vendor-d3';
              // NOTE: three.js intentionally NOT pre-chunked here.
              // It lazy-chunks with ConsciousnessGraph (only loaded when user opens that wizard).
              // Pre-chunking was costing ~142KB gzip on every initial page load.
              if (id.includes('topojson')) return 'vendor-topojson';
            }

            if (id.includes('/constants/')) {
              return 'constants';
            }

            if (id.includes('types.ts')) {
              return 'types';
            }

            // Extract shared services (used by multiple wizards)
            if (id.includes('/services/intelligenceHub') || id.includes('/services/insightGenerator') ||
                id.includes('/services/aiService') || id.includes('/services/openRouterService')) {
              return 'services-core';
            }

            // Extract context providers
            if (id.includes('/contexts/')) {
              return 'contexts';
            }

            if (id.includes('/components/ConsciousnessGraph') || id.includes('/components/ILPKnowledgeGraph') || id.includes('/components/ILPGraphQuiz')) {
              return 'viz-d3';
            }

            if (id.includes('/components/ThreeTwoOneWizard') || id.includes('/components/IFSWizard') || id.includes('/components/BiasDetectiveWizard') ||
              id.includes('/components/SubjectObjectWizard') || id.includes('/components/PerspectiveShifterWizard') || id.includes('/components/PolarityMapperWizard')) {
              return 'wizards-shadow';
            }

            if (id.includes('/components/SchemaDetectiveWizard')) {
              return 'wizards-schema';
            }

            if (id.includes('/components/SomaticGeneratorWizard') || id.includes('/components/MeditationWizard') || id.includes('/components/RoleAlignmentWizard') ||
              id.includes('/components/KeganAssessmentWizard') || id.includes('/components/RelationalPatternChatbot') || id.includes('/components/JhanaTracker')) {
              return 'wizards-practice';
            }

            if (id.includes('/components/PracticeInfoModal') || id.includes('/components/PracticeExplanationModal') || id.includes('/components/PracticeCustomizationModal') ||
              id.includes('/components/CustomPracticeModal') || id.includes('/components/GuidedPracticeGenerator')) {
              return 'modals';
            }

            if (id.includes('/components/MindToolsTab') || id.includes('/components/ShadowToolsTab') || id.includes('/components/BodyToolsTab') || id.includes('/components/SpiritToolsTab')) {
              return 'tabs-tools';
            }

            if (id.includes('/components/StackTab') || id.includes('/components/BrowseTab') || id.includes('/components/TrackerTab') || id.includes('/components/StreaksTab')) {
              return 'tabs-practice';
            }

            if (id.includes('/components/AqalTab') || id.includes('/components/RecommendationsTab') || id.includes('/components/LibraryTab') || id.includes('/components/JourneyTab')) {
              return 'tabs-analysis';
            }

            return undefined;
          }
        }
      },
      chunkSizeWarningLimit: 1500,
    }
  };
});
