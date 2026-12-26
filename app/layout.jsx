import "./globals.css";
export const metadata = {
  title: "Bandroom — IELTS Practice",
  description: "Cambridge IELTS Academic practice and review",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
