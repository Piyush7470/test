import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './contexts/AuthContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CodeDevh - Learn, Grow, Succeed',
  description: 'A comprehensive learning platform for developers and tech enthusiasts. Master programming, design, and business skills with expert-led courses.',
  keywords: 'coding, programming, web development, courses, learning, education, tech, software development',
  authors: [{ name: 'CodeDevh Team' }],
  creator: 'CodeDevh',
  publisher: 'CodeDevh',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://codedevh.com',
    title: 'CodeDevh - Learn, Grow, Succeed',
    description: 'A comprehensive learning platform for developers and tech enthusiasts.',
    siteName: 'CodeDevh',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'CodeDevh - Learning Platform'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CodeDevh - Learn, Grow, Succeed',
    description: 'A comprehensive learning platform for developers and tech enthusiasts.',
    images: ['/og-image.jpg']
  },
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#667eea'
}

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50 dark:bg-gray-900`}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#10b981',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </AuthProvider>
        </QueryClientProvider>
      </body>
    </html>
  )
}
