import Shell from "@/components/dashboard/shell";
export default function Layout({ children }) {
  return <Shell role="operator">{children}</Shell>;
}
