import { Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from '../components/InstagramInquiryLink';

export function InstagramOrdersPage() {
  return (
    <section className="min-h-[65vh] bg-[#FAF7F2] px-5 py-16 sm:py-24 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-[#E6DDD0] px-6 py-10 sm:px-12 sm:py-14 text-center">
        <Instagram className="w-8 h-8 text-[#A58B68] mx-auto" />
        <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-[#8A7152]">Personal Concierge</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-[#252525]">Order with Hayaas</h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5C564E]">
          For current prices, availability, and orders, please message us on Instagram.
        </p>
        <a
          href={INSTAGRAM_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-7 w-full min-h-12 px-5 py-3 bg-[#252525] text-[#F4EFE7] text-[11px] uppercase tracking-[0.16em] hover:bg-[#A58B68] transition-colors inline-flex items-center justify-center gap-2"
        >
          <Instagram className="w-4 h-4" />
          Contact Us on Instagram
        </a>
        <p className="mt-3 text-xs text-[#8A7152]">{INSTAGRAM_HANDLE}</p>
        <Link to="/shop" className="mt-7 inline-block text-xs uppercase tracking-[0.16em] text-[#5C564E] hover:text-[#A58B68]">
          Continue browsing
        </Link>
      </div>
    </section>
  );
}
