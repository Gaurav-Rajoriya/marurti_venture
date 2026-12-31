import { lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Layout from './components/Layout';
import './index.css';
import './mobile.css';
const pages = import.meta.glob('./pages/*.jsx');
const paths = { '/': 'Home', '/about': 'About', '/collections': 'Collections', '/rings': 'Rings', '/necklaces': 'Necklaces', '/bangles': 'Bangles', '/craftsmanship': 'Craftsmanship', '/gallery': 'Gallery', '/contact': 'Contact' };
const routes = Object.entries(paths).map(([path, n]) => [path, lazy(pages[`./pages/${n}.jsx`])]);
createRoot(document.getElementById('root')).render(
  <BrowserRouter><Routes><Route element={<Layout />}>
    {routes.map(([p, C]) => <Route key={p} path={p} element={<C />} />)}
    <Route path="*" element={<main className="min-h-screen pt-40 text-center"><h1 className="font-headline text-4xl">Page not found</h1><Link to="/" className="underline">Return home</Link></main>} />
  </Route></Routes></BrowserRouter>
);
