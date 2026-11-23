import Link from 'next/link';

// Internal routes (href starts with "/", including "/#section") use next/link so hash links work
// from any page; everything else is a plain anchor.
export default function NavLink({ href, ...props }) {
  return href.startsWith('/') ? <Link href={href} {...props} /> : <a href={href} {...props} />;
}
