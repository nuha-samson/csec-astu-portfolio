import { FcGoogle } from 'react-icons/fc';
import { Link } from 'react-router';
import { Logo } from '@/components/layout/Logo';
import { ThemeButton } from '@/components/layout/ThemeButton';
import { Rise, Sky } from '@/components/shared/PageHead';

export const meta = () => [{ title: 'Sign in | CSEC ASTU' }, { name: 'robots', content: 'noindex' }];
/** Design only: the button opens the admin. Google sign-in is connected later. */
export default function Login() {
  return (
    <main className="relative grid min-h-svh overflow-hidden">
      <Sky shape="home" active={140} />
      <div className="wrap relative flex min-h-svh flex-col">
        <div className="flex h-19 items-center justify-between"><Link to="/" aria-label="CSEC ASTU, home"><Logo className="w-12" /></Link><ThemeButton /></div>
        <div className="w-full max-w-md pt-8 pb-[min(31rem,108vw)] nav:my-auto nav:pt-6 nav:pb-28"><h1 className="rise"><Rise text="Club admin" /></h1><p className="mt-5 text-muted">Sign in with the Google account your club approved.</p>
          <Link to="/admin" className="mt-9 flex min-h-14 w-full items-center justify-center gap-3 border border-muted/60 bg-white font-medium text-[#0a1530] hover:border-ink"><FcGoogle aria-hidden className="size-6" />Continue with Google</Link>
          <p className="mt-5 text-[.95rem] text-muted">Sign-in is not connected yet, so this button opens the admin directly.</p><Link to="/" className="link mt-7 inline-block">Back to the website</Link></div>
      </div>
    </main>
  );
}
