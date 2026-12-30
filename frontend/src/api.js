export async function postAPI(endpoint, data) {
  const response = await fetch(`/api${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const output = await response.json().catch(() => null);

  if (!response.ok || output === null) {
    throw new Error(
      output?.detail && typeof output.detail === "string"
        ? output.detail
        : `Server unavailable or invalid response (${response.status}). Please try again.`
    );
  }

  return output;
}