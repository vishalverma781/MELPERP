// Robust image & document URL resolver for all deployment environments

export const getImageSrc = (pic) => {
  if (!pic) return null;

  try {
    // 1. If it's a browser File or Blob (e.g., during file selection)
    if (typeof window !== "undefined" && (pic instanceof File || pic instanceof Blob)) {
      return URL.createObjectURL(pic);
    }

    if (typeof pic === "string") {
      const trimmed = pic.trim();
      if (!trimmed) return null;

      // 2. Base64 data URL (Permanent in MongoDB - works anywhere, offline or deployed)
      if (trimmed.startsWith("data:image/") || trimmed.startsWith("data:")) {
        return trimmed;
      }

      // 3. Absolute HTTP / HTTPS URL
      if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
      }

      // 4. Relative file path from backend (e.g. "uploads/xyz.jpg" or "xyz.jpg")
      const cleanPath = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");

      let apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");
      if (!apiBase || apiBase === "") {
        apiBase = typeof window !== "undefined" ? window.location.origin : "";
      }

      if (cleanPath.startsWith("uploads/")) {
        return `${apiBase}/${cleanPath}`;
      }
      return `${apiBase}/uploads/${cleanPath}`;
    }

    return null;
  } catch (error) {
    console.error("Invalid image source:", error);
    return null;
  }
};

export const getDocumentSrc = (doc) => {
  if (!doc) return null;

  try {
    if (typeof window !== "undefined" && (doc instanceof File || doc instanceof Blob)) {
      return URL.createObjectURL(doc);
    }

    if (typeof doc === "string") {
      const trimmed = doc.trim();
      if (!trimmed) return null;

      if (trimmed.startsWith("data:") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
      }

      const cleanPath = trimmed.replace(/\\/g, "/").replace(/^\/+/, "");
      let apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");
      if (!apiBase || apiBase === "") {
        apiBase = typeof window !== "undefined" ? window.location.origin : "";
      }

      if (cleanPath.startsWith("uploads/")) {
        return `${apiBase}/${cleanPath}`;
      }
      return `${apiBase}/uploads/${cleanPath}`;
    }

    return null;
  } catch (error) {
    console.error("Invalid document source:", error);
    return null;
  }
};
