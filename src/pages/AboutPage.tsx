import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="bg-[#FAF7F2]">
      <section className="bg-[#F4EFE7] border-b border-[#E6DDD0] py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#8A7152]">About Hayaas</p>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#252525] mt-3 leading-[1.08]">
            Style • Elegance • Everyday Luxury
          </h1>
          <p className="text-base text-[#5C564E] mt-5 leading-relaxed max-w-2xl mx-auto">
            Hayaas Jewellery Collection is a modern multi-brand fashion jewellery destination
            created for women across Pakistan who appreciate refined silhouettes, thoughtful
            craftsmanship, and understated luxury.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <img
              src="/images/brand-story.webp"
              alt="Hayaas curation"
              className="w-full aspect-[4/5] object-cover border border-[#E6DDD0] p-2 bg-white"
            />
          </div>
          <div className="lg:col-span-6 space-y-6 lg:pl-8">
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#A58B68]">Our Philosophy</p>
            <h2 className="font-serif text-4xl text-[#252525] leading-tight">
              Curated With Intention, Delivered With Care.
            </h2>
            <p className="text-[15px] text-[#5C564E] leading-relaxed">
              We started Hayaas to bridge a gap we personally felt in Pakistan&apos;s fashion
              jewellery space: finding modern, minimal, internationally inspired pieces that look
              genuinely elevated—without overwhelming markups or uncertain quality.
            </p>
            <p className="text-[15px] text-[#5C564E] leading-relaxed">
              Each release brings together carefully selected pieces from admired high-street
              fashion houses—such as H&amp;M, Zara, and Mango—alongside our own signature
              everyday staples. Every single item is inspected for clasp strength, finish harmony,
              and comfort before being nestled into our keepsake packaging.
            </p>
            <div className="p-5 bg-white border border-[#E6DDD0] text-xs text-[#6A6258] leading-relaxed">
              <strong className="text-[#252525] uppercase tracking-[0.16em] block mb-1.5">
                Transparent Sourcing Disclosure
              </strong>
              Hayaas operates strictly as an independent curator and multi-brand fashion retailer.
              When we list items sourced from brands like H&amp;M, Zara, or Mango, they are genuine
              pieces independently procured through retail channels. Hayaas is not affiliated with,
              sponsored by, or an official partner of these brands.
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.22em] hover:bg-[#A58B68] transition-colors"
            >
              Explore Our Edit <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white border-t border-[#ECE4D8] py-16">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          <div>
            <h3 className="font-serif text-2xl text-[#252525]">Understated Aesthetic</h3>
            <p className="text-sm text-[#5C564E] mt-2 leading-relaxed">
              Warm champagne tones, sculptural hoops, baroque pearls, and timeless chains designed
              to outlast fleeting trends.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-2xl text-[#252525]">Pakistan-Wide Trust</h3>
            <p className="text-sm text-[#5C564E] mt-2 leading-relaxed">
              Personal Instagram ordering, secure packaging, and helpful delivery updates from
              dispatch to doorstep.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-2xl text-[#252525]">Personal Concierge</h3>
            <p className="text-sm text-[#5C564E] mt-2 leading-relaxed">
              Need layering advice or a thoughtful gift suggestion? Reach our team directly on
              WhatsApp for real human guidance.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
