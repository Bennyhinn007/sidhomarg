import type { Metadata } from "next";
import KeystaticApp from "./keystatic";

// The admin area is private: keep it out of search engines.
export const metadata: Metadata = {
  title: "Sidhomarg admin",
  robots: { index: false, follow: false },
};

// The site's root layout does not render <html> (each language layout does), so the admin gets its own.
export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
