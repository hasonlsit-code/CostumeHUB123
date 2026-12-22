// GitHub Pages serves only the UI. Never fall back to the visitor's localhost.
const onPages = process.env.REACT_APP_GITHUB_PAGES === 'true';
const configuredURL = (process.env.REACT_APP_API_URL || '').trim().replace(/\/+$/, '');
export const API_URL = configuredURL || (onPages ? '' : 'http://localhost:9999');
export const previewOnly = onPages && !API_URL;
