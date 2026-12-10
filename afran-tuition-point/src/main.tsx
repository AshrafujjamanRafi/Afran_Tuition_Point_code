import React,{useEffect,useState} from 'react';import{createRoot}from'react-dom/client';import{createClient}from'@supabase/supabase-js';import './style.css';import {attendancePercentage} from './logic.mjs';
const env=import.meta.env;const db=env.VITE_SUPABASE_URL&&env.VITE_SUPABASE_ANON_KEY?createClient(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_ANON_KEY):null;
type Row=Record<string,any>;type Lang='en'|'bn';const words:Record<string,string>={Home:'হোম',About:'পরিচিতি',Teaching:'পাঠদান',Achievements:'অর্জন',Contact:'যোগাযোগ','Book Your Tuition':'টিউশনের জন্য যোগাযোগ করুন','Afran Islam Torun':'আফরান ইসলাম তরুণ','Civil Engineering, CUET':'পুরকৌশল, চুয়েট','Building strong foundations through quality education.':'মানসম্মত শিক্ষায় মজবুত ভিত্তি গড়ি।','Available for both online and offline classes.':'অনলাইন ও অফলাইন উভয় মাধ্যমে পাঠদান।','Class 9–10':'নবম–দশম শ্রেণি',HSC:'এইচএসসি',Physics:'পদার্থবিজ্ঞান',Chemistry:'রসায়ন',Mathematics:'গণিত','Current institution':'বর্তমান শিক্ষাপ্রতিষ্ঠান','Admission selection':'ভর্তির জন্য নির্বাচিত','Call now':'ফোন করুন','Facebook profile':'ফেসবুক প্রোফাইল','Send inquiry':'যোগাযোগ করুন','Admin login':'অ্যাডমিন লগইন',Overview:'সংক্ষিপ্ত বিবরণ',Students:'শিক্ষার্থী',Attendance:'উপস্থিতি',Schedule:'সময়সূচি',History:'ইতিহাস',Settings:'সেটিংস',Logout:'লগআউট',Username:'ব্যবহারকারীর নাম',Password:'পাসওয়ার্ড',Login:'লগইন',Save:'সংরক্ষণ',Cancel:'বাতিল',Edit:'সম্পাদনা',Details:'বিস্তারিত',Search:'খুঁজুন',All:'সব',active:'সক্রিয়',inactive:'নিষ্ক্রিয়',present:'উপস্থিত',absent:'অনুপস্থিত',late:'বিলম্বিত',online:'অনলাইন',offline:'অফলাইন',name:'নাম',phone:'ফোন',institution:'প্রতিষ্ঠান',level:'শ্রেণি',subjects:'বিষয়',guardian:'অভিভাবকের ফোন',fee:'মাসিক ফি',joined:'যোগদানের তারিখ',notes:'মন্তব্য',status:'অবস্থা',day:'তারিখ',student_id:'শিক্ষার্থী',start_time:'শুরুর সময়',subject:'বিষয়',location:'স্থান',mode:'মাধ্যম','Add student':'শিক্ষার্থী যোগ করুন','Add schedule':'সময়সূচি যোগ করুন','Export CSV':'সিএসভি রপ্তানি','No records':'কোনো রেকর্ড নেই','Loading…':'লোড হচ্ছে…','Saved':'সংরক্ষিত','Delete':'মুছুন','Trash':'ট্র্যাশ','Restore':'পুনরুদ্ধার','Permanently delete':'স্থায়ীভাবে মুছুন','Confirm action?':'নিশ্চিত করবেন?', 'Total students':'মোট শিক্ষার্থী','Active students':'সক্রিয় শিক্ষার্থী','Total classes':'মোট ক্লাস','Today’s tuitions':'আজকের টিউশন','Today’s present':'আজ উপস্থিত','Today’s absent':'আজ অনুপস্থিত','Average attendance':'গড় উপস্থিতি','Monthly report':'মাসিক প্রতিবেদন','Overall report':'সামগ্রিক প্রতিবেদন','Change password':'পাসওয়ার্ড পরিবর্তন','New password':'নতুন পাসওয়ার্ড','Daily':'দৈনিক','Weekly':'সাপ্তাহিক','Monthly':'মাসিক','Upcoming':'আসন্ন','Started':'শুরু হয়েছে','Invalid login':'ভুল লগইন','Database not configured':'ডেটাবেস কনফিগার করা হয়নি','An error occurred':'একটি ত্রুটি ঘটেছে','Select':'নির্বাচন করুন','Sort by name':'নাম অনুযায়ী সাজান','Audit trail':'অডিট রেকর্ড','Previous':'আগের তথ্য','New':'নতুন তথ্য','Action':'কার্যক্রম','Date':'তারিখ','Record':'রেকর্ড','All rights reserved.':'সর্বস্বত্ব সংরক্ষিত।','Poshu Hospital Road, Gafargaon, Mymensingh, Bangladesh':'পশু হাসপাতাল রোড, গফরগাঁও, ময়মনসিংহ, বাংলাদেশ','A focused approach to science and mathematics.':'বিজ্ঞান ও গণিতে মনোযোগী পাঠদান।','I study Civil Engineering at CUET and am committed to helping students understand Physics, Chemistry and Mathematics through clear, structured learning.':'আমি চুয়েটে পুরকৌশল অধ্যয়ন করছি। সুস্পষ্ট ও ধারাবাহিক পাঠদানের মাধ্যমে শিক্ষার্থীদের পদার্থবিজ্ঞান, রসায়ন ও গণিত বুঝতে সহায়তা করতে প্রতিশ্রুতিবদ্ধ।','Selected for admission at KUET, MIST and BUTEX.':'কুয়েট, এমআইএসটি ও বুটেক্সে ভর্তির জন্য নির্বাচিত।','Education / 01':'শিক্ষা / ০১','Academic journey / 02':'শিক্ষাজীবন / ০২','Subjects / 03':'বিষয় / ০৩','Get in touch / 04':'যোগাযোগ / ০৪',INSERT:'যোগ',UPDATE:'পরিবর্তন',DELETE:'মুছে ফেলা',students:'শিক্ষার্থী',attendance:'উপস্থিতি',schedules:'সময়সূচি',trash:'ট্র্যাশে পাঠানো',restore:'পুনরুদ্ধার',purge:'স্থায়ীভাবে মোছা','9':'৯','10':'১০',
'Explore Classes':'ক্লাসগুলো দেখুন','HSC 1st Year':'এইচএসসি প্রথম বর্ষ','HSC 2nd Year':'এইচএসসি দ্বিতীয় বর্ষ',
'Build a strong foundation.':'মজবুত ভিত্তি গড়ে তুলুন।','Choose your class.':'আপনার ক্লাস বেছে নিন।',
'Clarity in learning.':'শেখায় স্বচ্ছতা।','Confidence in progress.':'অগ্রগতিতে আত্মবিশ্বাস।',
'Academic milestones.':'শিক্ষাগত অর্জন।',"Let's talk about":'চলুন কথা বলি','your next step.':'আপনার পরবর্তী ধাপ নিয়ে।',
'Get in touch to discuss tuition availability.':'টিউশনের সুযোগ ও সময় জানতে যোগাযোগ করুন।',
'CALL DIRECTLY':'সরাসরি ফোন করুন','FACEBOOK':'ফেসবুক','WHATSAPP':'হোয়াটসঅ্যাপ','LOCATION':'ঠিকানা',
'Speak with Afran':'আফরানের সঙ্গে কথা বলুন','Connect on Facebook':'ফেসবুকে যুক্ত হোন','Visit profile':'প্রোফাইল দেখুন',
'Send an inquiry':'জিজ্ঞাসা পাঠান','Message Afran':'আফরানকে মেসেজ করুন','Poshu Hospital Road':'পশু হাসপাতাল রোড',
'Gafargaon, Mymensingh':'গফরগাঁও, ময়মনসিংহ','Full Name':'পূর্ণ নাম','Phone Number':'ফোন নম্বর',
'Institution':'প্রতিষ্ঠান','Class':'শ্রেণি','Subjects':'বিষয়','Guardian Phone':'অভিভাবকের ফোন',
'Monthly Tuition Fee':'মাসিক টিউশন ফি','Joining Date':'ভর্তির তারিখ',
'Start Time':'শুরুর সময়','Student':'শিক্ষার্থী','Subject':'বিষয়','Location':'স্থান','Mode':'মাধ্যম','Notes':'মন্তব্য','Status':'অবস্থা'};
Object.assign(words,{
  'Classes':'ক্লাসসমূহ','Our Classes':'আমাদের ক্লাসসমূহ','Book a Class':'ক্লাস বুক করুন','View Classes':'ক্লাস দেখুন',
  'Building strong foundations through quality education':'মানসম্মত শিক্ষায় মজবুত ভিত্তি গড়ে তুলি',
  'A dedicated tuition service for school, college and admission preparation.':'স্কুল, কলেজ ও ভর্তি প্রস্তুতির জন্য নিবেদিত টিউশন সেবা।',
  'Online and offline classes available':'অনলাইন ও অফলাইন ক্লাসের ব্যবস্থা আছে','Class 9':'নবম শ্রেণি','Class 10':'দশম শ্রেণি',
  'HSC 1st Year':'এইচএসসি প্রথম বর্ষ','HSC 2nd Year':'এইচএসসি দ্বিতীয় বর্ষ','Admission':'ভর্তি প্রস্তুতি',
  'Phone':'ফোন','Facebook':'ফেসবুক','WhatsApp':'হোয়াটসঅ্যাপ','Location':'ঠিকানা','Online & Offline':'অনলাইন ও অফলাইন',
  'Get in touch for tuition information.':'টিউশন সংক্রান্ত তথ্যের জন্য যোগাযোগ করুন।',
  'Available for both online and offline classes.':'অনলাইন ও অফলাইন উভয় মাধ্যমে ক্লাসের ব্যবস্থা আছে।',
  'Teacher profile':'শিক্ষকের পরিচিতি','Academic achievements':'শিক্ষাগত অর্জন','Class options':'ক্লাসসমূহ',
  'Study modes':'পাঠদানের মাধ্যম','Torun’s Tuition Point':'Torun’s Tuition Point','Get in touch':'যোগাযোগ করুন','Structured support for school, college and admission preparation.':'স্কুল, কলেজ ও ভর্তি প্রস্তুতির জন্য সহায়ক পাঠদান।','Class 9 & Class 10':'নবম ও দশম শ্রেণি','HSC 1st & 2nd Year':'এইচএসসি প্রথম ও দ্বিতীয় বর্ষ','SCHOOL':'স্কুল','COLLEGE':'কলেজ','ADMISSION':'ভর্তি প্রস্তুতি','TEACHER PROFILE':'শিক্ষকের পরিচিতি','TEACHER PROFILE':'শিক্ষকের পরিচিতি',
  'Salary Tracker':'বেতন ট্র্যাকার','Year':'বছর','Monthly Fee':'মাসিক ফি',
  'Paid':'পরিশোধিত','Unpaid':'বকেয়া','Paid Months':'পরিশোধিত মাস',
  'Unpaid Months':'বকেয়া মাস','Total Collected':'মোট আদায়','Not started':'শুরু হয়নি',
  'January':'জানুয়ারি','February':'ফেব্রুয়ারি','March':'মার্চ','April':'এপ্রিল',
  'May':'মে','June':'জুন','July':'জুলাই','August':'আগস্ট',
  'September':'সেপ্টেম্বর','October':'অক্টোবর','November':'নভেম্বর','December':'ডিসেম্বর'
});
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const pct=(a:Row[])=>attendancePercentage(a);const go=(path:string)=>{location.href=path};

type IconName='phone'|'facebook'|'whatsapp'|'pin'|'book'|'cap'|'target'|'monitor';
function Icon({name}:{name:IconName}){
  const common={width:24,height:24,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round' as const,strokeLinejoin:'round' as const,'aria-hidden':true as const};
  if(name==='phone') return <svg {...common}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.62a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.28-1.28a2 2 0 0 1 2.11-.45c.84.29 1.72.5 2.62.62A2 2 0 0 1 22 16.92z"/></svg>;
  if(name==='facebook') return <svg {...common} fill="currentColor" stroke="none"><path d="M13.45 21v-8.2h2.76l.41-3.2h-3.17V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.29-.04-1.29-.14-2.45-.14-2.43 0-4.09 1.48-4.09 4.2V9.6H7.45v3.2h2.75V21h3.25z"/></svg>;
  if(name==='whatsapp') return <svg {...common}><path d="M20.4 11.7a8.4 8.4 0 0 1-12.4 7.4L3 20l.95-4.8a8.4 8.4 0 1 1 16.45-3.5z"/><path d="M8.2 7.7c.2-.45.4-.46.7-.47h.55c.18 0 .38.03.55.42l.8 1.9c.1.23.08.42-.05.6l-.55.68c-.16.18-.32.36-.14.68.18.32.8 1.3 1.75 2.1 1.2 1.02 2.2 1.35 2.53 1.5.32.16.5.13.68-.08l.86-1.02c.2-.24.4-.28.68-.17l1.8.86c.27.13.45.2.52.32.07.12.07.7-.16 1.35-.23.65-1.35 1.28-1.88 1.35-.48.06-1.1.09-1.78-.12-.4-.13-.9-.3-1.55-.58-2.73-1.18-4.5-3.94-4.64-4.12-.14-.18-1.1-1.47-1.1-2.8 0-1.33.7-1.98.94-2.4z"/></svg>;
  if(name==='pin') return <svg {...common}><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></svg>;
  if(name==='book') return <svg {...common}><path d="M3 5.5c3.2-1.6 6.2-1.3 9 1v13c-2.8-2.3-5.8-2.6-9-1z"/><path d="M21 5.5c-3.2-1.6-6.2-1.3-9 1v13c2.8-2.3 5.8-2.6 9-1z"/></svg>;
  if(name==='cap') return <svg {...common}><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3.8 2.8 8.2 2.8 12 0v-5M22 9v6"/><circle cx="22" cy="17" r="1"/></svg>;
  if(name==='target') return <svg {...common}><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 10-10M16 3h5v5"/></svg>;
  return <svg {...common}><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>;
}
function Brand({href='#home',className=''}:{href?:string,className?:string}){
  return <a className={`brand ${className}`} href={href} aria-label="Torun's Tuition Point">
    <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 38"><path d="M3 12 24 3l21 9-21 9L3 12Z"/><path d="M11 16v8c8 6 18 6 26 0v-8M45 12v13"/><circle cx="45" cy="28" r="2"/></svg></span>
    <span className="brand-wordmark"><span>Torun's</span> <strong>Tuition Point</strong></span>
  </a>;
}

function App(){const[lang,setLang]=useState<Lang>((localStorage.getItem('language')==='bn'?'bn':'en'));const[theme,setTheme]=useState(localStorage.getItem('ttp-theme')||'dark');const[mobileMenuOpen,setMobileMenuOpen]=useState(false);const t=(s:string)=>lang==='bn'?words[s]||s:s;useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.lang=lang;localStorage.setItem('ttp-theme',theme);localStorage.setItem('language',lang)},[theme,lang]);const switches=<><button className="plain" onClick={()=>setLang(lang==='en'?'bn':'en')}>{lang==='en'?'বাংলা':'English'}</button><button className="plain" aria-label="Toggle theme" onClick={()=>setTheme(theme==='light'?'dark':'light')}>{theme==='light'?'◐':'☀'}</button></>;
if(location.pathname.startsWith('/admin'))return <Admin t={t} switches={switches}/>;
return <>
<header className="site-header">
  <Brand />
  <button type="button" className={`mobile-menu-toggle ${mobileMenuOpen?'is-open':''}`} aria-label={mobileMenuOpen?'Close navigation':'Open navigation'} aria-expanded={mobileMenuOpen} onClick={()=>setMobileMenuOpen(v=>!v)}>
    <span></span><span></span><span></span>
  </button>
  <nav className={mobileMenuOpen?'mobile-nav is-open':'mobile-nav'} aria-label="Main navigation">
    {['Home','About','Classes','Achievements','Contact'].map((s,i)=><a key={s} href={['#home','#about','#classes','#achievements','#contact'][i]} onClick={()=>setMobileMenuOpen(false)}>{t(s)}</a>)}
    <a className="mobile-admin-link" href="/admin" onClick={()=>setMobileMenuOpen(false)}>{t('Admin login')} ↗</a>
  </nav>
  <div className="header-actions">
    {switches}
    <a className="btn admin-nav" href="/admin"><span className="admin-nav-icon">↗</span>{t('Admin login')}</a>
  </div>
</header>
<main className="public">
  <section id="home" className="hero">
    <div className="hero-copy">
      <p className="eyebrow"><span className="eyebrow-line"/> EDUCATION · CUET</p>
      <p className="hero-kicker">{t('Building strong foundations through quality education')}</p>
      <h1><span>Torun's</span><strong>Tuition Point</strong></h1>
      <p className="hero-lead">{t('A dedicated tuition service for school, college and admission preparation.')}</p>
      <div className="hero-teacher"><strong>{t('Afran Islam Torun')}</strong><span>{t('Civil Engineering, CUET')}</span></div>
      <div className="hero-actions">
        <a className="btn" href="#contact" onClick={()=>setMobileMenuOpen(false)}>{t('Book a Class')} <span aria-hidden="true">↗</span></a>
        <a className="btn outline" href="#classes" onClick={()=>setMobileMenuOpen(false)}>{t('View Classes')} <span aria-hidden="true">↓</span></a>
      </div>
      <div className="availability-note"><span className="pulse-dot"/>{t('Available for both online and offline classes.')}</div>
    </div>
    <figure className="hero-portrait">
      <img src="/afran.webp" alt={t('Afran Islam Torun')} />
      <figcaption><span>TEACHER PROFILE</span><strong>{t('Afran Islam Torun')} · CUET</strong></figcaption>
    </figure>
  </section>

  <section id="about" className="content-section about-section">
    <div className="section-heading"><span className="section-number">01</span><div><p className="section-eyebrow">{t('Teacher profile')}</p><h2>{t('Clarity in learning.')} <em>{t('Confidence in progress.')}</em></h2></div></div>
    <div className="about-copy">
      <p>{t('I study Civil Engineering at CUET and am committed to helping students understand Physics, Chemistry and Mathematics through clear, structured learning.')}</p>
      <p>{t('Selected for admission at KUET, MIST and BUTEX.')}</p>
    </div>
  </section>

  <section id="achievements" className="content-section achievements-section">
    <div className="section-heading"><span className="section-number">02</span><div><p className="section-eyebrow">{t('Academic achievements')}</p><h2>{t('Academic milestones.')}<span className="accent-dot">.</span></h2></div></div>
    <div className="achievement-grid">
      {['CUET','KUET','MIST','BUTEX'].map((s,i)=><article key={s} className={`achievement-card ${i===0?'current-achievement':''}`}><span className="achievement-no">0{i+1}</span><h3>{s}</h3><p>{t(i?'Admission selection':'Current institution')}</p>{i===0&&<span className="current-tag">CURRENT</span>}</article>)}
    </div>
  </section>

  <section id="classes" className="content-section classes-section">
    <div className="section-heading"><span className="section-number">03</span><div><p className="section-eyebrow">{t('Class options')}</p><h2>{t('Our Classes')}</h2><p className="section-intro">{t('Structured support for school, college and admission preparation.')}</p></div></div>
    <div className="class-grid">
      {classOptions.map((c,i)=><article key={c} className="class-card"><span className="class-icon"><Icon name={i<2?'book':i<4?'cap':'target'}/></span><strong>{i<2?`${t('Class')} ${t(c)}`:t(c)}</strong><small>{i<2?'Physics · Chemistry · Mathematics':i<4?'Physics':'Admission preparation'}</small></article>)}
    </div>
    <div className="subjects-panel"><div><span className="subject-kicker">SCHOOL</span><h3>Class 9 &amp; Class 10</h3><p>Physics · Chemistry · Mathematics</p></div><div><span className="subject-kicker">COLLEGE</span><h3>HSC 1st &amp; 2nd Year</h3><p>Physics</p></div><div><span className="subject-kicker">ADMISSION</span><h3>Admission Preparation</h3><p>Focused academic guidance</p></div></div>
  </section>

  <section id="contact" className="content-section contact-section">
    <div className="section-heading"><span className="section-number">04</span><div><p className="section-eyebrow">{t('Get in touch')}</p><h2>{t("Let's talk about")} <em>{t('your next step.')}</em></h2><p className="section-intro">{t('Get in touch for tuition information.')}</p></div></div>
    <div className="contact-grid">
      <a className="contact-card" href="tel:+8801631951696"><span className="contact-icon"><Icon name="phone"/></span><span className="contact-copy"><small>{t('Phone')}</small><strong>+880 1631-951696</strong><em>{t('Speak with Afran')}</em></span><span className="contact-arrow">↗</span></a>
      <a className="contact-card" href="https://www.facebook.com/afran.islam.982" target="_blank" rel="noreferrer"><span className="contact-icon facebook-icon"><Icon name="facebook"/></span><span className="contact-copy"><small>{t('Facebook')}</small><strong>{t('Connect on Facebook')}</strong><em>{t('Visit profile')}</em></span><span className="contact-arrow">↗</span></a>
      <a className="contact-card" href="https://wa.me/8801631951696" target="_blank" rel="noreferrer"><span className="contact-icon whatsapp-icon"><Icon name="whatsapp"/></span><span className="contact-copy"><small>{t('WhatsApp')}</small><strong>{t('Send an inquiry')}</strong><em>{t('Message Afran')}</em></span><span className="contact-arrow">↗</span></a>
      <a className="contact-card" href="https://www.google.com/maps/search/?api=1&query=Poshu+Hospital+Road%2C+Gafargaon%2C+Mymensingh%2C+Bangladesh" target="_blank" rel="noreferrer"><span className="contact-icon"><Icon name="pin"/></span><span className="contact-copy"><small>{t('Location')}</small><strong>{t('Poshu Hospital Road')}</strong><em>{t('Gafargaon, Mymensingh')}</em></span><span className="contact-arrow">↗</span></a>
      <div className="contact-card contact-card-static"><span className="contact-icon"><Icon name="monitor"/></span><span className="contact-copy"><small>{t('Study modes')}</small><strong>{t('Online & Offline')}</strong><em>{t('Available for both online and offline classes.')}</em></span></div>
    </div>
  </section>
</main>
<footer className="site-footer"><Brand /><span>{t('Afran Islam Torun')} · +880 1631-951696</span><a href="/admin">{t('Admin login')} ↗</a><span>© {new Date().getFullYear()} Torun's Tuition Point · {t('All rights reserved.')}</span></footer>
</>}
const studentFields=['name','phone','institution','level','subjects','guardian','fee','joined','notes','status'];
const scheduleFields=['day','start_time','student_id','subject','class_name','location','mode','notes'];
const classOptions=['9','10','HSC 1st Year','HSC 2nd Year','Admission'];
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthApplies=(studentRow:Row,monthNumber:number,year:number)=>{if(!studentRow.joined)return true;const joinedYear=Number(String(studentRow.joined).slice(0,4));const joinedMonth=Number(String(studentRow.joined).slice(5,7));return year>joinedYear||(year===joinedYear&&monthNumber>=joinedMonth)};
const formFieldLabels:Record<string,string>={name:'Full Name',phone:'Phone Number',institution:'Institution',level:'Class',subjects:'Subjects',guardian:'Guardian Phone',fee:'Monthly Tuition Fee',joined:'Joining Date',notes:'Notes',status:'Status',day:'Date',start_time:'Start Time',student_id:'Student',subject:'Subject',class_name:'Class',location:'Location',mode:'Mode'};
const scheduleHeaderLabels:Record<string,string>={day:'Date',start_time:'Start Time',name:'Student',class_name:'Class',subject:'Subject',mode:'Mode',status:'Status',Action:'Action'};
function Admin({t,switches}:{t:(s:string)=>string,switches:React.ReactNode}){const[auth,setAuth]=useState(false),[ready,setReady]=useState(false),[page,setPage]=useState('Overview'),[data,setData]=useState<Record<string,Row[]>>({students:[],attendance:[],schedules:[],salary_tracker:[],activity_logs:[],audit_events:[]}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[date,setDate]=useState(today()),[search,setSearch]=useState(''),[filter,setFilter]=useState('All'),[sort,setSort]=useState(false),[period,setPeriod]=useState('Daily'),[editor,setEditor]=useState<{table:string,row:Row}|null>(null),[detail,setDetail]=useState<Row|null>(null),[marks,setMarks]=useState<Record<string,string>>({}),[trash,setTrash]=useState(false),[selected,setSelected]=useState<string[]>([]),[month,setMonth]=useState(today().slice(0,7));const[salaryYear,setSalaryYear]=useState(Number(today().slice(0,4)));
async function check(){if(!db){setReady(true);return}const {data:s}=await db.auth.getSession();if(s.session){const {data:a}=await db.from('admin_users').select('id').eq('id',s.session.user.id).maybeSingle();setAuth(!!a)}else setAuth(false);setReady(true)}
async function load(){if(!db)return;setBusy(true);try{const tables=Object.keys(data);const results=await Promise.all(tables.map(async x=>{const rows:Row[]=[];for(let offset=0;;offset+=500){const r=await db!.from(x).select('*').order('created_at',{ascending:false}).order('id').range(offset,offset+499);if(r.error)throw r.error;rows.push(...(r.data||[]));if((r.data||[]).length<500)break}return rows}));setData(Object.fromEntries(tables.map((x,i)=>[x,results[i]])))}catch(e){setMsg(e instanceof Error?e.message:String(e))}finally{setBusy(false)}}
useEffect(()=>{void check();const sub=db?.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){setAuth(false);setData({students:[],attendance:[],schedules:[],salary_tracker:[],activity_logs:[],audit_events:[]})}});return()=>{sub?.data.subscription.unsubscribe()}},[]);useEffect(()=>{if(auth)void load()},[auth]);useEffect(()=>{setMarks(Object.fromEntries(data.attendance.filter(a=>a.day===date).map(a=>[a.student_id,a.status])))},[date,data.attendance]);
async function mutate(table:string,row:Row){if(!db)return;setBusy(true);const{id,created_at,...values}=row;const res=id?await db.from(table).update(values).eq('id',id):await db.from(table).insert(values);setBusy(false);if(res.error){setMsg(res.error.message);return}setEditor(null);setMsg('Saved');await load()}
async function saveAttendance(){if(!db)return;const rows=Object.entries(marks).filter(([,status])=>status).map(([student_id,status])=>({student_id,status,day:date}));if(!rows.length)return;const r=await db.from('attendance').upsert(rows,{onConflict:'student_id,day'});setMsg(r.error?r.error.message:'Saved');if(!r.error)await load()}async function toggleSalary(studentRow:Row,monthNumber:number){
 if(!db)return;
 const existing=data.salary_tracker.find(r=>r.student_id===studentRow.id&&Number(r.year)===salaryYear&&Number(r.month)===monthNumber);
 const nextStatus=existing?.status==='paid'?'unpaid':'paid';
 const payload={student_id:studentRow.id,year:salaryYear,month:monthNumber,amount:Number(studentRow.fee||0),status:nextStatus,paid_date:nextStatus==='paid'?today():null};
 setBusy(true);
 const result=await db.from('salary_tracker').upsert(payload,{onConflict:'student_id,year,month'});
 setBusy(false);
 if(result.error){setMsg(result.error.message);return}
 setMsg('Saved');
 await load();
}
async function history(op:string){if(!db||!selected.length||!confirm(t('Confirm action?'))||(op==='purge'&&!confirm(t('Permanently delete')+'?')))return;const r=await db.rpc('manage_history',{ids:selected,operation:op});setMsg(r.error?r.error.message:'Saved');setSelected([]);await load()}
function csv(table:string){const rows=data[table];if(!rows.length)return;const keys=Object.keys(rows[0]);const exportHeader=(k:string)=>k==='level'||k==='class_name'?'Class':k;const escape=(v:any)=>'"'+String(v??'').replace(/^[=+@\-]/,"'$&").replaceAll('"','""')+'"';const content=[keys.map(exportHeader).join(','),...rows.map(r=>keys.map(k=>escape(r[k])).join(','))].join('\n');const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download=table+'.csv';a.click();URL.revokeObjectURL(url)}
const displaySnapshot=(value:Row|null)=>{if(!value)return value;const copy={...value};if('level' in copy){copy.Class=copy.level;delete copy.level}if('class_name' in copy){copy.Class=copy.class_name;delete copy.class_name}return copy};const student=(id:string)=>data.students.find(s=>s.id===id)?.name||id;const active=data.students.filter(s=>s.status==='active');const visibleStudents=data.students.filter(s=>(filter==='All'||s.status===filter)&&[s.name,s.phone,s.institution].join(' ').toLowerCase().includes(search.toLowerCase())).sort((a,b)=>sort?a.name.localeCompare(b.name):0);const salaryYearRows=data.salary_tracker.filter(r=>Number(r.year)===salaryYear);
 const paidSalaryRows=salaryYearRows.filter(r=>r.status==='paid');
 const paidMonthCount=paidSalaryRows.length;
 const totalMonthSlots=data.students.reduce((sum,s)=>sum+monthNames.filter((_,i)=>monthApplies(s,i+1,salaryYear)).length,0);
 const unpaidMonthCount=Math.max(0,totalMonthSlots-paidMonthCount);
 const totalCollected=paidSalaryRows.reduce((sum,r)=>sum+Number(r.amount||0),0);
 const attendanceReport=(rows:Row[])=> <div className="stats">{['present','absent','late'].map(s=><div key={s}><small>{t(s)}</small><strong>{rows.filter(r=>r.status===s).length}</strong></div>)}<div><small>{t('Average attendance')}</small><strong>{pct(rows).toFixed(1)}%</strong></div></div>;
if(!ready)return <main className="login">{t('Loading…')}</main>;if(!auth)return <main className="login"><Brand href="/" className="login-brand"/><div className="controls">{switches}</div><h1>{t('Admin login')}</h1>{!db&&<p>{t('Database not configured')}</p>}<form onSubmit={async e=>{e.preventDefault();if(!db)return;const f=new FormData(e.currentTarget);if(String(f.get('username')).trim().toLowerCase()!=='afran'){setMsg('Invalid login');return}const r=await db.auth.signInWithPassword({email:'afran@admin.invalid',password:String(f.get('password'))});if(r.error){setMsg(r.error.message);return}await check()}}><label>{t('Username')}<input name="username" required autoComplete="username"/></label><label>{t('Password')}<input name="password" type="password" required autoComplete="current-password"/></label><button disabled={!db}>{t('Login')}</button></form><p role="status">{t(msg)}</p></main>;
return <div className="admin"><aside><Brand href="/" className="admin-brand"/>{['Overview','Students','Attendance','Schedule','Salary Tracker','History','Settings'].map(p=><button key={p} className={p===page?'selected':'plain'} onClick={()=>{setPage(p);setEditor(null);setDetail(null);setMsg('');setSelected([])}}>{t(p)}</button>)}<button className="plain" onClick={async()=>{await db?.auth.signOut();setAuth(false)}}>{t('Logout')}</button></aside><main className="workspace"><div className="top"><h1>{t(page)}</h1><div className="controls">{switches}</div></div><p role="status">{t(msg)} {busy?t('Loading…'):''}</p>
{page==='Overview'&&<><div className="stats">{[['Total students',data.students.length],['Active students',active.length],['Total classes',data.schedules.length],['Today’s tuitions',data.schedules.filter(s=>s.day===today()).length],['Today’s present',data.attendance.filter(s=>s.day===today()&&s.status==='present').length],['Today’s absent',data.attendance.filter(s=>s.day===today()&&s.status==='absent').length],['Average attendance',pct(data.attendance).toFixed(1)+'%']].map(([k,v])=><div key={k}><small>{t(String(k))}</small><strong>{v}</strong></div>)}</div><h2>{t('Today’s tuitions')}</h2>{data.schedules.filter(s=>s.day===today()).sort((a,b)=>a.start_time.localeCompare(b.start_time)).map(s=><p key={s.id}>{s.start_time.slice(0,5)} · {student(s.student_id)} · {t(s.class_name)} · {t(s.subject)}</p>)}<h2>{t('Overall report')}</h2>{attendanceReport(data.attendance)}</>}
{page==='Students'&&<><div className="controls"><button onClick={()=>setEditor({table:'students',row:{joined:today(),status:'active',level:'9',subjects:[]}})}>{t('Add student')}</button><button className="outline" onClick={()=>csv('students')}>{t('Export CSV')}</button><input placeholder={t('Search')} value={search} onChange={e=>setSearch(e.target.value)}/><select value={filter} onChange={e=>setFilter(e.target.value)}>{['All','active','inactive'].map(s=><option key={s} value={s}>{t(s)}</option>)}</select><button className="outline" onClick={()=>setSort(!sort)}>{t('Sort by name')}</button></div><div className="table-wrap"><table><thead><tr>{['name','phone','Class','status','Attendance','Action'].map(s=><th key={s}>{t(s)}</th>)}</tr></thead><tbody>{visibleStudents.map(s=><tr key={s.id}><td>{s.name}</td><td>{s.phone}</td><td>{t(s.level)}</td><td>{t(s.status)}</td><td>{pct(data.attendance.filter(a=>a.student_id===s.id)).toFixed(1)}%</td><td><button className="plain" onClick={()=>setDetail(s)}>{t('Details')}</button><button className="plain" onClick={()=>setEditor({table:'students',row:{...s}})}>{t('Edit')}</button></td></tr>)}</tbody></table>{!visibleStudents.length&&<p>{t('No records')}</p>}</div></>}
{page==='Attendance'&&<><div className="controls"><input type="date" value={date} onChange={e=>setDate(e.target.value)}/><button onClick={saveAttendance}>{t('Save')}</button><button className="outline" onClick={()=>csv('attendance')}>{t('Export CSV')}</button><button className="outline" onClick={()=>setMarks(m=>({...m,...Object.fromEntries(active.map(s=>[s.id,'present']))}))}>{t('present')} · {t('All')}</button></div>{data.students.filter(s=>s.status==='active'||marks[s.id]).map(s=><div className="attendance-row" key={s.id}><strong>{s.name}</strong><div className="controls">{['present','absent','late'].map(a=><button key={a} className={marks[s.id]===a?'selected':'outline'} onClick={()=>setMarks(m=>({...m,[s.id]:a}))}>{t(a)}</button>)}</div></div>)}<h2>{t('Monthly report')}</h2><input type="month" value={month} onChange={e=>setMonth(e.target.value)}/>{attendanceReport(data.attendance.filter(a=>a.day.startsWith(month)))}<div className="table-wrap"><table><thead><tr><th>{t('name')}</th><th>{t('Average attendance')}</th></tr></thead><tbody>{data.students.map(s=><tr key={s.id}><td>{s.name}</td><td>{pct(data.attendance.filter(a=>a.student_id===s.id&&a.day.startsWith(month))).toFixed(1)}%</td></tr>)}</tbody></table></div><h2>{t('Overall report')}</h2>{attendanceReport(data.attendance)}</>}
{page==='Schedule'&&<><div className="controls"><button onClick={()=>setEditor({table:'schedules',row:{day:date,mode:'offline',class_name:'9'}})}>{t('Add schedule')}</button><button className="outline" onClick={()=>csv('schedules')}>{t('Export CSV')}</button><input type="date" value={date} onChange={e=>setDate(e.target.value)}/><select value={period} onChange={e=>setPeriod(e.target.value)}>{['Daily','Weekly','Monthly'].map(s=><option key={s} value={s}>{t(s)}</option>)}</select></div>{period==='Monthly'&&<div className="calendar">{Array.from({length:new Date(Number(date.slice(0,4)),Number(date.slice(5,7)),0).getDate()},(_,i)=>{const d=date.slice(0,7)+'-'+String(i+1).padStart(2,'0');return <button className="outline" key={d} onClick={()=>{setDate(d);setPeriod('Daily')}}>{i+1}<small>{data.schedules.filter(s=>s.day===d).length}</small></button>})}</div>}<div className="table-wrap"><table><thead><tr>{['day','start_time','name','class_name','subject','mode','status','Action'].map(s=><th key={s}>{t(scheduleHeaderLabels[s]||s)}</th>)}</tr></thead><tbody>{data.schedules.filter(s=>period==='Daily'?s.day===date:period==='Monthly'?s.day.startsWith(date.slice(0,7)):s.day>=date&&((Date.parse(s.day)-Date.parse(date))/86400000)<7).sort((a,b)=>(a.day+a.start_time).localeCompare(b.day+b.start_time)).map(s=><tr key={s.id}><td>{s.day}</td><td>{s.start_time.slice(0,5)}</td><td>{student(s.student_id)}</td><td>{t(s.class_name)}</td><td>{t(s.subject)}</td><td>{t(s.mode)}</td><td>{t(Date.parse(s.day+'T'+s.start_time+'+06:00')<Date.now()?'Started':'Upcoming')}</td><td><button className="plain" onClick={()=>setEditor({table:'schedules',row:{...s}})}>{t('Edit')}</button><button className="plain" onClick={async()=>{if(confirm(t('Confirm action?'))){const r=await db!.from('schedules').delete().eq('id',s.id);setMsg(r.error?r.error.message:'Saved');await load()}}}>{t('Delete')}</button></td></tr>)}</tbody></table></div></>}
{page==='Salary Tracker'&&<>
 <div className="salary-toolbar">
  <label>{t('Year')}<input type="number" min="2020" max="2100" value={salaryYear} onChange={e=>setSalaryYear(Number(e.target.value)||Number(today().slice(0,4)))}/></label>
  <button className="outline" onClick={()=>csv('salary_tracker')}>{t('Export CSV')}</button>
 </div>
 <div className="stats salary-summary">
  <div><small>{t('Paid Months')}</small><strong>{paidMonthCount}</strong></div>
  <div><small>{t('Unpaid Months')}</small><strong>{unpaidMonthCount}</strong></div>
  <div><small>{t('Total Collected')}</small><strong>৳{totalCollected.toLocaleString('en-BD')}</strong></div>
 </div>
 <div className="salary-list">
  {data.students.map(s=>{
   const entries=data.salary_tracker.filter(r=>r.student_id===s.id&&Number(r.year)===salaryYear);
   const paidForStudent=entries.filter(r=>r.status==='paid').length;
   const applicableMonths=monthNames.filter((_,i)=>monthApplies(s,i+1,salaryYear)).length;
   return <article className="salary-student" key={s.id}>
    <div className="salary-student-head">
     <div><h3>{s.name}</h3><p>{t(s.level)} · {t('Monthly Fee')}: ৳{Number(s.fee||0).toLocaleString('en-BD')}</p></div>
     <span className="salary-progress">{paidForStudent}/{applicableMonths} {t('Paid Months')}</span>
    </div>
    <div className="salary-month-grid">
     {monthNames.map((monthLabel,index)=>{
      const record=entries.find(r=>Number(r.month)===index+1);
      const isApplicable=monthApplies(s,index+1,salaryYear);
      const isPaid=record?.status==='paid';
      return <button type="button" key={monthLabel} className={`salary-month ${!isApplicable?'not-applicable':isPaid?'paid':'unpaid'}`} onClick={()=>void toggleSalary(s,index+1)} disabled={busy||!isApplicable} aria-pressed={isPaid} title={`${t(monthLabel)} · ${t(!isApplicable?'Not started':isPaid?'Paid':'Unpaid')}`}>
       <span>{t(monthLabel)}</span><strong>{t(!isApplicable?'Not started':isPaid?'Paid':'Unpaid')}</strong>
       {isApplicable&&isPaid&&record?.paid_date&&<small>{record.paid_date}</small>}
      </button>;
     })}
    </div>
   </article>;
  })}
  {!data.students.length&&<p>{t('No records')}</p>}
 </div>
</>}
{page==='History'&&<><div className="controls"><button className="outline" onClick={()=>{setTrash(!trash);setSelected([])}}>{t(trash?'History':'Trash')}</button><button disabled={!selected.length} onClick={()=>history(trash?'restore':'trash')}>{t(trash?'Restore':'Delete')}</button>{trash&&<button disabled={!selected.length} onClick={()=>history('purge')}>{t('Permanently delete')}</button>}</div>{data.activity_logs.filter(r=>Boolean(r.trashed_at)===trash).map(r=><details key={r.id}><summary><input type="checkbox" checked={selected.includes(r.id)} onChange={e=>setSelected(v=>e.target.checked?[...v,r.id]:v.filter(x=>x!==r.id))}/> {t(r.entity)} · {t(r.action)} · {r.current?.name||r.previous?.name||student(r.current?.student_id||r.previous?.student_id||'')} · {new Date(r.created_at).toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})}</summary><p>{t('Previous')}</p><pre>{JSON.stringify(displaySnapshot(r.previous),null,2)}</pre><p>{t('New')}</p><pre>{JSON.stringify(displaySnapshot(r.current),null,2)}</pre></details>)}<h2>{t('Audit trail')}</h2>{data.audit_events.map(r=><p key={r.id}>{t(r.action)} · {r.record_id} · {new Date(r.created_at).toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})}</p>)}</>}
{page==='Settings'&&<form onSubmit={async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const r=await db!.auth.updateUser({password:String(f.get('password'))});setMsg(r.error?r.error.message:'Saved')}}><h2>{t('Change password')}</h2><label>{t('New password')}<input type="password" name="password" minLength={10} required autoComplete="new-password"/></label><button>{t('Save')}</button></form>}
{editor&&<div className="overlay"><form className="modal" onSubmit={e=>{e.preventDefault();const r={...editor.row};if(editor.table==='students'&&!r.subjects?.length){setMsg('Select');return}if(r.fee==='')r.fee=null;void mutate(editor.table,r)}}><h2>{t(editor.row.id?'Edit':editor.table==='students'?'Add student':'Add schedule')}</h2>{(editor.table==='students'?studentFields:scheduleFields).map(k=>{const v=editor.row[k]??'';const update=(value:any)=>setEditor(old=>old?{...old,row:{...old.row,[k]:value}}:null);const opts:Record<string,string[]>={level:classOptions,class_name:classOptions,status:['active','inactive'],mode:['online','offline'],subject:['Physics','Chemistry','Mathematics']};return <label key={k}>{t(formFieldLabels[k]||k)}{k==='subjects'?<div className="controls">{['Physics','Chemistry','Mathematics'].map(s=><label key={s}><input type="checkbox" checked={Array.isArray(v)&&v.includes(s)} onChange={e=>update(e.target.checked?[...(v||[]),s]:(v||[]).filter((x:string)=>x!==s))}/>{t(s)}</label>)}</div>:k==='student_id'?<select required value={v} onChange={e=>update(e.target.value)}><option value="">{t('Select')}</option>{data.students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select>:opts[k]?<select required value={v} onChange={e=>update(e.target.value)}><option value="">{t('Select')}</option>{[...opts[k],...(v&&!opts[k].includes(v)?[v]:[])].map(s=><option key={s} value={s}>{t(s)}</option>)}</select>:k==='notes'?<textarea value={v} onChange={e=>update(e.target.value)}/>:<input required={!['guardian','fee','notes','location'].includes(k)} type={['day','joined'].includes(k)?'date':k.endsWith('_time')?'time':k==='fee'?'number':k==='phone'||k==='guardian'?'tel':'text'} min={k==='fee'?0:undefined} step={k==='fee'?'0.01':undefined} value={v} onChange={e=>update(e.target.value)}/>}</label>})}<p role="status">{t(msg)}</p><div className="controls"><button disabled={busy}>{t('Save')}</button><button type="button" className="outline" onClick={()=>setEditor(null)}>{t('Cancel')}</button></div></form></div>}
{detail&&<div className="overlay"><div className="modal"><h2>{detail.name}</h2>{studentFields.map(k=><p key={k}><strong>{t(formFieldLabels[k]||k)}:</strong> {Array.isArray(detail[k])?detail[k].map(t).join(', '):t(String(detail[k]??''))}</p>)}{attendanceReport(data.attendance.filter(a=>a.student_id===detail.id))}<h3>{t('Attendance')}</h3>{data.attendance.filter(a=>a.student_id===detail.id).map(a=><p key={a.id}>{a.day} · {t(a.status)}</p>)}<h3>{t('History')}</h3>{data.activity_logs.filter(a=>!a.trashed_at&&(a.record_id===detail.id||a.current?.student_id===detail.id||a.previous?.student_id===detail.id)).map(a=><p key={a.id}>{t(a.action)} · {t(a.entity)} · {new Date(a.created_at).toLocaleString('en-GB',{timeZone:'Asia/Dhaka'})}</p>)}<button onClick={()=>setDetail(null)}>{t('Cancel')}</button></div></div>}
</main></div>}
createRoot(document.getElementById('root')!).render(<App/>);