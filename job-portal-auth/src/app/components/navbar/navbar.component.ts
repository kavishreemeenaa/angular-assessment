import { Component, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  isAuthenticated = computed(() => this.authService.isAuthenticated());
  tokenExpiryTime = signal<number | null>(null);
  mobileMenuOpen = signal(false);

  constructor(private authService: AuthService) {
    if (typeof window !== 'undefined') {
      setInterval(() => {
        this.tokenExpiryTime.set(this.authService.getTokenExpiryTime());
      }, 1000);
    }
  }

  logout(): void {
    this.authService.logout();
    this.mobileMenuOpen.set(false);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  formatTime(seconds: number | null): string {
    if (seconds === null) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
