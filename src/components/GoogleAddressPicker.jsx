import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  LocateFixed,
  Search,
  Loader2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  getGoogleMapsApiKey,
  saveRuntimeGoogleMapsApiKey,
  loadGoogleMapsScript,
  parseGoogleAddressComponents,
  reverseGeocodeCoords,
  searchAddressesFallback,
  getGoogleMapsExternalUrl,
} from '../services/googleMaps';
import { useDebounce } from '../hooks/useDebounce';

export function GoogleAddressPicker({
  onSelectAddress,
  initialCenter = { lat: 12.9784, lng: 77.6408 },
  compact = false,
}) {
  const [apiKey, setApiKey] = useState(() => getGoogleMapsApiKey());
  const [keyInput, setKeyInput] = useState('');
  const [showKeyForm, setShowKeyForm] = useState(false);

  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 350);
  const [fallbackResults, setFallbackResults] = useState([]);
  const [searchingFallback, setSearchingFallback] = useState(false);

  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [resolvedAddress, setResolvedAddress] = useState(null);

  const searchInputRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerInstanceRef = useRef(null);

  // Load Google Maps SDK if key exists
  useEffect(() => {
    if (!apiKey) {
      setSdkReady(false);
      return;
    }
    let cancelled = false;
    setSdkError('');
    loadGoogleMapsScript(apiKey)
      .then(() => {
        if (!cancelled) setSdkReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setSdkReady(false);
          setSdkError(err.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  // Initialize Google Map + Places Autocomplete when SDK is ready
  useEffect(() => {
    if (!sdkReady || !window.google?.maps) return;

    const maps = window.google.maps;

    if (mapContainerRef.current && !mapInstanceRef.current) {
      const center = resolvedAddress?.lat
        ? { lat: resolvedAddress.lat, lng: resolvedAddress.lng }
        : initialCenter;

      const map = new maps.Map(mapContainerRef.current, {
        center,
        zoom: 15,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      const marker = new maps.Marker({
        position: center,
        map,
        draggable: true,
        title: 'Drag to set exact delivery location',
      });

      const handleNewCoords = async (lat, lng) => {
        try {
          const parsed = await reverseGeocodeCoords(lat, lng);
          setResolvedAddress(parsed);
          setSearchQuery(parsed.formattedAddress);
          onSelectAddress && onSelectAddress(parsed);
        } catch (err) {
          setGeoError(err.message);
        }
      };

      marker.addListener('dragend', () => {
        const pos = marker.getPosition();
        if (pos) handleNewCoords(pos.lat(), pos.lng());
      });

      map.addListener('click', (e) => {
        if (!e.latLng) return;
        marker.setPosition(e.latLng);
        map.panTo(e.latLng);
        handleNewCoords(e.latLng.lat(), e.latLng.lng());
      });

      mapInstanceRef.current = map;
      markerInstanceRef.current = marker;
    }

    if (searchInputRef.current && maps.places) {
      const autocomplete = new maps.places.Autocomplete(searchInputRef.current, {
        fields: ['address_components', 'formatted_address', 'geometry'],
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place?.geometry?.location) return;
        const parsed = parseGoogleAddressComponents(
          place.address_components,
          place.formatted_address,
          place.geometry.location
        );
        setResolvedAddress(parsed);
        setSearchQuery(parsed.formattedAddress);
        setGeoError('');

        if (mapInstanceRef.current && markerInstanceRef.current && parsed.lat && parsed.lng) {
          const pos = { lat: parsed.lat, lng: parsed.lng };
          mapInstanceRef.current.panTo(pos);
          mapInstanceRef.current.setZoom(16);
          markerInstanceRef.current.setPosition(pos);
        }
        onSelectAddress && onSelectAddress(parsed);
      });
    }
  }, [sdkReady]);

  // Fallback address search when Google Maps SDK is not configured
  useEffect(() => {
    if (sdkReady) {
      setFallbackResults([]);
      return;
    }
    if (!debouncedQuery || debouncedQuery.trim().length < 3) {
      setFallbackResults([]);
      return;
    }
    let active = true;
    setSearchingFallback(true);
    searchAddressesFallback(debouncedQuery)
      .then((res) => {
        if (active) setFallbackResults(res);
      })
      .finally(() => {
        if (active) setSearchingFallback(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, sdkReady]);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        try {
          const parsed = await reverseGeocodeCoords(lat, lng);
          setResolvedAddress(parsed);
          setSearchQuery(parsed.formattedAddress);
          if (mapInstanceRef.current && markerInstanceRef.current) {
            const pos = { lat, lng };
            mapInstanceRef.current.panTo(pos);
            mapInstanceRef.current.setZoom(16);
            markerInstanceRef.current.setPosition(pos);
          }
          onSelectAddress && onSelectAddress(parsed);
        } catch (err) {
          setGeoError(err.message || 'Unable to resolve street address from GPS.');
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setGeoError('Location permission denied. Please allow location access or search manually.');
        } else {
          setGeoError('Could not detect GPS location. Try searching your street or PIN code.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleApplyFallbackResult = (item) => {
    setResolvedAddress(item);
    setSearchQuery(item.formattedAddress);
    setFallbackResults([]);
    onSelectAddress && onSelectAddress(item);
  };

  const handleSaveKey = (e) => {
    e.preventDefault();
    saveRuntimeGoogleMapsApiKey(keyInput);
    setApiKey(keyInput.trim());
    setShowKeyForm(false);
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-[#F7FCF9] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#087C50]" />
          <span className="text-xs font-extrabold text-[#183D30]">
            Real-Time Address &amp; Map Picker
          </span>
          {sdkReady ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#087C50] text-[10px] font-bold">
              Google Maps Active
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
              GPS + Live Search
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowKeyForm((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#087C50] hover:underline cursor-pointer"
        >
          <KeyRound className="w-3 h-3" />
          {apiKey ? 'Google API Key' : 'Connect Google Maps Key'}
        </button>
      </div>

      {showKeyForm && (
        <form
          onSubmit={handleSaveKey}
          className="p-3 rounded-xl bg-white border border-emerald-200 space-y-2"
        >
          <p className="text-[11px] text-[#4B6B5F]">
            Paste a Google Maps JavaScript API key (with <strong>Maps JS</strong>,{' '}
            <strong>Places</strong> &amp; <strong>Geocoding</strong> enabled), or set{' '}
            <code className="px-1 py-0.5 rounded bg-[#F0F8F3]">VITE_GOOGLE_MAPS_API_KEY</code> in{' '}
            <code className="px-1 py-0.5 rounded bg-[#F0F8F3]">.env</code>.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-emerald-200 text-xs"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-[#087C50] text-white text-xs font-bold cursor-pointer"
            >
              Apply
            </button>
          </div>
        </form>
      )}

      {/* Search + GPS Action */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#4B6B5F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              sdkReady
                ? 'Search address with Google Places...'
                : 'Search street, landmark, or area in India...'
            }
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-white text-xs sm:text-sm text-[#183D30] focus:outline-none focus:border-[#087C50]"
          />
          {searchingFallback && (
            <Loader2 className="w-4 h-4 text-[#087C50] animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
          )}
        </div>

        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={locating}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#087C50] hover:bg-[#066340] disabled:opacity-60 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer"
        >
          {locating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LocateFixed className="w-4 h-4" />
          )}
          {locating ? 'Detecting...' : 'Use Live GPS'}
        </button>
      </div>

      {/* Fallback search dropdown */}
      {!sdkReady && fallbackResults.length > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-white divide-y divide-emerald-50 shadow-sm max-h-44 overflow-y-auto">
          {fallbackResults.map((item, idx) => (
            <button
              key={`${item.lat}-${idx}`}
              type="button"
              onClick={() => handleApplyFallbackResult(item)}
              className="w-full text-left px-3.5 py-2.5 hover:bg-[#F0F8F3] transition-colors cursor-pointer"
            >
              <p className="text-xs font-bold text-[#183D30] line-clamp-1">{item.line1}</p>
              <p className="text-[11px] text-[#4B6B5F] line-clamp-1">
                {item.area}, {item.city} – {item.pincode}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Interactive Google Map Canvas (when API key is active) */}
      {sdkReady && (
        <div className="space-y-1.5">
          <div
            ref={mapContainerRef}
            className={`w-full rounded-xl border border-emerald-200 overflow-hidden bg-emerald-50 ${
              compact ? 'h-44' : 'h-56'
            }`}
          />
          <p className="text-[11px] text-[#4B6B5F]">
            Click anywhere on the map or drag the pin to fine-tune your exact doorstep location.
          </p>
        </div>
      )}

      {sdkError && (
        <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{sdkError}</span>
        </div>
      )}

      {geoError && (
        <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{geoError}</span>
        </div>
      )}

      {resolvedAddress && (
        <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white border border-emerald-200">
          <div className="flex items-start gap-2 text-xs">
            <CheckCircle2 className="w-4 h-4 text-[#087C50] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#183D30]">
                {resolvedAddress.line1} • {resolvedAddress.area}
              </p>
              <p className="text-[#4B6B5F]">
                {resolvedAddress.city} – {resolvedAddress.pincode}
                {resolvedAddress.lat &&
                  ` (${Number(resolvedAddress.lat).toFixed(4)}, ${Number(
                    resolvedAddress.lng
                  ).toFixed(4)})`}
              </p>
            </div>
          </div>
          <a
            href={getGoogleMapsExternalUrl({
              lat: resolvedAddress.lat,
              lng: resolvedAddress.lng,
              addressText: resolvedAddress.formattedAddress,
            })}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#087C50] hover:underline shrink-0"
          >
            Map <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </div>
  );
}
