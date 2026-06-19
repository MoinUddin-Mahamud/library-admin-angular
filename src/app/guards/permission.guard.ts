import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AccountService } from '../services/account';

function getRequiredPermission(route: ActivatedRouteSnapshot): string | null {
  const parts: string[] = [];
  let curr: ActivatedRouteSnapshot | null = route;
  while (curr) {
    if (curr.routeConfig?.path) {
      parts.unshift(curr.routeConfig.path);
    }
    curr = curr.parent;
  }
  const fullPath = parts.join('/').toLowerCase();

  let resource = '';
  let action = 'View';

  if (fullPath.includes('item-categories')) {
    resource = 'ItemCategory';
  } else if (fullPath.includes('sub-categories')) {
    resource = 'SubCategory';
  } else if (fullPath.includes('authors')) {
    resource = 'Author';
  } else if (fullPath.includes('publishers')) {
    resource = 'Publisher';
  } else if (fullPath.includes('book-editions')) {
    resource = 'BookEdition';
  } else if (fullPath.includes('books')) {
    resource = 'Book';
  } else if (fullPath.includes('membership-types')) {
    resource = 'MembershipType';
  } else if (fullPath.includes('fine-rules')) {
    resource = 'FineRule';
  } else if (fullPath.includes('members')) {
    resource = 'Member';
  } else if (fullPath.includes('circulation')) {
    resource = 'Circulation';
  } else if (fullPath.includes('reservations')) {
    resource = 'Reservation';
  } else if (fullPath.includes('payments')) {
    resource = 'Payment';
  } else if (fullPath.includes('physical-copies')) {
    resource = 'PhysicalCopy';
  } else if (fullPath.includes('purchase-orders') || fullPath.includes('grn') || fullPath.includes('suppliers')) {
    resource = 'Procurement';
  } else if (fullPath.includes('role-manager')) {
    resource = 'Role';
    action = 'Manage';
  } else if (fullPath.includes('dashboard')) {
    resource = 'Dashboard';
  }

  if (!resource) return null;

  if (fullPath.includes('/add') || fullPath.includes('/create')) {
    action = resource === 'Circulation' ? 'Approve' : (resource === 'Procurement' ? 'Receive' : 'Create');
  } else if (fullPath.includes('/edit')) {
    action = 'Edit';
  } else if (fullPath.includes('/delete')) {
    action = 'Delete';
  } else if (fullPath.includes('/approve')) {
    action = 'Approve';
  } else if (fullPath.includes('/reject')) {
    action = 'Reject';
  } else if (fullPath.includes('/return')) {
    action = 'Return';
  } else if (fullPath.includes('/cancel')) {
    action = 'Cancel';
  } else if (fullPath.includes('/record')) {
    action = 'Record';
  } else if (fullPath.includes('/shelve')) {
    action = 'Shelve';
  } else if (fullPath.includes('/receive')) {
    action = 'Receive';
  } else if (fullPath.includes('/manage')) {
    action = 'Manage';
  }

  return `${resource}.${action}`;
}

export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const accountService = inject(AccountService);
  const router = inject(Router);

  if (!accountService.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  const userRoles = accountService.getRoles();

  // 1. Admin always has full access
  if (userRoles.includes('Admin')) {
    return true;
  }

  // Check role-based access
  const requiredRoles = route.data['roles'] as string[] | undefined;
  if (requiredRoles && requiredRoles.length > 0) {
    // 2. Direct match on standard roles
    let hasAccess = requiredRoles.some(role => userRoles.includes(role));

    // 3. Fallback to dynamic permissions cache check
    if (!hasAccess && userRoles.length > 0) {
      const cacheStr = localStorage.getItem('role_permissions_cache');
      if (cacheStr) {
        try {
          const cache = JSON.parse(cacheStr);
          const requiredPermission = getRequiredPermission(route);
          if (requiredPermission) {
            hasAccess = userRoles.some(role => {
              const perms = cache[role] || [];
              return perms.includes(requiredPermission);
            });
          }
        } catch {}
      }
    }

    if (!hasAccess) {
      router.navigate(['/admin/access-denied']);
      return false;
    }
  }

  // Check permission-based access (legacy support)
  const required = route.data['permission'] as string | undefined;
  if (required && !accountService.hasPermission(required)) {
    router.navigate(['/admin/access-denied']);
    return false;
  }

  return true;
};
