import { Link } from 'react-router-dom';
import c from '../data/siteConfig';
const col = (title, items) => <div className="lg:col-span-3 flex flex-col gap-space-16"><span className="font-label text-label-sm uppercase text-champagne-gold">{title}</span>
  <ul className="flex flex-col gap-space-8 text-body-md text-stone-muted">{items.map(([t, to]) => <li key={to}><Link className="hover:text-on-obsidian" to={to}>{t}</Link></li>)}</ul></div>;
export default function Footer() {
  return (
    <footer className="bg-obsidian text-on-obsidian pt-space-64 pb-space-48">
      <div className="max-w-[1400px] mx-auto px-space-20 md:px-space-40 lg:px-space-80">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-space-32 lg:gap-space-48 pb-space-64 border-b border-hairline-dark">
          <div className="lg:col-span-3 flex flex-col gap-space-16"><img src={c.logo} alt="" className="w-20" /><span className="font-headline text-title-lg tracking-widest uppercase">{c.brand}</span><p className="text-body-md text-stone-muted">{c.description}</p></div>
          {col('Explore', c.nav.filter(n => !n[2] && n[1] !== '/contact'))}
          {col('Collections', c.nav.find(n => n[2])[2])}
          <div className="lg:col-span-3 flex flex-col items-start gap-space-16"><span className="font-label text-label-sm uppercase text-champagne-gold">Contact & Enquiries</span>
            <Link to="/contact" className="font-label text-label-lg uppercase hover:text-champagne-gold">Make an Enquiry</Link>
            <address className="not-italic text-body-md text-stone-muted flex flex-col gap-space-8"><span>{c.address}</span><span>{c.displayEmail}</span><span>{c.displayPhone}</span></address>
            <div className="flex gap-space-24 text-stone-muted">{Object.entries(c.social).filter(([, u]) => u).map(([t, u]) => <a key={t} href={u} target="_blank" rel="noreferrer">{t}</a>)}</div></div>
        </div>
        <div className="pt-space-32 flex flex-col sm:flex-row items-center justify-between gap-space-16">
          <a href={c.parent.url} target="_blank" rel="noopener noreferrer" className="text-body-md text-stone-muted hover:text-on-obsidian">{c.copyright}</a>
          <a href={c.parent.url} target="_blank" rel="noopener noreferrer"><img src="/assets/images/member-of.webp" alt={'Member of ' + c.parent.name} width="143" height="50" className="bg-white h-[50px] w-auto" /></a>
        </div>
      </div>
    </footer>
  );
}
