// components/Maps/IssueMap.tsx
// Fix: Removed redundant reference directive. @types/google.maps should be picked up automatically.
// <reference types="google.maps" />
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, HeatmapLayerF, InfoWindowF } from '@react-google-maps/api'; // Add InfoWindowF
import { IssueReport, LocationData } from '../../types';
import { DEFAULT_MAP_CENTER } from '../../constants';
import Button from '../Common/Button';
import Spinner from '../Common/Spinner';
import { NavLink } from 'react-router-dom'; // Import NavLink

interface IssueMapProps {
  issues?: IssueReport[];
  initialCenter?: LocationData;
  onSelectLocation?: (location: LocationData) => void;
  selectedLocation?: LocationData;
  zoom?: number;
  readOnly?: boolean; // If true, map is just for display, no selection
  // Fix: Replaced showHeatmap with displayMode for more versatile control
  displayMode?: 'single' | 'markers' | 'heatmap'; // 'single' for form, 'markers' for multiple, 'heatmap' for density
}

const containerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '0.5rem',
};

// Add 'visualization' to the libraries array for heatmap functionality
const libraries: ('places' | 'drawing' | 'geometry' | 'localContext' | 'visualization')[] = ['places', 'visualization'];

// Fix: Removed explicit `JsApiLoaderReturn` interface and type assertion.
// The `useJsApiLoader` hook from `@react-google-maps/api` correctly types its `google` return property (aliased as `mapsApi`) by default.
const IssueMap: React.FC<IssueMapProps> = ({
  issues = [],
  initialCenter,
  onSelectLocation,
  selectedLocation,
  zoom = 10,
  readOnly = false,
  // Fix: Use displayMode instead of showHeatmap
  displayMode = 'single', // Default to 'single' for compatibility with existing forms
}) => {
  // Ensure the Google Maps API Key is provided
  // Fix: Use process.env.API_KEY as per coding guidelines
  const googleMapsApiKey = process.env.API_KEY;
  if (!googleMapsApiKey) {
    console.error("Google Maps API Key (process.env.API_KEY) is not defined. Map will not load.");
    return <div className="text-red-600 text-center py-10">Google Maps API Key is missing. Map cannot be displayed.</div>;
  }

  // Fix: Removed explicit type assertion. `useJsApiLoader` returns correct types.
  const { isLoaded, loadError, google: mapsApi } = useJsApiLoader({
    googleMapsApiKey: googleMapsApiKey,
    libraries,
  });

  const [currentCenter, setCurrentCenter] = useState<LocationData>(
    initialCenter || DEFAULT_MAP_CENTER,
  );
  const mapRef = useRef<GoogleMap | null>(null);

  // New: State to manage which InfoWindow is open
  const [openInfoWindowId, setOpenInfoWindowId] = useState<string | null>(null);

  const onMapLoad = useCallback((map: GoogleMap) => {
    mapRef.current = map;
    // Attempt to get user's current location if not readOnly and no initialCenter
    if (!readOnly && !initialCenter && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCurrentCenter(userLocation);
          mapRef.current?.panTo({ lat: userLocation.latitude, lng: userLocation.longitude });
          onSelectLocation?.(userLocation); // Optionally set initial selected to user's location
        },
        (error) => {
          console.warn('Geolocation failed or permission denied:', error);
          // Fallback to default center
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
  }, [readOnly, initialCenter, onSelectLocation]);

  const onMapClick = useCallback(
    // Fix: Use the locally available `mapsApi` for type referencing.
    (e: typeof mapsApi.MapMouseEvent) => {
      if (!readOnly && onSelectLocation && e.latLng) {
        onSelectLocation({
          latitude: e.latLng.lat(),
          longitude: e.latLng.lng(),
        });
      }
      // Close any open info windows when clicking on the map itself
      setOpenInfoWindowId(null);
    },
    [onSelectLocation, readOnly, mapsApi], // Add mapsApi to dependencies
  );

  useEffect(() => {
    if (isLoaded && initialCenter && (!mapRef.current || (currentCenter.latitude !== initialCenter.latitude || currentCenter.longitude !== initialCenter.longitude))) {
      setCurrentCenter(initialCenter);
      mapRef.current?.panTo({ lat: initialCenter.latitude, lng: initialCenter.longitude });
    }
  }, [isLoaded, initialCenter, currentCenter]);

  // Prepare data for heatmap
  const heatmapData = useMemo(() => {
    // Fix: Use the renamed 'mapsApi' object obtained from useJsApiLoader for LatLng constructor
    if (!mapsApi) return []; // Ensure mapsApi object is loaded before accessing its properties
    return issues.map(issue => ({
      location: new mapsApi.LatLng(issue.location.latitude, issue.location.longitude),
      weight: 1, // You could adjust weight based on issue severity if available
    }));
  }, [issues, mapsApi]); // Add mapsApi to dependency array


  if (loadError) return <div className="text-red-600 text-center">Error loading maps.</div>;
  // Fix: Ensure mapsApi object is loaded before rendering map or accessing mapsApi.LatLng
  if (!isLoaded || !mapsApi) return <Spinner className="w-full py-20" size="lg" />;

  const center = useMemo(() => {
    // If issues are provided for read-only mode and there's a center to derive
    if (readOnly && issues.length > 0) {
      // If only one issue, center on it
      if (issues.length === 1) {
        return { lat: issues[0].location.latitude, lng: issues[0].location.longitude };
      }
      // If multiple issues, try to center on the average, or use the first, or initialCenter
      const avgLat = issues.reduce((sum, issue) => sum + issue.location.latitude, 0) / issues.length;
      const avgLng = issues.reduce((sum, issue) => sum + issue.location.longitude, 0) / issues.length;
      return { lat: avgLat, lng: avgLng };
    }
    // Otherwise, use the selectedLocation, then initialCenter, then DEFAULT_MAP_CENTER
    return {
      lat: selectedLocation?.latitude || initialCenter?.latitude || DEFAULT_MAP_CENTER.latitude,
      lng: selectedLocation?.longitude || initialCenter?.longitude || DEFAULT_MAP_CENTER.longitude,
    };
  }, [issues, readOnly, selectedLocation, initialCenter]);


  return (
    <div className="relative">
      <GoogleMap
        mapContainerStyle={containerStyle}
        // Fix: Use latitude and longitude for the center prop
        center={center}
        zoom={zoom}
        onLoad={onMapLoad}
        onClick={onMapClick}
        options={{
          fullscreenControl: false,
          streetViewControl: false,
          mapTypeControl: false,
          // Disable default UI if it's read-only
          disableDefaultUI: readOnly && displayMode === 'single', // Keep some controls if multiple issues or heatmap is on
          zoomControl: !readOnly, // Allow zoom if not read-only for selection
        }}
      >
        {/* Render heatmap layer if enabled */}
        {readOnly && displayMode === 'heatmap' && heatmapData.length > 0 && (
          <HeatmapLayerF
            data={heatmapData}
            options={{
              radius: 20,
              opacity: 0.6,
            }}
          />
        )}

        {/* Render markers for existing issues when in 'markers' display mode (readOnly) */}
        {readOnly && displayMode === 'markers' && issues.map((issue) => (
          <MarkerF
            key={issue.id}
            position={{ lat: issue.location.latitude, lng: issue.location.longitude }}
            title={`${issue.category}: ${issue.description}`}
            onClick={() => setOpenInfoWindowId(issue.id)} // Open info window on marker click
            icon={{
              url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png', // Red for all issues
              // Fix: Use the renamed 'mapsApi' object obtained from useJsApiLoader for Size constructor
              scaledSize: new mapsApi.Size(32, 32),
            }}
          >
            {openInfoWindowId === issue.id && (
              <InfoWindowF
                onCloseClick={() => setOpenInfoWindowId(null)}
                position={{ lat: issue.location.latitude, lng: issue.location.longitude }}
              >
                <div className="p-2 text-gray-900 bg-white rounded-md">
                  <h4 className="font-semibold text-sm mb-1">Issue #{issue.id.substring(issue.id.length - 6)}</h4>
                  <p className="text-xs mb-1">Category: {issue.category}</p>
                  <p className="text-xs mb-1">Status: {issue.status}</p>
                  <NavLink to={`/user/issues/${issue.id}`} className="text-blue-600 text-xs hover:underline">
                    View Details
                  </NavLink>
                </div>
              </InfoWindowF>
            )}
          </MarkerF>
        ))}

        {/* Render a special marker for the currently selected location (for forms) */}
        {!readOnly && selectedLocation && displayMode === 'single' && (
          <MarkerF
            position={{ lat: selectedLocation.latitude, lng: selectedLocation.longitude }}
            label={readOnly ? undefined : "Report Here"}
            icon={{
              // Fix: Use the renamed 'mapsApi' object obtained from useJsApiLoader for Size constructor
              url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png', // Blue for selected
              scaledSize: new mapsApi.Size(32, 32),
            }}
          />
        )}
      </GoogleMap>
      {!readOnly && (
        <p className="text-sm text-gray-600 mt-2">
          Click on the map to select the issue location.
        </p>
      )}
    </div>
  );
};

export default IssueMap;