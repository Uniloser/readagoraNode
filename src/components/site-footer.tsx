import Link from 'next/link';
import Image from 'next/image';

export function SiteFooter() {
  return <footer className="site-footer"><Link href="/" className="brand"><Image className="brand-image" src="/assets/mark.png" alt="" width={28} height={28} /><span>readagora</span></Link><p>Stories stay with you.</p><span>A place to read, publish, and talk about stories.</span></footer>;
}
