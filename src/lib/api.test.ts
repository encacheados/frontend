import { describe, expect, it, vi } from 'vitest';
import { fetchHello } from './api';

const data = { message: 'Hola desde el backend', version: 'v0.1.0', timestamp: '2026-10-02T00:00:00Z' };

describe('fetchHello', () => {
  it('llama a /api/hello y devuelve la respuesta', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: true, json: async () => data });

    const result = await fetchHello('https://api.ejemplo.com/', fetchFn as unknown as typeof fetch);

    expect(fetchFn).toHaveBeenCalledWith('https://api.ejemplo.com/api/hello');
    expect(result).toEqual(data);
  });

  it('lanza un error si el backend no responde OK', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 503 });

    await expect(fetchHello('https://api.ejemplo.com', fetchFn as unknown as typeof fetch)).rejects.toThrow('503');
  });
});
