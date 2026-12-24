import './globals.css';

export const metadata = {
  title: 'Anasoya Graphics & Web Development | ERP & CRM System',
  description: 'Graphics Design, Printing, Web Development, and IT Services in Vadodara, Gujarat, India. Comprehensive Business ERP & CRM Solution.',
  keywords: 'Graphics Design, Web Development, Flex Printing, IT Services, Vadodara, Gujarat, India, ERP, CRM',
  authors: [{ name: 'Anasoya Graphics & Web Development' }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="h-full bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
