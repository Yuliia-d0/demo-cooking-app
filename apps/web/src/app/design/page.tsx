import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Skeleton,
  Textarea,
} from '@cookbook/ui';

export default function DesignPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-semibold">Design system</h1>
        <p className="text-sm text-muted-foreground">
          CookBook primitives and tokens. Use the header toggle to preview dark mode.
        </p>
      </div>

      <Section title="Color tokens">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            'bg-background',
            'bg-card',
            'bg-primary',
            'bg-secondary',
            'bg-muted',
            'bg-accent',
            'bg-destructive',
            'bg-success',
          ].map((c) => (
            <div key={c} className="space-y-1">
              <div className={`h-14 rounded-md border border-border ${c}`} />
              <code className="text-xs text-muted-foreground">{c}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="accent">Accent</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      </Section>

      <Section title="Form controls">
        <div className="grid max-w-md gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="d-name">Recipe name</Label>
            <Input id="d-name" placeholder="Garlic butter shrimp" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="d-desc">Notes</Label>
            <Textarea id="d-desc" placeholder="A quick weeknight dinner…" />
          </div>
        </div>
      </Section>

      <Section title="Card & skeleton">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Weeknight Ramen</CardTitle>
              <CardDescription>Ready in 25 minutes</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              A slurpable bowl with soft egg and scallions.
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3 pt-6">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
