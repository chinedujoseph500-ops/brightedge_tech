import "./globals.css";

export const metadata = {
  title: "Bright Edge Task Workspace",
  description: "A focused task management workspace for Bright Edge Technologies."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}