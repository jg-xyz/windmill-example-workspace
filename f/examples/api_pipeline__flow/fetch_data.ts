export async function main(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, { headers });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  return {
    url,
    status: res.status,
    data: Array.isArray(data) ? data : [data],
  };
}
