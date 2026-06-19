import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AccountService } from '../../../services/account';
import { ToastComponent } from '../toast/toast';
import { HasRoleDirective } from '../../../directives/has-role.directive';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ToastComponent, HasRoleDirective],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class LayoutComponent implements OnInit {

  sections: Record<string, boolean> = {
    location:     true,
    catalog:      true,
    members:      true,
    circulation:  true,
    acquisitions: true,
    inventory:    true,
    reports:      true,
    system:       true,
  };

  mobileSidebarOpen: boolean = false;

  toggle(section: string) {
    this.sections[section] = !this.sections[section];
  }

  toggleSidebar() {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
  }

  closeSidebar() {
    this.mobileSidebarOpen = false;
  }

  constructor(public accountService: AccountService, private router: Router) {
    // Automatically close sidebar on navigation
    this.router.events.subscribe(() => {
      this.closeSidebar();
    });
  }

  ngOnInit() {
    // Attempt to refresh session to pick up any role changes
    if (this.accountService.isLoggedIn()) {
      this.accountService.refreshSession().subscribe({
        error: () => {} // Silently fail — use cached roles
      });
    }
  }

  get userEmail(): string { return this.accountService.getEmail(); }
  get userRole(): string { return this.accountService.getDisplayRole(); }

  logout() {
    this.accountService.logout();
    this.router.navigate(['/login']);
  }
}