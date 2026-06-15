import './globals.css';

export const metadata = {
  title: 'BCA Tuition - Learn & Excel',
  description: 'Access textbooks, study notes, and assignments curated for BCA students.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
