// Stay22 lodging maps and Allez links for listing pages.
// Coordinates or a real address must already exist on the listing;
// callers skip the section when neither is present rather than guessing.

export const STAY22_AID = 'mindfulmarketingagen';
export const STAY22_CAMPAIGN = 'listing_page';
export const STAY22_EMBED_HEIGHT = 420;
// Zoom 11 keeps nearby towns and hotels in view for rural farm pins.
export const STAY22_ZOOM = 11;
export const STAY22_MAINCOLOR = 'f26a21';

export function hasStayCoords(lat, lng) {
  if (lat == null || lng == null || lat === '' || lng === '') return false;
  const la = Number(lat);
  const ln = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return false;
  if (Math.abs(la) > 90 || Math.abs(ln) > 180) return false;
  if (la === 0 && ln === 0) return false;
  return true;
}

export function listingAddress(listing) {
  if (!listing) return '';
  if (listing.fullAddress) return String(listing.fullAddress).trim();
  const place = [listing.city, listing.stateCode || listing.state].filter(Boolean).join(', ');
  return [listing.street, place, listing.postalCode].filter(Boolean).join(', ').trim();
}

export function hasListingLocation(listing) {
  return hasStayCoords(listing?.lat, listing?.lng) || Boolean(listingAddress(listing));
}

function stayParams({ lat, lng, address, campaign }) {
  const params = new URLSearchParams({
    aid: STAY22_AID,
    campaign: campaign || STAY22_CAMPAIGN,
  });
  if (hasStayCoords(lat, lng)) {
    params.set('lat', String(Number(lat)));
    params.set('lng', String(Number(lng)));
  } else if (address) {
    params.set('address', address);
  }
  return params;
}

export function stay22EmbedUrl({ lat, lng, address, campaign = STAY22_CAMPAIGN } = {}) {
  if (!hasStayCoords(lat, lng) && !address) return null;
  const params = stayParams({ lat, lng, address, campaign });
  params.set('zoom', String(STAY22_ZOOM));
  params.set('maincolor', STAY22_MAINCOLOR);
  return `https://www.stay22.com/embed/gm?${params}`;
}

export function stay22AllezUrl({ lat, lng, address, campaign = STAY22_CAMPAIGN } = {}) {
  if (!hasStayCoords(lat, lng) && !address) return null;
  return `https://www.stay22.com/allez/roam?${stayParams({ lat, lng, address, campaign })}`;
}

export function stayIntro(listing, place) {
  const name = listing?.name || 'this listing';
  const where = place || listingAddress(listing);
  const first = where
    ? `If you are visiting ${name} and staying overnight, these hotels and rentals are near ${where}.`
    : `If you are visiting ${name} and staying overnight, these hotels and rentals are near the farm.`;
  return `${first} Compare locations on the map, then book a stay close enough to arrive before the weekend crowds.`;
}

export function directionsUrl(listing, address) {
  if (hasStayCoords(listing?.lat, listing?.lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${listing.lat},${listing.lng}`;
  }
  const dest = address || listingAddress(listing);
  if (!dest) return '';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

export function googleMapsEmbedUrl(listing, address) {
  if (hasStayCoords(listing?.lat, listing?.lng)) {
    return `https://www.google.com/maps?q=${listing.lat},${listing.lng}&z=15&output=embed`;
  }
  const query = address || listingAddress(listing);
  if (!query) return '';
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}

export function mapAriaLabel(listing, place) {
  const name = listing?.name || 'this listing';
  return place ? `Map of ${name} in ${place}` : `Map of ${name}`;
}
