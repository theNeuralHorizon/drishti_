import Image from 'next/image';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  AlertTriangle,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Siren,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const liveMapImage = PlaceHolderImages.find((img) => img.id === 'live-map');

const incidents = [
  {
    id: 'INC-001',
    type: 'Medical Emergency',
    location: 'Zone A, Near Main Stage',
    priority: 'Critical',
    icon: HeartPulse,
    color: 'text-red-500',
  },
  {
    id: 'INC-002',
    type: 'Suspicious Package',
    location: 'Zone C, Food Court',
    priority: 'High',
    icon: AlertTriangle,
    color: 'text-amber-500',
  },
  {
    id: 'INC-003',
    type: 'Crowd Disturbance',
    location: 'Gate 3 Entrance',
    priority: 'Medium',
    icon: Users,
    color: 'text-blue-500',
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

export default function DispatchPage() {
  return (
    <>
      <PageHeader
        title="Automated Resource Dispatch"
        description="Automatically identify incidents, find nearest units, and dispatch them via optimal routes."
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
            <CardContent>
              {liveMapImage && (
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                  <Image
                    src={liveMapImage.imageUrl}
                    alt={liveMapImage.description}
                    fill
                    className="object-cover brightness-75"
                    data-ai-hint={liveMapImage.imageHint}
                  />
                  {/* Mock incident markers */}
                  <div className="absolute top-[30%] left-[40%] text-red-500">
                    <MapPin className="h-8 w-8 fill-current" />
                  </div>
                  <div className="absolute top-[60%] left-[70%] text-amber-500">
                    <MapPin className="h-8 w-8 fill-current" />
                  </div>
                </div>
              )}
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
                    <incident.icon className={`mt-1 h-5 w-5 shrink-0 ${incident.color}`} />
                    <div>
                      <p className="font-semibold">{incident.type}</p>
                      <p className="text-sm text-muted-foreground">{incident.location}</p>
                      <Badge variant={incident.priority === 'Critical' ? 'destructive' : 'secondary'} className="mt-1">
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
                    <unit.icon className={`mt-1 h-5 w-5 shrink-0 ${unit.status === 'Available' ? 'text-green-500' : 'text-muted-foreground'}`} />
                    <div>
                      <p className="font-semibold">{unit.id} - {unit.type}</p>
                      <p className={`text-sm ${unit.status === 'Available' ? 'text-green-500' : 'text-muted-foreground'}`}>{unit.status}</p>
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
