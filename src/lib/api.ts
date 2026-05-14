/**
 * API Utility for PetMetric Backend
 * Ensures stable communication, health checks, and retry logic.
 */

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:5000";

export interface BackendStatus {
  status: 'online' | 'offline' | 'checking';
  librosa?: boolean;
  version?: string;
  error?: string;
}

/**
 * Pings the backend health endpoint
 */
export async function checkBackendHealth(): Promise<BackendStatus> {
  const timeout = 3000;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
      headers: { 'Accept': 'application/json' }
    });
    
    clearTimeout(id);

    if (response.ok) {
      await response.json();
      return {
        status: 'online'
      };
    }
    return { status: 'offline' };
  } catch (err: any) {
    clearTimeout(id);
    return { status: 'offline' };
  }
}

const apiCache = new Map<string, { response: any, timestamp: number }>();
const CACHE_TTL = 10000; // 10 seconds cache for simple GET requests

/**
 * Fetch helper with automatic retry logic, caching, and throttling
 */
export async function fetchWithRetry(
  _endpoint: string, 
  options: RequestInit = {}, 
  retries = 3, 
  interval = 1000
): Promise<Response> {
  const url = _endpoint.startsWith('http') ? _endpoint : `${BACKEND_URL}${_endpoint}`;
  const isGet = !options.method || options.method.toUpperCase() === 'GET';
  
  // 1. Simple Cache Check for GET requests
  if (isGet) {
    const cached = apiCache.get(url);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      // Re-wrap cached response as a Response object if needed, 
      // but usually we just want the data. For simplicity here, 
      // we'll return a new Response from the cached stringified body.
      return new Response(JSON.stringify(cached.response), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'x-from-cache': 'true' }
      });
    }
  }
  
  let lastError: any;
  
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        }
      });
      
      if (response.ok) {
        // 2. Cache successful GET responses
        if (isGet) {
          const clone = response.clone();
          const data = await clone.json();
          apiCache.set(url, { response: data, timestamp: Date.now() });
        }
        return response;
      }
      
      if (response.status >= 400 && response.status < 500) {
        return response; 
      }
      
      lastError = new Error(`HTTP Error ${response.status}`);
    } catch (err: any) {
      lastError = err;
    }
    
    if (i < retries - 1) {
      await new Promise(resolve => setTimeout(resolve, interval));
    }
  }
  
  throw lastError;
}
