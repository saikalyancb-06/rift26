const DEFAULT_BASE_URL = "http://localhost:8000";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL;

export async function uploadCsv(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message = payload?.detail || "Failed to process CSV";
    throw new Error(message);
  }

  return response.json();
}

export async function fetchStoryline(ringId) {
  const response = await fetch(`${API_BASE_URL}/storyline/${ringId}`);

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const message = payload?.detail || "Failed to fetch storyline";
    throw new Error(message);
  }

  return response.json();
}
