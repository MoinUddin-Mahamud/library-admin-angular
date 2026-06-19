import { Directive, Input, TemplateRef, ViewContainerRef, OnInit, OnDestroy } from '@angular/core';
import { AccountService } from '../services/account';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective implements OnInit, OnDestroy {
  private requiredRoles: string[] = [];
  private isVisible = false;

  @Input()
  set appHasRole(roles: string | string[]) {
    this.requiredRoles = Array.isArray(roles) ? roles : [roles];
    this.updateView();
  }

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private accountService: AccountService
  ) {}

  ngOnInit() {
    this.updateView();
  }

  ngOnDestroy() {}

  private updateView() {
    const userRoles = this.accountService.getRoles();
    let hasAccess = this.requiredRoles.length === 0
      || this.requiredRoles.some(role => userRoles.includes(role));

    // 1. Fallback to dynamic permissions cache check
    if (!hasAccess && userRoles.length > 0) {
      const cacheStr = localStorage.getItem('role_permissions_cache');
      if (cacheStr) {
        try {
          const cache = JSON.parse(cacheStr);
          const requiredPerms = this.getRequiredPermsForRoles(this.requiredRoles);
          hasAccess = userRoles.some(role => {
            const perms = cache[role] || [];
            return requiredPerms.some(p => perms.includes(p));
          });
        } catch {}
      }
    }



    if (hasAccess && !this.isVisible) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isVisible = true;
    } else if (!hasAccess && this.isVisible) {
      this.viewContainer.clear();
      this.isVisible = false;
    }
  }

  private getRequiredPermsForRoles(roles: string[]): string[] {
    if (roles.includes('Staff')) {
      return ['Book.View', 'Circulation.View', 'PhysicalCopy.View'];
    }
    if (roles.includes('Librarian')) {
      return ['Procurement.View', 'Member.View'];
    }
    return ['Role.Manage'];
  }
}
