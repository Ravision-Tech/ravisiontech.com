export const SectionDivider = ({ label }: { label: string }) => (
  <div className="flex items-center gap-4">
    <span className="font-mono text-[0.8rem] font-semibold text-primary">{label}</span>
    <div className="h-px flex-1 bg-border-muted" />
  </div>
);
