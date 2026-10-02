export interface HelloResponse {
  message: string;
  version: string;
  timestamp: string;
}

export async function fetchHello(
  baseUrl: string,
  fetchFn: typeof fetch = fetch,
): Promise<HelloResponse> {
  const response = await fetchFn(`${baseUrl.replace(/\/$/, '')}/api/hello`);
  if (!response.ok) {
    throw new Error(`El backend respondió con estado ${response.status}`);
  }
  return (await response.json()) as HelloResponse;
}
