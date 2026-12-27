import ErrorView from "@/components/layout/error-view";
export default function NotFound() {
  return (
    <ErrorView
      title="404 — Page not found"
      message="This page may have moved or does not exist."
    />
  );
}
