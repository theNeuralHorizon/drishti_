'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { Loader } from 'lucide-react';
import { Input } from './ui/input';

const MapComponent = ({
  center,
  zoom,
  children,
}: {
  center: google.maps.LatLngLiteral;
  zoom: number;
  children?: React.ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();

  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        mapId: 'drishti_map',
        disableDefaultUI: true,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
          {
            featureType: 'administrative.locality',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#d59563' }],
          },
          {
            featureType: 'poi',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#d59563' }],
          },
          {
            featureType: 'poi.park',
            elementType: 'geometry',
            stylers: [{ color: '#263c3f' }],
          },
          {
            featureType: 'poi.park',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#6b9a76' }],
          },
          {
            featureType: 'road',
            elementType: 'geometry',
            stylers: [{ color: '#38414e' }],
          },
          {
            featureType: 'road',
            elementType: 'geometry.stroke',
            stylers: [{ color: '#212a37' }],
          },
          {
            featureType: 'road',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#9ca5b3' }],
          },
          {
            featureType: 'road.highway',
            elementType: 'geometry',
            stylers: [{ color: '#746855' }],
          },
          {
            featureType: 'road.highway',
            elementType: 'geometry.stroke',
            stylers: [{ color: '#1f2835' }],
          },
          {
            featureType: 'road.highway',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#f3d19c' }],
          },
          {
            featureType: 'transit',
            elementType: 'geometry',
            stylers: [{ color: '#2f3948' }],
          },
          {
            featureType: 'transit.station',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#d59563' }],
          },
          {
            featureType: 'water',
            elementType: 'geometry',
            stylers: [{ color: '#17263c' }],
          },
          {
            featureType: 'water',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#515c6d' }],
          },
          {
            featureType: 'water',
            elementType: 'labels.text.stroke',
            stylers: [{ color: '#17263c' }],
          },
        ],
      });
      const trafficLayer = new google.maps.TrafficLayer();
      trafficLayer.setMap(newMap);
      setMap(newMap);
    }
  }, [ref, map]);

  useEffect(() => {
    if (map) {
      map.setCenter(center);
    }
  }, [map, center]);


  return (
    <div ref={ref} className="h-full w-full">
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          // @ts-ignore
          return React.cloneElement(child, { map });
        }
      })}
    </div>
  );
};

const render = (status: Status) => {
  switch (status) {
    case Status.LOADING:
      return (
        <div className="flex h-full items-center justify-center bg-muted">
          <Loader className="h-8 w-8 animate-spin" />
        </div>
      );
    case Status.FAILURE:
      return (
        <div className="flex h-full items-center justify-center bg-destructive/10 text-destructive">
          Failed to load map.
        </div>
      );
    case Status.SUCCESS:
      return null;
  }
};

export const Map = ({
  center = { lat: 12.9716, lng: 77.5946 },
  children,
}: {
  center?: google.maps.LatLngLiteral;
  children: React.ReactNode | React.ReactNode[];
}) => {
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    // In a real app, you would fetch this from a secure backend
    // For this demo, we'll use an environment variable.
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (key) {
      setApiKey(key);
    } else {
      console.error(
        'Google Maps API key is missing. Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY environment variable.'
      );
    }
  }, []);

  if (!apiKey) {
    return (
      <div className="flex h-full aspect-video w-full items-center justify-center rounded-lg border bg-muted text-center text-muted-foreground">
        <p>
          Google Maps API Key not configured.
          <br />
          Please set the NEXT_PUBLIC_GOOGLE_MAPS_API_KEY environment variable.
        </p>
      </div>
    );
  }

  return (
    <Wrapper apiKey={apiKey} render={render} libraries={['places']}>
      <MapComponent
        center={center}
        zoom={12}
      >
        {children}
      </MapComponent>
    </Wrapper>
  );
};

export const Marker = (options: google.maps.MarkerOptions) => {
  const [marker, setMarker] = useState<google.maps.Marker>();

  useEffect(() => {
    if (!marker) {
      setMarker(new google.maps.Marker());
    }

    // remove marker from map on unmount
    return () => {
      if (marker) {
        marker.setMap(null);
      }
    };
  }, [marker]);

  useEffect(() => {
    if (marker) {
      marker.setOptions(options);
    }
  }, [marker, options]);

  return null;
};

export const SearchBox = ({
  map,
  onPlaceSelected,
}: {
  map?: google.maps.Map;
  onPlaceSelected: (place: google.maps.places.PlaceResult) => void;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<google.maps.places.SearchBox>();

  useEffect(() => {
    if (inputRef.current && map && !searchBoxRef.current) {
      const searchBox = new google.maps.places.SearchBox(inputRef.current);
      searchBoxRef.current = searchBox;
      map.controls[google.maps.ControlPosition.TOP_LEFT].push(inputRef.current);

      const listener = searchBox.addListener('places_changed', () => {
        const places = searchBox.getPlaces();
        if (places && places.length > 0) {
          onPlaceSelected(places[0]);
        }
      });
      return () => {
        google.maps.event.removeListener(listener);
        // Clean up the control from the map
        const controls = map.controls[google.maps.ControlPosition.TOP_LEFT];
        const index = controls.getArray().indexOf(inputRef.current!);
        if (index > -1) {
            controls.removeAt(index);
        }
      }
    }
  }, [inputRef, map, onPlaceSelected]);

  return (
    <Input
      ref={inputRef}
      type="text"
      placeholder="Search for a landmark..."
      className="w-72 mt-2 ml-2 bg-background/80 backdrop-blur-sm"
    />
  );
};
