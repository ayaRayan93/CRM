import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../Core/services/account.service';
import { Account } from '../../Core/models/account.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <h2 class="mb-4 fw-bold">لوحة القيادة</h2>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon bg-primary">
            <i class="bi bi-building"></i>
          </div>
          <div>
            <div class="stat-value">{{ accounts().length }}</div>
            <div class="stat-label">إجمالي الحسابات</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon bg-success">
            <i class="bi bi-check-circle"></i>
          </div>
          <div>
            <div class="stat-value">{{ activeCount() }}</div>
            <div class="stat-label">حسابات نشطة</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon bg-warning">
            <i class="bi bi-graph-up"></i>
          </div>
          <div>
            <div class="stat-value">{{ prospectCount() }}</div>
            <div class="stat-label">عملاء محتملون</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon bg-info">
            <i class="bi bi-cash-coin"></i>
          </div>
          <div>
            <div class="stat-value">{{ totalRevenue() | number:'1.0-0' }} ج.م</div>
            <div class="stat-label">إجمالي الإيرادات</div>
          </div>
        </div>
      </div>

      <div class="card mt-4">
        <div class="card-body">
          <h5 class="card-title">آخر الحسابات المضافة</h5>
          <table class="table table-hover">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>المدينة</th>
                <th>الحالة</th>
                <th>تاريخ الإضافة</th>
              </tr>
            </thead>
            <tbody>
              @for (acc of recentAccounts(); track acc.accountID) {
                <tr>
                  <td>{{ acc.accountName }}</td>
                  <td>{{ acc.city || '-' }}</td>
                  <td>
                    <span class="badge" [ngClass]="{
                      'bg-success': acc.status === 'Active',
                      'bg-warning': acc.status === 'Prospect',
                      'bg-secondary': acc.status === 'Inactive'
                    }">
                      {{ statusLabel(acc.status) }}
                    </span>
                  </td>
                  <td>{{ acc.createdAt | date:'short' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="text-center text-muted py-4">لا توجد بيانات</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }
    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.75rem;
    }
    .stat-value { font-size: 1.75rem; font-weight: bold; }
    .stat-label { color: #64748b; font-size: 0.9rem; }
    .card { border: none; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
  `]
})
export class DashboardComponent implements OnInit {
  private accountService = inject(AccountService);

  accounts = signal<Account[]>([]);

  activeCount = () => this.accounts().filter(a => a.status === 'Active').length;
  prospectCount = () => this.accounts().filter(a => a.status === 'Prospect').length;
  totalRevenue = () => this.accounts().reduce((s, a) => s + (a.annualRevenue ?? 0), 0);
  recentAccounts = () =>
    [...this.accounts()]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

  ngOnInit() {
    this.accountService.getAll().subscribe(data => this.accounts.set(data));
  }

  statusLabel(status: string) {
    return { Active: 'نشط', Inactive: 'غير نشط', Prospect: 'محتمل' }[status] ?? status;
  }
}
