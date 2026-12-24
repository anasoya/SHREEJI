import PublicHeader from '@/components/public/Header';
import PublicFooter from '@/components/public/Footer';
import WhatsAppFloatingButton from '@/components/public/WhatsAppFloatingButton';
import Link from 'next/link';
import { ArrowRight, BookOpenText } from 'lucide-react';

const posts = [
  {
    title: 'Why Local Businesses Need a Strong Digital Presence',
    excerpt: 'A consistent online presence helps local businesses build trust, attract more leads, and convert more customers in today’s digital-first market.',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'How Design and Branding Increase Customer Confidence',
    excerpt: 'Professional visual identity and thoughtful design choices make your business look credible, memorable, and worth trusting.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    title: 'SEO Tips for Small Business Growth in 2026',
    excerpt: 'A practical guide to optimising your website and local searches so potential customers find your business at the right moment.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fffcf9] text-slate-800">
      <PublicHeader />

      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-8 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Insights & Updates</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-heading">
            Our Blog
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed font-medium">
            Fresh ideas, practical strategies, and business insights for design, marketing, web development, and growth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {posts.map((post) => (
            <article key={post.title} className="bg-white border border-orange-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <div className="overflow-hidden border-b border-orange-100">
                <img src={post.image} alt={post.title} className="h-52 w-full object-cover" />
              </div>
              <div className="p-6">
                <div className="w-12 h-12 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-600 mb-4">
                  <BookOpenText className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 font-heading mb-3">{post.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium mb-5">{post.excerpt}</p>
                <Link href="/contact" className="inline-flex items-center gap-2 text-orange-600 font-bold text-xs hover:text-orange-700">
                  <span>Read more</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <PublicFooter />
      <WhatsAppFloatingButton />
    </div>
  );
}
