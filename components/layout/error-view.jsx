import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function ErrorView({ title, message }) {
  return (
    <main className="wrapper grid min-h-[70vh] place-items-center">
      <div className="text-center">
        <h1 className="headline">{title}</h1>
        <p className="muted my-4">{message}</p>
        <div className="flex justify-center gap-2">
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
