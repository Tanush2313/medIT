/**
 * Google Maps & Real-Time Address Service
 * ---------------------------------------
 * Integrates:
 * 1. Google Maps JavaScript API + Places Autocomplete + Geocoder
 * 2. Browser Geolocation API for live GPS coordinates
 * 3. Nominatim (OpenStreetMap) fallback when VITE_GOOGLE_MAPS_API_KEY is not yet configured
 */

const RUNTIME_KEY_STORAGE = 'medit_google_maps_api_key';
let loaderPromise = null;

export function getGoogleMapsApiKey() {
  const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (envKey && envKey.trim()) return envKey.trim();
  try {
    return window.localStorage.getItem(RUNTIME_KEY_STORAGE)?.trim() || '';
  } catch {
    return '';
  }
}

export function saveRuntimeGoogleMapsApiKey(key) {
  try {
    if (key && key.trim()) {
      window.localStorage.setItem(RUNTIME_KEY_STORAGE, key.trim());
    } else {
      window.localStorage.removeItem(RUNTIME_KEY_STORAGE);
    }
    loaderPromise = null;
  } catch {
    // Ignore storage errors
  }
}

export function loadGoogleMapsScript(apiKey = getGoogleMapsApiKey()) {
  if (!apiKey) {
    return Promise.reject(new Error('Google Maps API key is not configured.'));
  }

  if (window.google?.maps?.places) {
    return Promise.resolve(window.google.maps);
  }

  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('medit-google-maps-sdk');
    if (existing) existing.remove();

    const callbackName = `__meditInitMap_${Date.now()}`;
    window[callbackName] = () => {
      delete window[callbackName];
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error('Google Maps SDK loaded without google.maps namespace.'));
      }
    };

    const script = document.createElement('script');
    script.id = 'medit-google-maps-sdk';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places&callback=${callbackName}`;
    script.onerror = () => {
      delete window[callbackName];
      loaderPromise = null;
      reject(new Error('Failed to load Google Maps script. Check your API key or network.'));
    };

    document.head.appendChild(script);
  });

  return loaderPromise;
}

export function parseGoogleAddressComponents(components = [], formattedAddress = '', location = null) {
  const findType = (...types) =>
    components.find((c) => types.some((t) => c.types?.includes(t)))?.long_name || '';

  const streetNumber = findType('street_number');
  const route = findType('route');
  const premise = findType('premise', 'subpremise');
  const sublocality2 = findType('sublocality_level_2', 'neighborhood');
  const sublocality1 = findType('sublocality_level_1', 'sublocality');
  const city = findType('locality', 'administrative_area_level_2');
  const pincode = findType('postal_code');

  const lineParts = [premise, streetNumber, route, sublocality2].filter(Boolean);
  const line1 =
    lineParts.length > 0
      ? lineParts.join(', ')
      : formattedAddress.split(',').slice(0, 2).join(',').trim();

  const area = sublocality1 || sublocality2 || city || 'Selected Area';
  const lat = typeof location?.lat === 'function' ? location.lat() : location?.lat ?? null;
  const lng = typeof location?.lng === 'function' ? location.lng() : location?.lng ?? null;

  return {
    line1,
    area,
    city: city || 'Bengaluru',
    pincode: pincode || '560001',
    lat,
    lng,
    formattedAddress,
  };
}

export async function reverseGeocodeCoords(lat, lng) {
  if (window.google?.maps?.Geocoder) {
    try {
      const geocoder = new window.google.maps.Geocoder();
      const result = await new Promise((resolve, reject) => {
        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
          if (status === 'OK' && results?.length) {
            resolve(results[0]);
          } else {
            reject(new Error(`Google Geocoder failed: ${status}`));
          }
        });
      });

      return {
        ...parseGoogleAddressComponents(
          result.address_components,
          result.formatted_address,
          { lat, lng }
        ),
        provider: 'google',
      };
    } catch {
      // Fall through to Nominatim fallback if Google Geocoder API isn't enabled on key
    }
  }

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
    lat
  )}&lon=${encodeURIComponent(lng)}&addressdetails=1`;
  const resp = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) {
    throw new Error('Could not resolve coordinates to a street address.');
  }
  const data = await resp.json();
  const addr = data.address || {};

  const lineParts = [
    addr.house_number,
    addr.building,
    addr.road,
    addr.neighbourhood,
    addr.residential,
  ].filter(Boolean);

  const area =
    addr.suburb ||
    addr.city_district ||
    addr.neighbourhood ||
    addr.town ||
    addr.city ||
    'Current Location';

  const city = addr.city || addr.town || addr.state_district || addr.state || 'Bengaluru';
  const pincode = (addr.postcode || '').replace(/\D/g, '').slice(0, 6) || '560001';

  return {
    line1:
      lineParts.join(', ') ||
      data.display_name?.split(',').slice(0, 2).join(',').trim() ||
      'Detected GPS Location',
    area,
    city,
    pincode,
    lat,
    lng,
    formattedAddress: data.display_name || `${area}, ${city}`,
    provider: 'gps-fallback',
  };
}

export async function searchAddressesFallback(query) {
  if (!query || query.trim().length < 3) return [];
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=in&q=${encodeURIComponent(
    query.trim()
  )}`;
  const resp = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) return [];
  const results = await resp.json();
  return results.map((item) => {
    const addr = item.address || {};
    const area =
      addr.suburb ||
      addr.neighbourhood ||
      addr.city_district ||
      addr.town ||
      addr.city ||
      item.name ||
      'Selected Area';
    const city = addr.city || addr.town || addr.state_district || addr.state || 'India';
    const pincode = (addr.postcode || '').replace(/\D/g, '').slice(0, 6) || '560001';
    const lineParts = [addr.house_number, addr.road, addr.suburb].filter(Boolean);

    return {
      line1: lineParts.join(', ') || item.display_name.split(',').slice(0, 2).join(',').trim(),
      area,
      city,
      pincode,
      lat: Number(item.lat),
      lng: Number(item.lon),
      formattedAddress: item.display_name,
      provider: 'fallback',
    };
  });
}

export function getGoogleMapsExternalUrl({ lat, lng, addressText }) {
  if (lat && lng) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText || '')}`;
}
