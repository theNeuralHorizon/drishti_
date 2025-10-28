'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/page-header';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Gauge,
  Map,
  Siren,
  Users,
  Loader,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Map as GoogleMap, Marker } from '@/components/map';
import { getBottleneckPredictions } from '@/ai/flows/predictive-analysis';
import { useEffect, useState, useRef } from 'react';
import { Input } from '@/components/ui/input';

const quickAccessItems = [
  {
    title: 'AI Summaries',
    description: 'Get concise briefings.',
    icon: Bot,
    href: '/summaries',
    color: 'text-blue-400',
  },
  {
    title: 'Resource Dispatch',
    description: 'Manage response units.',
    icon: Siren,
    href: '/dispatch',
    color: 'text-red-400',
  },
  {
    title: 'Anomaly Detection',
    description: 'Scan live feeds.',
    icon: AlertTriangle,
    href: '/anomaly-detection',
    color: 'text-amber-400',
  },
  {
    title: 'Lost & Found',
    description: 'Find missing persons.',
    icon: Users,
    href: '/lost-and-found',
    color: 'text-green-400',
  },
];

type Prediction = {
  location: string;
  time: string;
  risk: 'Low' | 'Medium' | 'High';
  density: string;
};

export default function DashboardPage() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [center, setCenter] = useState({ lat: 12.9716, lng: 77.5946 }); // Bengaluru
  const [customMarker, setCustomMarker] = useState<google.maps.LatLngLiteral | null>(center);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        setLoading(true);
        const result = await getBottleneckPredictions({ center });
        setPredictions(result.predictions);
      } catch (error) {
        console.error("Failed to get bottleneck predictions:", error);
        setPredictions([]); // Or set some error state
      } finally {
        setLoading(false);
      }
    };
    fetchPredictions();
  }, [center]);

  useEffect(() => {
    if (inputRef.current && !autocomplete && window.google) {
      const auto = new window.google.maps.places.Autocomplete(inputRef.current, {
        fields: ["geometry", "name"],
        types: ['establishment']
      });
      auto.addListener('place_changed', () => {
        const place = auto.getPlace();
        if (place.geometry?.location) {
          const newPos = {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng(),
          };
          setCustomMarker(newPos);
          setCenter(newPos);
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
        title="Situational Overview"
        description="Real-time intelligence for event safety and security."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Map className="h-6 w-6" />
              Live Event Map
            </CardTitle>
            <CardDescription>
              Real-time crowd density and incident locations. Search for a landmark to analyze its surroundings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
              <GoogleMap center={center}>
                 {customMarker && (
                    <Marker 
                      position={customMarker}
                      title={"Selected Location"}
                      draggable={true}
                      onDragEnd={handleMarkerDragEnd}
                    />
                 )}
              </GoogleMap>
            </div>
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input ref={inputRef} placeholder="Search for a stadium or landmark..." className="pl-10" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Gauge className="h-6 w-6" />
              Predictive Analysis
            </CardTitle>
            <CardDescription>Potential bottlenecks identified by AI near the selected location.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {loading ? (
                   <div className="flex h-48 items-center justify-center">
                        <Loader className="animate-spin text-primary" />
                   </div>
                ) : predictions.length > 0 ? (
                  predictions.map((prediction, index) => (
                    <div key={index} className="flex items-center gap-4 rounded-md border p-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10`}>
                            <p className="font-headline text-lg font-bold text-accent">{prediction.density}</p>
                        </div>
                        <div>
                            <p className="font-semibold">{prediction.location}</p>
                            <p className="text-sm text-muted-foreground">
                                Risk: <span className={prediction.risk === 'High' ? 'text-destructive' : prediction.risk === 'Medium' ? 'text-amber-500' : 'text-green-500'}>{prediction.risk}</span> in ~{prediction.time}
                            </p>
                        </div>
                    </div>
                  ))
                ) : (
                    <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed text-center">
                        <p className="text-muted-foreground">
                            No bottleneck predictions available at the moment.
                        </p>
                    </div>
                )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {quickAccessItems.map((item) => (
          <Card
            key={item.href}
            className="group relative transition-all hover:border-primary/50 hover:shadow-lg"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-headline text-2xl">{item.title}</CardTitle>
                <item.icon className={`h-8 w-8 ${item.color}`} />
              </div>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={item.href} className="stretched-link">
                <Button variant="outline" size="sm">
                  Go to module <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
