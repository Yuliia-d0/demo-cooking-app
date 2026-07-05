import { GenerateForm } from '@/components/generate-form';

export default function GeneratePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Generate a recipe</h1>
        <p className="text-sm text-muted-foreground">
          Describe what you want to cook and let AI draft it. Book the ones you love.
        </p>
      </div>
      <GenerateForm />
    </div>
  );
}
