import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import c from '../data/siteConfig';
const link = ({ isActive }) => `font-nav text-nav-item uppercase whitespace-nowrap hover:text-champagne-gold ${isActive ? 'text-champagne-gold' : 'text-on-obsidian'}`;
export default function Header() {
  const [open, setOpen] = useState(false), [drop, setDrop] = useState(false), { pathname } = useLocation();
  useEffect(() => { setOpen(false); setDrop(false); }, [pathname]);
  const pick = e => { if (e.target.closest('a')) { setDrop(false); setOpen(false); document.activeElement?.blur(); } };
  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-obsidian/95 border-b border-hairline-dark">
      <div className="max-w-[1400px] mx-auto px-space-20 md:px-space-40 lg:px-space-80 h-[84px] flex items-center justify-between gap-space-16">
        <Link to="/" className="flex items-center gap-2">
          <img src={c.logo} alt="" className="h-10 sm:h-12 w-auto" />
          <span className="font-headline text-lg sm:text-title-lg tracking-widest uppercase whitespace-nowrap">{c.brand}</span>
        </Link>
        <nav aria-label="Primary" className="hidden xl:flex items-center gap-space-24">
          {c.nav.map(([t, to, sub]) => (
            <div key={to} className="relative py-space-8" {...(sub && {
              onMouseEnter: () => setDrop(true), onMouseLeave: () => setDrop(false), onFocus: () => setDrop(true),
              onBlur: e => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false); },
              onKeyDown: e => { if (e.key === 'Escape') setDrop(false); }, onClick: pick })}>
              <NavLink to={to} className={link}>{t}</NavLink>
              {sub && <div className={`${drop ? 'visible opacity-100' : 'invisible opacity-0'} transition absolute left-0 top-full bg-obsidian border border-hairline-dark p-space-16 flex flex-col gap-space-16`}>
                {sub.map(([s, h]) => <NavLink key={h} to={h} className={link}>{s}</NavLink>)}
              </div>}
            </div>
          ))}
        </nav>
        <Link to="/contact" className="hidden sm:inline-flex px-space-24 py-space-8 border border-champagne-gold font-label text-label-lg uppercase hover:bg-champagne-gold hover:text-on-champagne-gold">Enquire Now</Link>
        <button type="button" className="xl:hidden w-11 h-11 material-symbols-outlined" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'close' : 'menu'}</button>
      </div>
      {open && <nav aria-label="Mobile" onClick={pick} className="xl:hidden bg-obsidian px-space-20 pb-space-24 max-h-[calc(100dvh-84px)] overflow-y-auto">
        {c.nav.flatMap(([t, to, sub]) => [[t, to], ...(sub || []).map(([s, h]) => ['— ' + s, h])]).map(([t, to]) =>
          <NavLink key={to} to={to} className={a => link(a) + ' block py-3'}>{t}</NavLink>)}
      </nav>}
    </header>
  );
}
