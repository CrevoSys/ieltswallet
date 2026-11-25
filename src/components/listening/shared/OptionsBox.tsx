import type { Option } from "@/lib/listening/schema";

export default function OptionsBox({ options, title }: { options: Option[]; title?: string }) {
  return (
    <div className="rounded-xl border border-border p-4">
      {title && <p className="mb-2 text-sm font-black text-foreground">{title}</p>}
      <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {options.map((o) => (
          <div key={o.key} className="flex gap-2 text-sm">
            <dt className="font-black text-foreground">{o.key}</dt>
            <dd className="text-foreground">{o.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
