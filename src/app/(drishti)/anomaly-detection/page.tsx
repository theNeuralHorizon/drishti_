'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { AlertTriangle, Flame, Loader, Scan, Users, Wind } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { detectAnomaliesAction, type AnomalyDetectionState } from './actions';
import { Progress } from '@/components/ui/progress';

const crowdImages = PlaceHolderImages.filter((img) =>
  img.id.startsWith('crowd-')
);

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? (
        <>
          <Loader className="mr-2 h-5 w-5 animate-spin" /> Analyzing Feed...
        </>
      ) : (
        <>
          <Scan className="mr-2 h-5 w-5" /> Scan for Anomalies
        </>
      )}
    </Button>
  );
}

const anomalyIcons: { [key: string]: React.ElementType } = {
  smoke: Wind,
  fire: Flame,
  'crowd surge': Users,
  default: AlertTriangle,
};

const initialState: AnomalyDetectionState = { anomalies: [] };

export default function AnomalyDetectionPage() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [state, formAction] = useActionState(
    detectAnomaliesAction,
    initialState
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % crowdImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const currentImage = crowdImages[currentImageIndex];

  return (
    <>
      <PageHeader
        title="Multimodal Anomaly Detection"
        description="Continuously scan live feeds with a multimodal Gemini model to detect anomalies like smoke, fire, or panicked crowd surges."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Live Feed - Camera C-137</CardTitle>
              <CardDescription>
                The system is monitoring the feed from the main promenade.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentImage && (
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                  <Image
                    key={currentImage.id}
                    src={currentImage.imageUrl}
                    alt={currentImage.description}
                    fill
                    className="object-cover transition-opacity duration-1000 ease-in-out"
                    data-ai-hint={currentImage.imageHint}
                  />
                  <div className="absolute top-2 left-2 rounded-md bg-destructive px-2 py-1 text-xs font-bold uppercase text-destructive-foreground">
                    ● Live
                  </div>
                </div>
              )}
              <form action={formAction}>
                 <input type="hidden" name="videoDataUri" value={currentImage?.imageUrl || ''} />
                <SubmitButton />
              </form>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <AlertTriangle className="text-accent" />
                Detected Anomalies
              </CardTitle>
              <CardDescription>
                AI-detected events requiring attention.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {state.anomalies && state.anomalies.length > 0 ? (
                  state.anomalies.map((anomaly, index) => {
                    const Icon = anomalyIcons[anomaly.type.toLowerCase()] || anomalyIcons.default;
                    return (
                        <div key={index} className="flex gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
                                <Icon className="h-6 w-6 text-destructive" />
                            </div>
                            <div className='flex-1'>
                                <div className="flex justify-between font-semibold">
                                    <p className="text-destructive-foreground capitalize">{anomaly.type}</p>
                                    <p className="text-destructive">{(anomaly.confidence * 100).toFixed(0)}%</p>
                                </div>
                                <Progress value={anomaly.confidence * 100} className="h-2" />
                                <p className="text-sm text-muted-foreground mt-1">{anomaly.locationDescription}</p>
                            </div>
                        </div>
                    );
                  })
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed text-center">
                    <p className="text-muted-foreground">
                      No anomalies detected.
                      <br />
                      Click "Scan for Anomalies" to analyze the feed.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
