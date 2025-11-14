export const metadata = {
  title: {
    default: 'محمد معتصم | مطور Full-Stack',
    template: '%s | محمد معتصم'
  },
  description:
    'محمد معتصم — مطور Full-Stack متخصص في بناء تطبيقات ومواقع عالية الأداء باستخدام Next.js, Node.js, وMySQL. خدماتي تشمل تطوير واجهات مستخدم متقدمة، API قوية، وتحسين الأداء SEO.',
  keywords: [
    'محمد معتصم',
    'Mohammed Moatasem',
    'Full-Stack Developer',
    'Next.js',
    'Node.js',
    'MySQL',
    'SEO',
    'تطوير ويب'
  ],
  authors: [{ name: 'محمد معتصم' }],
  openGraph: {
    title: 'محمد معتصم | مطور Full-Stack',
    description:
      'اكتشف خدمات ومشاريع محمد معتصم في تطوير الويب والتطبيقات، مع تركيز على الأداء، تجربة المستخدم، وتحسين محركات البحث.',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    siteName: 'محمد معتصم | مطور Full-Stack',
    locale: 'ar_AR',
    type: 'website'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'محمد معتصم | مطور Full-Stack',
    description: 'اكتشف خدمات ومشاريع محمد معتصم في تطوير الويب والتطبيقات.'
  }
}

import { Tajawal } from 'next/font/google'
import './globals.css'
import { LanguageProvider } from '@/context/LanguageContext'

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700'],
  variable: '--font-primary'
})

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${tajawal.variable} bg-slate-950 text-slate-100`}>
        {/* JSON-LD structured data for Person */}
        <script dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          "name": "محمد معتصم",
          "url": process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
          "sameAs": [
            process.env.NEXT_PUBLIC_LINKEDIN || 'https://linkedin.com',
            process.env.NEXT_PUBLIC_GITHUB || 'https://github.com',
            process.env.NEXT_PUBLIC_TWITTER || 'https://twitter.com'
          ],
          "jobTitle": "Full-Stack Developer",
          "description": "مطور Full-Stack متخصص في Next.js وNode.js مع تركيز على الأداء وتجربة المستخدم وتحسين محركات البحث."
        }) }} />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  )
}
