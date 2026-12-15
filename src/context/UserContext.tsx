import type { User } from '@app/hooks/useUser';
import { useUser } from '@app/hooks/useUser';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';

interface UserContextProps {
  initialUser?: User;
  children?: React.ReactNode;
}

/**
 * This UserContext serves the purpose of making sure the user is logged in
 * for the whole visit. The server only sends pages that need a user to
 * someone who is signed in, so this covers a session that ends while the
 * app is open.
 */
export const UserContext = ({ initialUser, children }: UserContextProps) => {
  const { user, error, revalidate } = useUser({ initialData: initialUser });
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const routing = useRef(false);

  useEffect(() => {
    revalidate();
  }, [pathname, revalidate]);

  useEffect(() => {
    if (pathname.match(/(setup|login|resetpassword)/)) {
      routing.current = false;
      return;
    }

    if ((!user || error) && !routing.current) {
      routing.current = true;
      navigate({ to: '/login', replace: true });
    }
  }, [navigate, pathname, user, error]);

  return <>{children}</>;
};
