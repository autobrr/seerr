import { Link as RouterLink } from '@tanstack/react-router';
import type { AnchorHTMLAttributes } from 'react';
import { forwardRef } from 'react';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** A path in the app, with an optional query string, or an external URL. */
  href: string;
  replace?: boolean;
}

const EXTERNAL_RE = /^(https?:\/\/|mailto:|tel:)/;

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ href, replace, children, ...rest }, ref) => {
    if (EXTERNAL_RE.test(href)) {
      return (
        <a ref={ref} href={href} {...rest}>
          {children}
        </a>
      );
    }

    const url = new URL(href, window.location.origin);

    return (
      <RouterLink
        ref={ref}
        to={url.pathname}
        search={Object.fromEntries(url.searchParams)}
        hash={url.hash.slice(1) || undefined}
        replace={replace}
        {...rest}
      >
        {children}
      </RouterLink>
    );
  }
);

Link.displayName = 'Link';

export default Link;
