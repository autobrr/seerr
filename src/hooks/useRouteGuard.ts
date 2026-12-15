import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import type { Permission, PermissionCheckOptions } from './useUser';
import { useUser } from './useUser';

const useRouteGuard = (
  permission: Permission | Permission[],
  options?: PermissionCheckOptions
): void => {
  const navigate = useNavigate();
  const { user, hasPermission } = useUser();

  useEffect(() => {
    if (user && !hasPermission(permission, options)) {
      navigate({ to: '/' });
    }
  }, [user, permission, navigate, hasPermission, options]);
};

export default useRouteGuard;
