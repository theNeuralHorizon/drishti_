'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Bot, Loader, Sparkles, Wand2 } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { getSituationalSummaryAction } from './actions';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader className="mr-2 h-4 w-4 animate-spin" /> Generating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" /> Generate Summary
        </>
      )}
    </Button>
  );
}

const initialState = {
  summary: '',
};

export default function SummariesPage() {
  const [state, formAction] = useActionState(
    getSituationalSummaryAction,
    initialState
  );

  return (
    <>
      <PageHeader
        title="AI-Powered Situational Summaries"
        description="Query the system in natural language to receive concise, actionable briefings from Gemini."
      />
      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Wand2 />
              Generate Briefing
            </CardTitle>
            <CardDescription>
              Enter your query below to get a real-time summary. For example, "Summarize security concerns in the West Zone."
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="space-y-4">
              <Textarea
                name="query"
                placeholder="Enter your natural language query here..."
                className="min-h-[120px] text-base"
                required
              />
              <SubmitButton />
            </form>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Bot />
              Actionable Briefing
            </CardTitle>
            <CardDescription>
              The AI-generated summary will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {state.summary ? (
              <div className="prose prose-invert prose-p:text-foreground/90 prose-strong:text-foreground">
                <p>{state.summary}</p>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Awaiting query...</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
