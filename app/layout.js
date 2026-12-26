import "./globals.css";
import "./components/ui/ui-kit.css";
export const metadata = {
  title: "Bandroom — IELTS Practice",
  description: "Cambridge IELTS 21 Academic practice and review",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
