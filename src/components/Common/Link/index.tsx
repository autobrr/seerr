import type { RouterUrl } from '@app/hooks/useAppRouter';
import { parseUrlTarget } from '@app/hooks/useAppRouter';
import { Link as TanStackLink } from '@tanstack/react-router';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';

export interface AppLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'href'
> {
  href: RouterUrl;
  as?: string;
  replace?: boolean;
  children?: ReactNode;
}

export type LinkProps = AppLinkProps;

const EXTERNAL_RE = /^(https?:\/\/|mailto:|tel:)/;

const Link = forwardRef<HTMLAnchorElement, AppLinkProps>(
  ({ href, as, replace, children, ...rest }, ref) => {
    const resolvedHref = as ?? href;

    if (typeof resolvedHref === 'string' && EXTERNAL_RE.test(resolvedHref)) {
      return (
        <a ref={ref} href={resolvedHref} {...rest}>
          {children}
        </a>
      );
    }

    const target = parseUrlTarget(resolvedHref, '/');

    return (
      <TanStackLink
        ref={ref}
        to={target.to}
        search={target.search as never}
        hash={target.hash}
        replace={replace}
        {...(rest as Record<string, unknown>)}
      >
        {children}
      </TanStackLink>
    );
  }
);

Link.displayName = 'Link';

export default Link;
