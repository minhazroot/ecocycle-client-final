export default function Loading() {
  return (
    <div className="wrapper py-20 space-y-3" role="status">
      {[1, 2, 3].map((n) => (
        <div key={n} className="h-16 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}
