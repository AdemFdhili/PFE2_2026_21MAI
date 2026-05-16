import type { Metadata } from "next";
import "./globals.css";
import { AuthGuard, AuthProvider } from "@/lib/auth";
import { Providers } from "@/lib/providers";
import { App } from "antd";


export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        <Providers>       
          <AuthProvider>
            <AuthGuard>
              <App>
              {children}
              </App>
            </AuthGuard>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}