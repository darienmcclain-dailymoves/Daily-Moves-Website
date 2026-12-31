import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Webhook, Copy, Check } from "lucide-react";

const WEBHOOK_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user-webhook`;

const SAMPLE_PAYLOAD = JSON.stringify(
  {
    first_name: "Jesse",
    last_name: "Smith",
    full_name: "Jesse Smith",
    email: "jesse@example.com",
    phone: "555-123-4567",
    tags: ["lead", "athlete"],
    address1: "123 Main St",
    city: "Los Angeles",
    state: "CA",
    country: "US",
    timezone: "America/Los_Angeles",
    postal_code: "90001",
    company_name: "Acme Inc",
    website: "https://example.com",
    date_of_birth: "1995-06-15",
    contact_source: "landing_page",
    full_address: "123 Main St, Los Angeles, CA 90001",
    contact_type: "lead",
    gclid: "abc123",
  },
  null,
  2
);

function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="outline" size="sm" onClick={handleCopy}>
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      {label && <span className="ml-1">{label}</span>}
    </Button>
  );
}

export default function WebhookConfigCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Webhook className="w-5 h-5 text-orange-500" />
          <CardTitle>Webhook Integration</CardTitle>
        </div>
        <CardDescription>
          Use this webhook to automatically create new users from external tools (CRM, landing pages, Zapier, etc).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-medium">Method</p>
          <span className="inline-block rounded bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">POST</span>
        </div>

        <div className="space-y-1">
          <p className="text-sm font-medium">Endpoint</p>
          <div className="flex items-center gap-2">
            <Input readOnly value={WEBHOOK_URL} className="font-mono text-xs" />
            <CopyButton text={WEBHOOK_URL} />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Sample Payload</p>
            <CopyButton text={SAMPLE_PAYLOAD} label="Copy" />
          </div>
          <pre className="rounded-md bg-muted p-3 text-xs overflow-x-auto max-h-64 overflow-y-auto font-mono">
            {SAMPLE_PAYLOAD}
          </pre>
        </div>

        <p className="text-xs text-muted-foreground">
          Only <code className="bg-muted px-1 rounded">email</code> is required. All other fields are optional and stored as user metadata.
        </p>
      </CardContent>
    </Card>
  );
}
