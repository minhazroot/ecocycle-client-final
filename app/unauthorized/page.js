import ErrorView from "@/components/layout/error-view";
export default function Page() {
  return (
    <ErrorView
      title="401 — Unauthorized"
      message="Please sign in with an active account."
    />
  );
}
