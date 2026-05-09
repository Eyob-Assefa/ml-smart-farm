import './globals.css'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[#d0e6d3] m-0 p-0" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}