import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    if (req.method === 'GET') {
      // Serve Service Worker
      const sw = `
        const CACHE_NAME = 'fintutto-v1';
        const ASSETS_TO_CACHE = [
          '/',
          '/index.html',
          '/Tool',
          '/Dashboard',
          '/SavedCalculations'
        ];

        self.addEventListener('install', (event) => {
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => {
              return cache.addAll(ASSETS_TO_CACHE);
            })
          );
        });

        self.addEventListener('fetch', (event) => {
          if (event.request.method !== 'GET') return;
          
          event.respondWith(
            caches.match(event.request).then((response) => {
              return response || fetch(event.request).then((response) => {
                const clonedResponse = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                  cache.put(event.request, clonedResponse);
                });
                return response;
              });
            }).catch(() => {
              return caches.match('/index.html');
            })
          );
        });

        self.addEventListener('activate', (event) => {
          event.waitUntil(
            caches.keys().then((cacheNames) => {
              return Promise.all(
                cacheNames.map((cacheName) => {
                  if (cacheName !== CACHE_NAME) {
                    return caches.delete(cacheName);
                  }
                })
              );
            })
          );
        });
      `;

      return new Response(sw, {
        headers: {
          'Content-Type': 'application/javascript',
          'Cache-Control': 'public, max-age=3600'
        }
      });
    }

    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  } catch (error) {
    console.error('Service worker error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});