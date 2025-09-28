import crypto from 'crypto';

function normalizeString(s: string = ''): string {
  return s
    .toString()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function makeDedupeHash(data: {
  title: string;
  startDatetime: Date | string;
  organizerName: string;
  city: string;
}): string {
  const parts = [
    normalizeString(data.title || ''),
    new Date(data.startDatetime).toISOString().split('T')[0] || '',
    normalizeString(data.organizerName || ''),
    normalizeString(data.city || '')
  ];
  
  return crypto
    .createHash('sha1')
    .update(parts.join('|'))
    .digest('hex');
}
