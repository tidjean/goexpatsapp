import { conf } from '../config/wsConfig';

export function normalizeMediaUrl(url?: string): string {
  const base = (conf && conf.mediasUrl) ? conf.mediasUrl : '';

  // If no base is configured, try to return the provided URL or empty string
  if (!base) {
    return url || '';
  }

  // If no url provided, return anonymous placeholder
  if (!url) {
    return base.replace(/\/+$/,'') + '/profile/anonymous.png';
  }

  // Absolute URL - return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // Strip any leading slashes
  url = url.replace(/^\/+/, '');

  // If the url includes the medias/ prefix, remove it to avoid duplication
  if (url.startsWith('medias/')) {
    url = url.substring('medias/'.length);
  }

  return base.replace(/\/+$/,'') + '/' + url;
}

export default normalizeMediaUrl;
