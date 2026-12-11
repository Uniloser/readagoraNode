"use client";

import { Suspense, type ReactNode } from 'react';
import { ApplicationProvider } from './provider';
import { ApplicationShell } from './shell';

function LoadingPage() {
  return <main className="workspace route-loading page-loading" role="status" aria-label="Loading page">
    <div className="page-loading-orbit" aria-hidden="true"><i/><i/><i/><b>RA</b></div>
    <span className="page-loading-wordmark">READAGORA <i> / </i> IN MOTION</span>
    <h1>Turning the page<span aria-hidden="true">.</span></h1>
    <p>One moment. Your next read is on its way.</p>
    <div className="page-loading-progress" aria-hidden="true"><i/></div>
  </main>;
}

export function ApplicationFrame({ children }: { children: ReactNode }) {
  return <ApplicationProvider><Suspense fallback={<LoadingPage />}><ApplicationShell>{children}</ApplicationShell></Suspense></ApplicationProvider>;
}
