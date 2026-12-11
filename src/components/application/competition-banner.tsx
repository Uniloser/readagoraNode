"use client";

import Link from 'next/link';
import {useApplication,useResource} from './provider';
import './competition-banner.css';

export function CompetitionBanner({onDismiss}:{onDismiss:()=>void}) {
 const {api}=useApplication();
 const resource=useResource(()=>api('/events/who-owns-readagora'),[]);
 const event=resource.data;
 const amount=Number(event?.prize_amount);
 const currency=String(event?.prize_currency||'').toUpperCase();
 const prize=Number.isFinite(amount)&&amount>0&&currency
  ?currency==='ZMW'?`K${amount.toLocaleString()}`:`${amount.toLocaleString()} ${currency}`
  :null;
 const href='/events/who-owns-readagora';
 return <section className="flag-competition" aria-labelledby="flag-competition-title">
  <div className="flag-competition-copy">
   <p className="flag-competition-eyebrow">ReadAgora <span>/ Community competition</span></p>
   <h2 id="flag-competition-title">Who owns<br/>ReadAgora?</h2>
   <p className="flag-competition-tagline">Your story. Their votes. One winner.</p>
   {prize?<p className="flag-competition-prize"><span>The winning prize</span><strong>{prize}</strong></p>:event?.prizes?<p className="flag-competition-prize-description">{event.prizes}</p>:null}
   <div className="flag-competition-actions">
    <Link href={href} className="flag-competition-primary">Enter your story <span aria-hidden="true">→</span></Link>
    <Link href="/voting" className="flag-competition-secondary">Explore &amp; vote</Link>
   </div>
  </div>
  <svg className="flag-competition-art" viewBox="0 0 440 400" aria-hidden="true" focusable="false">
   <defs><pattern id="competition-halftone" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.4" fill="#20251d"/></pattern><clipPath id="competition-flag-clip"><path d="M115 94C210 45 269 137 410 83L379 268C263 310 217 220 85 272Z"/></clipPath></defs>
   <circle cx="202" cy="155" r="132" fill="#e77b2c"/>
   <path d="M115 94C210 45 269 137 410 83L379 268C263 310 217 220 85 272Z" fill="#aab581"/>
   <g clipPath="url(#competition-flag-clip)"><path d="M335 66H430V177L335 137Z" fill="url(#competition-halftone)"/></g>
   <path d="M115 82L57 397" stroke="#20251d" strokeWidth="12"/>
   <path d="M104 75L128 79L124 101L100 97Z" fill="#20251d"/>
   <text x="191" y="215" fill="#20251d" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="78" transform="rotate(8 220 185)">RA</text>
  </svg>
  <button className="flag-competition-dismiss" onClick={onDismiss} aria-label="Dismiss competition announcement">×</button>
 </section>;
}
