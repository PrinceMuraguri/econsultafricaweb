interface Item { title: string; text: string }

/** Numbered module / theme list shared by the course landing pages. */
const NumberedList = ({ items, label }: { items: Item[]; label: string }) => (
  <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
    {items.map((item, i) => (
      <li key={item.title} className="flex gap-5 rounded-lg border border-border bg-card p-6">
        <span className="font-mono text-sm font-semibold text-accent" aria-hidden="true">
          {String(i + 1).padStart(2, "0")}
        </span>
        <div>
          <p className="mb-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{label} {i + 1}</p>
          <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{item.title}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
        </div>
      </li>
    ))}
  </ol>
);

export default NumberedList;
