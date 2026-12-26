import "./globals.css";
export const metadata = {
  title: "Bandroom — IELTS Practice",
  description: "Cambridge IELTS Academic practice and review",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* Browser extensions such as ColorZilla may add attributes before hydration. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
