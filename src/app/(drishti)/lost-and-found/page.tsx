'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Image from 'next/image';
import {
  AlertTriangle,
  Camera,
  Loader,
  Locate,
  PersonStanding,
  Search,
  UserSearch,
} from 'lucide-react';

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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { findMissingPersonAction, type MissingPersonState } from './actions';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const crowdImage = PlaceHolderImages.find((img) => img.id === 'crowd-1');

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? (
        <>
          <Loader className="mr-2 h-5 w-5 animate-spin" /> Searching...
        </>
      ) : (
        <>
          <Search className="mr-2 h-5 w-5" /> Start Search
        </>
      )}
    </Button>
  );
}

const initialState: MissingPersonState = {
  status: null,
  location: null,
  confidence: null,
  notes: null,
};

export default function LostAndFoundPage() {
  const [state, formAction] = useActionState(
    findMissingPersonAction,
    initialState
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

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

  return (
    <>
      <PageHeader
        title="AI-Powered Lost &amp; Found"
        description="Search for a missing person using photo matching to scan live video feeds."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <UserSearch />
              New Search
            </CardTitle>
            <CardDescription>
              Upload a photo and provide details to start the search.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="photo">Photo of Missing Person</Label>
                <div className="flex items-center gap-4">
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                    {preview ? (
                      <Image
                        src={preview}
                        alt="Preview"
                        fill
                        className="rounded-lg object-cover"
                      />
                    ) : (
                      <Camera className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Input
                      id="photo"
                      name="photo"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                      className="hidden"
                    />
                    <Button asChild variant="outline">
                      <Label htmlFor="photo" className="cursor-pointer">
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
              <div className="space-y-2">
                <Label htmlFor="details">Additional Details</Label>
                <Textarea
                  id="details"
                  name="additionalDetails"
                  placeholder="e.g., Wearing a red t-shirt and blue jeans. Last seen near the ferris wheel."
                  required
                />
              </div>
              <input type="hidden" name="eventDescription" value="Large outdoor music festival" />
              <SubmitButton />
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Locate />
              Search Results
            </CardTitle>
            <CardDescription>
              Real-time location data will appear here if a match is found.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!state.status ? (
              <div className="flex h-full min-h-[300px] items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Awaiting search...</p>
              </div>
            ) : state.status === 'found' ? (
              <div className="space-y-4">
                <Alert className="border-green-500/50 bg-green-500/10 text-green-200">
                  <PersonStanding className="h-4 w-4 text-green-400" />
                  <AlertTitle className="text-green-300">Match Found!</AlertTitle>
                  <AlertDescription className="text-green-400/80">
                    A potential match has been identified by the system.
                  </AlertDescription>
                </Alert>
                {crowdImage && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border-2 border-green-500">
                    <Image
                      src={crowdImage.imageUrl}
                      alt="Live feed"
                      fill
                      className="object-cover"
                      data-ai-hint={crowdImage.imageHint}
                    />
                    <div className="absolute top-[45%] left-[55%] h-16 w-16 animate-pulse rounded-full border-4 border-accent ring-4 ring-accent/50" />
                  </div>
                )}
                <p>
                  <strong>Location:</strong> {state.location}
                </p>
                <p>
                  <strong>Confidence:</strong>{' '}
                  <span className="font-bold text-green-400">
                    {(state.confidence! * 100).toFixed(0)}%
                  </span>
                </p>
                {state.notes && (
                  <p>
                    <strong>Notes:</strong> {state.notes}
                  </p>
                )}
              </div>
            ) : (
               <Alert variant={state.status === 'error' ? 'destructive': 'default'}>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>{state.status === 'error' ? 'Error' : 'Not Found'}</AlertTitle>
                <AlertDescription>
                  {state.notes || 'The individual was not found in the live feeds. Please check the photo and details and try again.'}
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
