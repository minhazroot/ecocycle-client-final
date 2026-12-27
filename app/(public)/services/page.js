import Link from "next/link";
import Categories from "@/components/public/categories";
import { Button } from "@/components/ui/button";
export default function Services() {
  return (
    <section className="section wrapper">
      <h1 className="headline">Our waste collection services</h1>
      <p className="muted mt-3 mb-8">
        Request collection for the currently accepted waste categories.
      </p>
      <Categories />
      <Button className="mt-8" asChild>
        <Link href="/dashboard/request-pickup">Request Pickup</Link>
      </Button>
    </section>
  );
}
