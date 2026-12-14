import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../Core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-container">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="brand">
          <i class="bi bi-people-fill"></i>
          <span>CRM</span>
        </div>

        <nav class="nav-menu">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <i class="bi bi-speedometer2"></i>
            <span>لوحة القيادة</span>
          </a>
          <a routerLink="/accounts" routerLinkActive="active" class="nav-item">
            <i class="bi bi-building"></i>
            <span>الحسابات</span>
          </a>
          <a routerLink="/leads" routerLinkActive="active" class="nav-item">
            <i class="bi bi-person-plus"></i>
            <span>العملاء المحتملون</span>
          </a>
          <a routerLink="/opportunities" routerLinkActive="active" class="nav-item">
            <i class="bi bi-graph-up-arrow"></i>
            <span>الفرص</span>
          </a>
          <a routerLink="/tickets" routerLinkActive="active" class="nav-item">
            <i class="bi bi-ticket-detailed"></i>
            <span>التذاكر</span>
          </a>
        </nav>
      </aside>

      <!-- Main content -->
      <div class="main-content">
        <header class="topbar">
          <div class="user-info">
            <i class="bi bi-person-circle"></i>
            <div>
              <div class="fw-bold">{{ currentUser()?.fullName }}</div>
              <small class="text-muted">{{ currentUser()?.role }}</small>
            </div>
          </div>
          <button class="btn btn-outline-danger btn-sm" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i> خروج
          </button>
        </header>

        <main class="content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      min-height: 100vh;
      direction: rtl;
      font-family: 'Segoe UI', Tahoma, sans-serif;
      background: #f5f7fa;
    }
    .sidebar {
      width: 260px;
      background: #1e293b;
      color: white;
      padding: 1.5rem 1rem;
      display: flex;
      flex-direction: column;
    }
    .brand {
      font-size: 1.5rem;
      font-weight: bold;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0 0.75rem 1.5rem;
      border-bottom: 1px solid #334155;
      margin-bottom: 1rem;
    }
    .brand i { color: #60a5fa; }
    .nav-menu { display: flex; flex-direction: column; gap: 0.25rem; }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      color: #cbd5e1;
      text-decoration: none;
      transition: all 0.2s;
    }
    .nav-item:hover { background: #334155; color: white; }
    .nav-item.active { background: #3b82f6; color: white; }

    .main-content { flex: 1; display: flex; flex-direction: column; }
    .topbar {
      background: white;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .user-info { display: flex; align-items: center; gap: 0.75rem; }
    .user-info i { font-size: 2rem; color: #64748b; }
    .content { padding: 2rem; flex: 1; }
  `]
})
export class MainLayoutComponent {
  private auth = inject(AuthService);
  currentUser = this.auth.currentUser;

  logout() {
    this.auth.logout();
  }
}
