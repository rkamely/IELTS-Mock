import "./globals.css";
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
