import '@fontsource-variable/sora';
import '@/styles/app.css';
import type { ReactNode } from 'react';
import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteError } from 'react-router';
import { ContentProvider } from '@/lib/content';

const theme = "try{var t=localStorage.getItem('look');if(t)document.documentElement.dataset.theme=t}catch(e){}";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/icon.svg" />
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        <Meta /><Links />
      </head>
      <body>{children}<ScrollRestoration /><Scripts /></body>
    </html>
  );
}
export default function Root() { return <ContentProvider><Outlet /></ContentProvider>; }
export function HydrateFallback() { return <p className="wrap py-32 text-muted">Opening the page…</p>; }
export function ErrorBoundary() {
  const e = useRouteError(), lost = isRouteErrorResponse(e) && e.status === 404;
  return (
    <main className="wrap grid min-h-svh content-center gap-6">
      <h1>{lost ? "This page doesn't exist" : 'This page could not open'}</h1>
      <p className="text-muted">{lost ? 'The link may be old or mistyped.' : 'Reload the page to try again.'}</p>
      <p><a className="btn" href="/">Go to the home page</a></p>
    </main>
  );
}
