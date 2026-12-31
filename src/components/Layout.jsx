import { useEffect, useLayoutEffect, useRef, useState, Suspense } from 'react';
import { Outlet, useLocation, useSearchParams, Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './Header';
import Footer from './Footer';
import products from '../data/products';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Keyboard, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import c from '../data/siteConfig';
import { useEnquiry } from './useEnquiry';
gsap.registerPlugin(ScrollTrigger);

function meta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
  el.content = value;
}
function Page({ root }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const [title, desc] = c.seo[pathname] || ['Page not found | ' + c.brand, c.description];
    document.title = title;
    meta('name', 'description', desc); meta('property', 'og:title', title); meta('property', 'og:description', desc); meta('name', 'twitter:card', 'summary');
    if (c.siteUrl) {
      let l = document.querySelector('link[rel=canonical]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'canonical' }));
      l.href = c.siteUrl + pathname; meta('property', 'og:url', l.href);
    }
    const mm = gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('main > section:first-of-type h1, main > section:first-of-type p', { y: 24, autoAlpha: 0, stagger: 0.12, duration: 0.8 });
      gsap.utils.toArray('main > section:not(:first-of-type) h2').forEach(el => gsap.from(el, { y: 24, autoAlpha: 0, duration: 0.7, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    });
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('main img').forEach(el => gsap.from(el, { opacity: 0, scale: 1.04, duration: 0.9, clearProps: 'all', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
      gsap.from('main form input, main form select, main form textarea', { opacity: 0, y: 12, stagger: 0.05, clearProps: 'all', scrollTrigger: { trigger: 'main form', start: 'top 85%', once: true } });
    });
    meta('name', 'twitter:title', title); meta('name', 'twitter:description', desc);
    return () => mm.revert();
  }, [pathname]);
  useEffect(() => {
    const product = params.get('product'), sel = document.getElementById('c-category');
    if (!product || !sel) return;
    const opt = [...sel.options].find(o => o.value && product.toLowerCase().includes(o.text.toLowerCase().replace(/s$/, '')));
    if (opt) sel.value = opt.value;
    document.getElementById('c-message').value = `I would like to enquire about: ${product}`;
  }, [pathname, params]);
  return <Outlet />;
}
export default function Layout() {
  const root = useRef(null), dialog = useRef(null);
  const [piece, setPiece] = useState(null);
  const { onSubmit, status } = useEnquiry();
  const { pathname } = useLocation();
  useEffect(() => { dialog.current.close(); }, [pathname]);
  function onClick(e) {
    const b = e.target.closest('button');
    if (!b) {
      const hit = pathname === '/gallery' && e.target.closest('main img');
      if (hit) { setPiece({ list: [...root.current.querySelectorAll('main img')].map(i => ({ src: i.src, title: i.alt })), at: [...root.current.querySelectorAll('main img')].indexOf(hit) }); dialog.current.showModal(); }
      return;
    }
    const d = b.dataset;
    if (d.pieceTitle) {
      let p = b.parentElement;
      while (p && !p.querySelector('img')) p = p.parentElement;
      const first = { src: p?.querySelector('img').src, title: d.pieceTitle, note: d.pieceNote };
      const category = (d.pieceCategory || '').split(' ')[0];
      setPiece({ at: 0, list: [first, ...products.filter(x => x.category === category && !first.src.endsWith(x.image)).map(x => ({ src: x.image, title: x.name, note: x.description }))] });
      dialog.current.showModal();
    }
    if (d.ringFilter) root.current.querySelectorAll('[data-ring-cat]').forEach(el => { el.hidden = d.ringFilter !== 'all' && el.dataset.ringCat !== d.ringFilter; });
    if (d.ringFilter) { root.current.querySelectorAll('[data-ring-filter]').forEach(el => el.setAttribute('aria-pressed', el === b)); ScrollTrigger.refresh(); }
    if (d.selectCat) {
      const s = document.getElementById('c-category');
      const o = [...s.options].find(x => x.value.toLowerCase().includes(d.selectCat.toLowerCase().replace(/s$/, '')));
      if (o) s.value = o.value;
      s.closest('form').scrollIntoView({ behavior: 'smooth' });
    }
  }
  return (
    <div ref={root} onClick={onClick} onSubmit={onSubmit}>
      <Header />
      <Suspense fallback={<div className="min-h-screen" />}><Page root={root} /></Suspense>
      <Footer />
      {status && <p role="status" className="fixed bottom-4 inset-x-4 sm:left-auto sm:max-w-sm z-50 bg-obsidian text-on-obsidian border border-champagne-gold p-4">{status}</p>}
      <dialog ref={dialog} aria-label="Design details" className="bg-obsidian text-on-obsidian border border-hairline-dark p-6 w-[min(92vw,32rem)] backdrop:bg-black/70">
        {piece && <><Swiper key={piece.list[0].src + piece.at} modules={[Navigation, Keyboard, A11y]} navigation keyboard initialSlide={piece.at} autoHeight>
          {piece.list.map(x => <SwiperSlide key={x.src}><div className="flex flex-col gap-4 px-8">
            <img src={x.src} alt={x.title} loading="lazy" className="w-full h-[45vh] object-contain" />
            <h2 className="font-headline text-title-lg">{x.title}</h2><p>{x.note}</p>
            <Link to={'/contact?product=' + encodeURIComponent(x.title + (pathname === '/gallery' ? '' : ' (' + pathname.slice(1) + ')'))} className="text-center border border-champagne-gold py-3 uppercase">Enquire</Link>
          </div></SwiperSlide>)}
        </Swiper>
        <button type="button" className="mt-3 w-full border border-hairline-dark py-3 uppercase" onClick={() => dialog.current.close()}>Close</button></>}
      </dialog>
    </div>
  );
}
