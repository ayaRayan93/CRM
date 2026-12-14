import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../Core/services/auth.service';
import { LoginRequest } from '../../../Core/models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card">
        <div class="text-center mb-4">
          <i class="bi bi-people-fill text-primary" style="font-size: 3rem;"></i>
          <h3 class="mt-2 fw-bold">CRM System</h3>
          <p class="text-muted">نظام إدارة علاقات العملاء</p>
        </div>

        <form (ngSubmit)="onSubmit()">
          <div class="mb-3">
            <label class="form-label">البريد الإلكتروني</label>
            <input
              type="email"
              class="form-control form-control-lg"
              [(ngModel)]="email"
              name="email"
              placeholder="admin@crm.local"
              required
            />
          </div>

          <div class="mb-4">
            <label class="form-label">كلمة المرور</label>
            <input
              type="password"
              class="form-control form-control-lg"
              [(ngModel)]="password"
              name="password"
              placeholder="••••••••"
              required
            />
          </div>

          @if (error()) {
            <div class="alert alert-danger py-2">{{ error() }}</div>
          }

          <button
            type="submit"
            class="btn btn-primary btn-lg w-100"
            [disabled]="loading()"
          >
            @if (loading()) {
              <span class="spinner-border spinner-border-sm me-2"></span>
            }
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: 'Segoe UI', Tahoma, sans-serif;
    }
    .login-card {
      background: white;
      padding: 2.5rem;
      border-radius: 1rem;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      width: 100%;
      max-width: 420px;
    }
.form-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}
.form-control {
  width: 100%;
}
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal<string | null>(null);

  onSubmit() {
    if (!this.email || !this.password) {
      this.error.set('يرجى ملء جميع الحقول');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const req: LoginRequest = { email: this.email, password: this.password };

    this.auth.login(req).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err: any) => {
        this.loading.set(false);
        this.error.set(err.error?.message ?? 'فشل تسجيل الدخول');
      }
    });
  }
}
