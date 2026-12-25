import { Instagram } from 'lucide-react';

export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/hayaasjewellerycollection/';
export const INSTAGRAM_HANDLE = '@hayaasjewellerycollection';

export function InstagramInquiryLink({ className = '' }: { className?: string }) {
  return (
    <a
      href={INSTAGRAM_PROFILE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 ${className}`}
    >
      <Instagram className="w-4 h-4 shrink-0" />
      Contact Us on Instagram
    </a>
  );
}
