import { useState, useRef } from 'react';
import c from '../data/siteConfig';
export function useEnquiry() {
  const [status, setStatus] = useState(''), busy = useRef(false);
  async function onSubmit(e) {
    const form = e.target;
    if (form.method === 'dialog') return;
    e.preventDefault();
    if (busy.current) return;
    const data = { _subject: 'Website enquiry', _honey: '' };
    for (const el of form.querySelectorAll('input,select,textarea')) data[el.name || el.id.replace('c-', '') || el.type] = el.value.trim();
    const phone = form.querySelector('#c-phone')?.value.trim();
    if (!form.checkValidity()) return form.reportValidity();
    if (phone && !/^\+?[\d\s()-]{8,18}$/.test(phone)) return setStatus('Enter a valid phone number.');
    if (!c.formEmail.includes('@')) return setStatus('The enquiry form is not connected yet. Your message was not sent.');
    const btn = form.querySelector('[type=submit]');
    busy.current = true; btn.disabled = true; setStatus('Sending your enquiry…');
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${c.formEmail}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json();
      if (!r.ok || String(j.success) !== 'true') throw new Error();
      form.reset(); setStatus('Thank you. Your enquiry has been sent.');
    } catch { setStatus('Your enquiry could not be sent. Please try again.'); }
    busy.current = false; btn.disabled = false;
  }
  return { onSubmit, status };
}
