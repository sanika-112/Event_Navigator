/**
 * Escape user-supplied strings before building MongoDB $regex / RegExp queries.
 */
const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Validate that a URL (when non-empty) uses http: or https: protocol.
 */
const isValidHttpUrl = (value) => {
  if (!value || !String(value).trim()) return true;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

module.exports = {
  escapeRegex,
  isValidHttpUrl,
};
