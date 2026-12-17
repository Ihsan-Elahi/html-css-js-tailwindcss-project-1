(() => {
  const apiBase = window.DairaConfig?.API_BASE;
  if (!apiBase) {
    throw new Error("DairaConfig.API_BASE must be set before loading api.js.");
  }

  const request = async (path, options = {}) => {
    const response = await fetch(new URL(path, `${apiBase.replace(/\/+$/, "")}/`), {
      ...options,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
    });

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(payload?.error?.message || `Request failed (${response.status}).`);
    }
    return payload.data;
  };

  window.DairaApi = Object.freeze({
    get: (path) => request(path),
    post: (path, data) => request(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
    assetUrl: (path) => {
      if (!path) return "";
      try {
        return new URL(path, new URL("../", `${apiBase.replace(/\/+$/, "")}/`)).href;
      } catch {
        return "";
      }
    },
  });
})();
