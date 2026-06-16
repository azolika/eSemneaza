import type { Metadata } from "next";
import Script from "next/script";
import Navbar from "@/components/admin/Navbar";
import Sidebar from "@/components/admin/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "CTS Admin — Semnare documente",
  description: "POC pentru semnarea digitală a contractelor CargoTrack (eSemnează)",
};

const ADMINLTE = "https://cdn.jsdelivr.net/npm/admin-lte@3.2/dist";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <head>
        {/* AdminLTE 3 (bundles Bootstrap) + Font Awesome */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@300;400;600;700&display=swap"
        />
        <link rel="stylesheet" href={`${ADMINLTE}/css/adminlte.min.css`} />
      </head>
      <body className="hold-transition sidebar-mini layout-fixed">
        <div className="wrapper">
          <Navbar />
          <Sidebar />
          <div className="content-wrapper">{children}</div>
          <footer className="main-footer">
            <strong>CargoTrack · CTS</strong> — POC semnare digitală (eSemnează).
            <div className="float-right d-none d-sm-inline-block">Demo</div>
          </footer>
        </div>

        {/* AdminLTE depends on jQuery + Bootstrap bundle. Loaded after hydration. */}
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js" strategy="afterInteractive" />
        <Script src="https://cdn.jsdelivr.net/npm/bootstrap@4.6.2/dist/js/bootstrap.bundle.min.js" strategy="afterInteractive" />
        <Script src={`${ADMINLTE}/js/adminlte.min.js`} strategy="afterInteractive" />
      </body>
    </html>
  );
}
