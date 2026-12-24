'use client';

import { useActionState, useState, useRef, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader, Shield, Video, Upload, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { assessThreatAction, type ThreatAssessmentState } from './actions';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? (
        <>
          <Loader className="mr-2 h-5 w-5 animate-spin" /> Analyzing Video...
        </>
      ) : (
        <>
          <Shield className="mr-2 h-5 w-5" /> Assess Threat Level
        </>
      )}
    </Button>
  );
}

const initialState: ThreatAssessmentState = {
  threatLevel: null,
  confidence: null,
  summary: null,
  error: null,
};

const threatLevelColors = {
    'Low': 'text-green-500',
    'Medium': 'text-yellow-500',
    'High': 'text-orange-500',
    'Critical': 'text-red-500',
};

const threatLevelBgColors = {
    'Low': 'bg-green-500/10',
    'Medium': 'bg-yellow-500/10',
    'High': 'bg-orange-500/10',
    'Critical': 'bg-red-500/10',
};


export default function ThreatAssessmentPage() {
  const [state, formAction] = useActionState(assessThreatAction, initialState);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (preview && videoRef.current) {
      videoRef.current.src = preview;
    }
  }, [preview]);

  return (
    <>
      <PageHeader
        title="AI Video Threat Assessment"
        description="Upload a video to have Gemini analyze and predict the potential threat level."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Upload />
              Upload Video
            </CardTitle>
            <CardDescription>
              Select a video file for analysis. The model will assess the content for potential threats.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="video">Video File</Label>
                <div className="flex items-center gap-4">
                   <div className="relative flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                    {preview ? (
                      <Video className="h-8 w-8 text-muted-foreground" />
                    ) : (
                      <Video className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Input
                      id="video"
                      name="video"
                      type="file"
                      accept="video/mp4,video/webm,video/mov,video/quicktime"
                      onChange={handleFileChange}
                      required
                      className="hidden"
                    />
                    <Button asChild variant="outline">
                      <Label htmlFor="video" className="cursor-pointer">
                        Choose File
                      </Label>
                    </Button>
                    {fileName && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {fileName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

               {preview && (
                <div className="aspect-video w-full overflow-hidden rounded-lg border">
                  <video ref={videoRef} controls className="h-full w-full object-cover">
                  </video>
                </div>
              )}

              <SubmitButton />
               {state.error && (
                 <Alert variant="destructive">
                   <AlertTriangle className="h-4 w-4" />
                   <AlertTitle>Error</AlertTitle>
                   <AlertDescription>{state.error}</AlertDescription>
                 </Alert>
               )}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Shield />
              Assessment Results
            </CardTitle>
            <CardDescription>
              The AI-generated threat assessment will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!state.threatLevel ? (
              <div className="flex h-full min-h-[300px] items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Awaiting video analysis...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className={`rounded-lg p-6 ${threatLevelBgColors[state.threatLevel] || 'bg-muted'}`}>
                    <p className="text-sm font-medium text-muted-foreground">Predicted Threat Level</p>
                    <p className={`text-4xl font-bold font-headline ${threatLevelColors[state.threatLevel] || 'text-foreground'}`}>
                        {state.threatLevel}
                    </p>
                </div>
                
                <div>
                  <div className="flex justify-between font-semibold">
                    <p className="text-muted-foreground">Confidence</p>
                    <p className={`${threatLevelColors[state.threatLevel] || 'text-foreground'}`}>
                      {(state.confidence! * 100).toFixed(0)}%
                    </p>
                  </div>
                  <Progress value={state.confidence! * 100} className="h-2 mt-1" />
                </div>

                <div>
                  <h4 className="font-semibold text-muted-foreground">Summary</h4>
                  <p className="mt-1 text-foreground/90">{state.summary}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
