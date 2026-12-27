import ErrorView from "@/components/layout/error-view";
export default function Page() {
  return (
    <ErrorView
      title="403 — Access denied"
      message="Your account does not have permission to access this dashboard."
    />
  );
}
