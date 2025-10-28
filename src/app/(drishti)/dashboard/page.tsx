import Image from 'next/image';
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
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';

const liveMapImage = PlaceHolderImages.find((img) => img.id === 'live-map');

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
    title: 'Lost &amp; Found',
    description: 'Find missing persons.',
    icon: Users,
    href: '/lost-and-found',
    color: 'text-green-400',
  },
];

const bottleneckPredictions = [
    { id: 1, location: "Main Stage Entrance", time: "15 mins", risk: "High", density: "95%" },
    { id: 2, location: "Food Court Delta", time: "25 mins", risk: "Medium", density: "78%" },
    { id: 3, location: "Exit 4 Tunnel", time: "18 mins", risk: "High", density: "92%" },
];


export default function DashboardPage() {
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
              Real-time crowd density and incident locations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {liveMapImage && (
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                <Image
                  src={liveMapImage.imageUrl}
                  alt={liveMapImage.description}
                  fill
                  className="object-cover"
                  data-ai-hint={liveMapImage.imageHint}
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Gauge className="h-6 w-6" />
              Predictive Analysis
            </CardTitle>
            <CardDescription>Potential bottlenecks identified by AI.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                {bottleneckPredictions.map((prediction) => (
                    <div key={prediction.id} className="flex items-center gap-4 rounded-md border p-3">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10`}>
                            <p className="font-headline text-lg font-bold text-accent">{prediction.density}</p>
                        </div>
                        <div>
                            <p className="font-semibold">{prediction.location}</p>
                            <p className="text-sm text-muted-foreground">
                                Risk: <span className={prediction.risk === 'High' ? 'text-destructive' : 'text-amber-500'}>{prediction.risk}</span> in ~{prediction.time}
                            </p>
                        </div>
                    </div>
                ))}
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
