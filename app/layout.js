import "./globals.css";
import { AuthProvider } from "@/components/auth/provider";
import { Toaster } from "sonner";
export const metadata = {
  title: "EcoCycle | Smart Waste Collection",
  description: "Responsible waste collection and recycling.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
