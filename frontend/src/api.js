
export async function postAPI(endpoint, data) {
  const response = await fetch(`/api${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const output = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof output.detail === "string"
        ? output.detail
        : "Unable to complete the request."
    );
  }

  return output;
}
