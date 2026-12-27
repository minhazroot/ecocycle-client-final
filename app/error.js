"use client";
import ErrorView from "@/components/layout/error-view";
import { Button } from "@/components/ui/button";
export default function Error({ reset }) {
  return (
    <>
      <ErrorView
        title="500 — Something went wrong"
        message="Please try again."
      />
      <div className="text-center pb-10">
        <Button onClick={reset}>Try again</Button>
      </div>
    </>
  );
}
