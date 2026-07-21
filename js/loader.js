function fetchJSON(path, fallback = []) {
  return fetch(path, { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Unable to load ${path} (${response.status})`);
      }
      return response.json();
    })
    .catch((error) => {
      console.warn(error.message);
      return fallback;
    });
}

window.fetchJSON = fetchJSON;
