'use client';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  AlertTriangle,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Siren,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Map as GoogleMap, Marker } from '@/components/map';
import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';

const incidents = [
  {
    id: 'INC-001',
    type: 'Medical Emergency',
    location: 'Zone A, Near Main Stage',
    priority: 'Critical',
    icon: HeartPulse,
    color: 'text-red-500',
    position: { lat: 12.9719, lng: 77.5937 }, // Near Cubbon Park
  },
  {
    id: 'INC-002',
    type: 'Suspicious Package',
    location: 'Zone C, Food Court',
    priority: 'High',
    icon: AlertTriangle,
    color: 'text-amber-500',
    position: { lat: 12.975, lng: 77.605 }, // Near MG Road
  },
  {
    id: 'INC-003',
    type: 'Crowd Disturbance',
    location: 'Gate 3 Entrance',
    priority: 'Medium',
    icon: Users,
    color: 'text-blue-500',
    position: { lat: 12.9698, lng: 77.599 }, // Near UB City
  },
];

const units = [
  {
    id: 'MED-01',
    type: 'Medical Team',
    status: 'Available',
    location: 'Zone A, Command Post',
    icon: UserCheck,
  },
  {
    id: 'SEC-05',
    type: 'Security Patrol',
    status: 'Dispatched to INC-002',
    location: 'En route to Zone C',
    icon: ShieldCheck,
  },
  {
    id: 'SEC-02',
    type: 'Security Patrol',
    status: 'Available',
    location: 'Zone D, Perimeter',
    icon: ShieldCheck,
  },
];

const getMarkerIcon = (priority: string) => {
  if (typeof window === 'undefined' || !window.google || !window.google.maps) {
    return undefined;
  }
  const color =
    priority === 'Critical'
      ? '#ef4444' // red-500
      : priority === 'High'
      ? '#f59e0b' // amber-500
      : '#3b82f6'; // blue-500


  return {
    path: window.google.maps.SymbolPath.CIRCLE,
    fillColor: color,
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 2,
    scale: 10,
  };
};

export default function DispatchPage() {
  const [center, setCenter] = useState({ lat: 12.9716, lng: 77.5946 });
  const [customMarker, setCustomMarker] = useState<google.maps.LatLngLiteral | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    if (inputRef.current && !autocomplete && window.google) {
      const auto = new window.google.maps.places.Autocomplete(inputRef.current, {
        fields: ["geometry", "name"],
      });
      auto.addListener('place_changed', () => {
        const place = auto.getPlace();
        if (place.geometry?.location) {
          const newPos = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          };
          setCenter(newPos);
          setCustomMarker(newPos);
        }
      });
      setAutocomplete(auto);
    }
  }, [autocomplete]);

  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
          const newPos = {
              lat: e.latLng.lat(),
              lng: e.latLng.lng(),
          };
          setCustomMarker(newPos);
          setCenter(newPos);
      }
  };

  return (
    <>
      <PageHeader
        title="Automated Resource Dispatch"
        description="Automatically identify incidents, find nearest units, and dispatch them via optimal routes. Search for a landmark to add a draggable pin."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Dispatch Map</CardTitle>
              <CardDescription>
                Live view of incidents and response unit locations.
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                <GoogleMap center={center}>
                  {incidents.map((incident) => (
                    <Marker
                      key={incident.id}
                      position={incident.position}
                      title={incident.type}
                      icon={getMarkerIcon(incident.priority)}
                    />
                  ))}
                  {customMarker && (
                      <Marker
                        position={customMarker}
                        title={"Custom Location"}
                        draggable={true}
                        onDragEnd={handleMarkerDragEnd}
                      />
                  )}
                </GoogleMap>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input ref={inputRef} placeholder="Search to add a custom pin..." className="pl-10" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Siren />
                Active Incidents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {incidents.map((incident) => (
                  <div key={incident.id} className="flex items-start gap-3">
                    <incident.icon
                      className={`mt-1 h-5 w-5 shrink-0 ${incident.color}`}
                    />
                    <div>
                      <p className="font-semibold">{incident.type}</p>
                      <p className="text-sm text-muted-foreground">
                        {incident.location}
                      </p>
                      <Badge
                        variant={
                          incident.priority === 'Critical'
                            ? 'destructive'
                            : 'secondary'
                        }
                        className="mt-1"
                      >
                        {incident.priority}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <ShieldCheck />
                Response Units
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {units.map((unit) => (
                  <div key={unit.id} className="flex items-start gap-3">
                    <unit.icon
                      className={`mt-1 h-5 w-5 shrink-0 ${
                        unit.status === 'Available'
                          ? 'text-green-500'
                          : 'text-muted-foreground'
                      }`}
                    />
                    <div>
                      <p className="font-semibold">
                        {unit.id} - {unit.type}
                      </p>
                      <p
                        className={`text-sm ${
                          unit.status === 'Available'
                            ? 'text-green-500'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {unit.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
