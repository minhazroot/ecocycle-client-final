import Categories from "@/components/public/categories";
export default function Page() {
  return (
    <section className="section wrapper">
      <h1 className="headline">Waste categories</h1>
      <p className="muted mt-3 mb-8">
        Explore accepted materials and published collection rates.
      </p>
      <Categories />
    </section>
  );
}
