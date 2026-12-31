import sys,glob,re,json,hashlib,base64,io,os
from bs4 import BeautifulSoup as B,NavigableString,Comment
from PIL import Image
Z=glob.glob('/home/claude/z/*')[0]; O='/home/claude/mv/'
PAGES={'home_page_redesigned':('Home','home'),'about_us':('About','about'),'collections':('Collections','collections'),'rings':('Rings','rings'),'necklaces':('Necklaces','necklaces'),'bangles':('Bangles','bangles'),'craftsmanship':('Craftsmanship','craftsmanship'),'gallery':('Gallery','gallery'),'contact_enquiry':('Contact','contact')}
N={}
def names(prefix,start,lst):
    for i,n in enumerate(lst): N[f'{prefix} {start+i:02d}']=n
names('Bangle Creation',1,['Braided Line Bangle Set','Floral Spindle Openwork Bangles','Diamond Lattice Bangle Set','Scrolled Openwork Bangles','Blossom Cluster Bangles','Rhombus Weave Bangle Set','Petal Link Openwork Bangles','Braided Texture Bangle Set','Rosette Medallion Bangles','Checkered Lattice Bangles','Chevron Weave Bangles','Bell Drop Motif Bangles','Leaf Spindle Cutwork Bangles','Crisscross Wide Bangle Set','Slender Spindle Bangles','Twisted Ribbon Bangles','Leaf Vine Bangle Set','Starburst Column Bangles','Fluted Charm Bangles','Panelled Openwork Pair','Waisted Lattice Pair','Honeycomb Wave Pair','Beaded Grid Bangle','Floral Panel Bangles','Diamond Trellis Bangles','Paisley Scroll Pair','Blossom Panel Pair'])
names('Ring Study',1,['Tiered Filigree Crest Ring','Sovereign Dome Filigree Ring','Floral Halo Cluster Ring','Marquise Contour Ring','Pointed Oval Lattice Ring','Starburst Openwork Ring','Diamond-Shaped Grid Ring','Oval Script Motif Ring'])
names('Necklace Study',1,['Filigree Collar Suite with Earrings','Draped Collar and Drop Earring Suite','Contoured Collar and Bangle Set','Ornamental Collar Ensemble'])
for i,k in enumerate(['01','02','03','04']): N[f'Signature Creation {k}']=N[['Ring Study 01','Ring Study 02','Ring Study 06','Ring Study 07'][i]]
slug=lambda n:re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')
P={}
def cat(k): return 'Rings' if k.startswith('Ring') else 'Necklaces' if k.startswith('Neck') else 'Bangles'
def collect(d,m):
    for h in m.find_all(['h3','h4']):
        t=re.search(r'(Ring Study|Bangle Creation|Necklace Study) \d+',h.get_text(' '))
        if not t: continue
        p=h
        while p and not p.find('img'): p=p.parent
        n=N[t[0]]; P.setdefault(slug(n),{'id':slug(n),'slug':slug(n),'name':n,'category':cat(t[0]),'image':asset(d,p.find('img')['src'])})
FIX={'Email: [Verified Contact Email Placeholder]':'Email: HXXXXX2@gmail.com','Telephone: [Verified Phone Number Placeholder]':'Mobile: 96XXXXXX05','Hours: [Verified Business Hours Placeholder]':'Visits by prior enquiry.','[Verified Street Address Placeholder]':'Sundaram Gold, Near Madhapar Chowkdi, Near Sundaram City','[City, State / Region, Country Placeholder]':'Rajkot, Gujarat - 360006','Interactive map coordinates will be linked once verified street address details are confirmed.':'Sundaram Gold, Near Madhapar Chowkdi, Rajkot, Gujarat - 360006','Official business profile referenced via Export4TradeIndia (MARUTI-VENTURE). International buyer enquiries are welcomed by appointment.':'International buyer enquiries are welcomed by appointment.'}
def rename(t):
    if t.strip() in FIX: return FIX[t.strip()]
    for k,v in sorted(N.items(),reverse=True): t=t.replace(k,v)
    return t
seen={}
def asset(d,src):
    if src.startswith('data:'): raw=base64.b64decode(src.split(',',1)[1])
    else: raw=open(f'{d}/{src}','rb').read()
    k=hashlib.md5(raw).hexdigest()[:10]
    if k not in seen:
        im=Image.open(io.BytesIO(raw)); im.thumbnail((1600,1600)); im.save(O+f'public/assets/images/{k}.webp',quality=82); seen[k]=f'/assets/images/{k}.webp'
    return seen[k]
def route(t):
    t=t.lower()
    for k,r in [('bangle','/bangles'),('necklace','/necklaces'),('ring','/rings'),('craft','/craftsmanship'),('story','/about'),('about','/about'),('gallery','/gallery'),('enquir','/contact'),('contact','/contact'),('collection','/collections'),('home','/')]:
        if re.search(r'\b'+k,t): return r
ATTR={'class':'className','for':'htmlFor','tabindex':'tabIndex','maxlength':'maxLength','autocomplete':'autoComplete','viewbox':'viewBox','stroke-width':'strokeWidth','stroke-linecap':'strokeLinecap','stroke-linejoin':'strokeLinejoin','fill-rule':'fillRule','clip-rule':'clipRule','fetchpriority':'fetchPriority','readonly':'readOnly','colspan':'colSpan','rowspan':'rowSpan'}
VOID={'img','input','br','hr','source','meta','path','circle','rect','line'}
def jsx(n,d):
    if isinstance(n,Comment): return ''
    if isinstance(n,NavigableString):
        t=rename(re.sub(r'\s+',' ',str(n)))
        if slug(t) in P and P[slug(t)]['name']==t.strip(): return '{P["'+slug(t)+'"].name}'
        return '{'+json.dumps(t,ensure_ascii=False)+'}' if t else ''
    tag=n.name; a=dict(n.attrs); kids=''.join(jsx(c,d) for c in n.children)
    for k,v in list(a.items()):
        if isinstance(v,list): a[k]=' '.join(v)
        if k.startswith('on'): del a[k]
    if tag=='img':
        a['src']=asset(d,a['src']); a.setdefault('loading','lazy')
        a['alt']=rename(a.get('alt',''))
    for k in ['data-piece-title','data-piece-note','data-enquiry-subject']:
        if k in a: a[k]=rename(a[k])
    a.pop('data-piece-image',None)
    if tag in('a','button') and a.get('type')!='submit' and not any(k in a for k in ['data-piece-title','data-ring-filter','data-category','data-enquiry-category']):
        label=n.get_text(' ',strip=True); h=a.get('href','')
        to=None
        if 'data-enquiry-subject' in a or 'enquire' in label.lower(): to='/contact?product='+rename(a.get('data-enquiry-subject',''))
        elif tag=='a' and h.startswith('#') and 'home_page' not in d and n.find_parent('main').find(id=h[1:]): pass
        elif 'home_page' in d and label.lower().startswith('explore collection') and not label.lower().startswith('explore collections'):
            head=next((q.find(['h3','h2']).get_text(' ') for q in n.parents if q.find(['h3','h2'])),'')
            to='/necklaces' if 'Every Curve' in head else '/rings' if 'Art of Detail' in head else '/bangles' if 'Tradition' in head else '/collections'
        else: to=route(label) or (route(h) if tag=='a' else None)
        if to:
            tag='Link'; a.pop('href',None); a.pop('type',None); a['to']=to
    if 'value' in a and tag in('input','textarea'): a['defaultValue']=a.pop('value')
    els=[c for c in n.children if getattr(c,'name',None)]
    if tag=='div' and len(els)==2 and all(e.name in('a','button') for e in els): a['class']=a.get('class','')+' cta-pair'
    if a.get('id')=='c-category': kids+='<option>General Enquiry</option><option>Business Enquiry</option>'
    out=''
    for k,v in a.items():
        if k=='style':
            o={re.sub(r'-(\w)',lambda m:m[1].upper(),p.split(':',1)[0].strip()):p.split(':',1)[1].strip() for p in v.split(';') if ':' in p}
            out+=' style={'+json.dumps(o)+'}'
        elif k in('required','disabled','checked','selected','multiple','open') : out+=' '+{'checked':'defaultChecked'}.get(k,k) if k!='selected' else ''
        elif k in('rows','cols','maxlength','tabindex'): out+=f' {ATTR.get(k,k)}={{{int(v)}}}'
        else: out+=f' {ATTR.get(k,k)}={{{json.dumps(v,ensure_ascii=False)}}}'
    if PAGE=='Home' and tag=='div' and 'lg:grid-cols-4' in a.get('class',''):
        return '<Slider>'+''.join(jsx(e,d) for e in els)+'</Slider>'
    if tag in VOID and not kids: return f'<{tag}{out} />'
    return f'<{tag}{out}>{kids}</{tag}>'
for f in PAGES:
    d=f'{Z}/maruti_venture_{f}'; collect(d,B(open(d+'/code.html').read(),'html.parser').main)
open(O+'src/data/products.js','w').write('const products = '+json.dumps(list(P.values()),indent=1)+""";
const text = { Rings: 'ring', Necklaces: 'necklace set', Bangles: 'bangle design' };
export default products.map(p => ({ ...p, shortDescription: `${p.name}, a ${text[p.category]} in a gold tone.`, description: `${p.name} from our ${p.category} collection. Enquire for availability and specifications.`, designDetails: p.name.replace(/ (Set|Pair|Ring|Bangles?|Suite.*|Ensemble)$/, ''), altText: `${p.name}, gold-tone ${p.category.toLowerCase()} design` }));
export const bySlug = Object.fromEntries(products.map(p => [p.slug, p]));
""")
for f,(name,pg) in PAGES.items():
    PAGE=name
    d=f'{Z}/maruti_venture_{f}'; s=B(open(d+'/code.html').read(),'html.parser')
    m=s.main; first=m.find('img')
    if first: first['loading']='eager'
    body=''.join(jsx(c,d) for c in m.children)
    imp="import { Link } from 'react-router-dom';\n" if '<Link' in body else ''
    cls=' '.join(m.get('class',[]))
    open(O+f'src/pages/{name}.jsx','w').write(f"{imp}export default function {name}() {{\n  return <main className={json.dumps(cls)}>{body}</main>;\n}}\n")
    if '<Slider>' in body: imp+="import Slider from '../components/Slider';\n"
    if 'P["' in body: imp+="import { bySlug as P } from '../data/products';\n"
    open(O+f'src/pages/{name}.jsx','w').write(f"{imp}export default function {name}() {{\n  return <main className={json.dumps(cls)}>{body}</main>;\n}}\n")
    if pg=='home':
        css=''.join(x.string for x in s.find_all('style'))
        cfg=next(x.string for x in s.find_all('script') if x.string and 'tailwind.config' in x.string)
        open(O+'tailwind.config.js','w').write("import forms from '@tailwindcss/forms';\nimport cq from '@tailwindcss/container-queries';\n"+re.sub(r'(?m)^(globalThis\.tailwind = |if \(typeof module).*$','',cfg).replace('globalThis.tailwind.config =','const config =').strip().replace('tailwind.config =','const config =').rstrip(';')+";\nexport default { ...config, content: ['./index.html','./src/**/*.{js,jsx}'], plugins: [forms, cq] };\n")
        open(O+'src/index.css','w').write('@tailwind base;\n@tailwind components;\n@tailwind utilities;\n'+css)
        open('/tmp/head.html','w').write(''.join(str(x) for x in s.head.find_all('link') if 'fonts.g' in x.get('href','')))
        open('/tmp/hf.html','w').write(str(s.header)+str(s.footer))
# emblem with transparent background
from PIL import ImageDraw
im=Image.open('/mnt/user-data/uploads/Logo.jpeg').convert('RGBA').crop((200,190,970,760))
for c in [(0,0),(im.width-1,0),(0,im.height-1),(im.width-1,im.height-1)]: ImageDraw.floodfill(im,c,(0,0,0,0),thresh=40)
im.thumbnail((320,320)); im.save(O+'public/assets/images/logo.png'); im.resize((64,48)).save(O+'public/favicon.png')
print(len(seen),'images')
