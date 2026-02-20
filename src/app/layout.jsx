import "./globals.css";
import GlobalTopBar from "@/components/global-top-bar";

export const metadata = {
  title: "AIAs",
  description: "Exam preparation and career guidance portal"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <GlobalTopBar />
        {children}
      </body>
    </html>
  );
}
