import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { AccountService } from '../../../Core/services/account.service';
import { Account } from '../../../Core/models/account.model';

@Component({
  selector: 'app-accounts-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-header d-flex justify-content-between align-items-center mb-4">
      <h2 class="fw-bold mb-0">الحسابات</h2>
      <a routerLink="/accounts/new" class="btn btn-primary">
        <i class="bi bi-plus-lg"></i> إضافة حساب
      </a>
    </div>

    <div class="card">
      <div class="card-body">
        <div class="mb-3">
          <input
            type="text"
            class="form-control"
            placeholder="🔍 بحث بالاسم..."
            [(ngModel)]="searchTerm"
            (ngModelChange)="applyFilter()"
          />
        </div>

        <table class="table table-hover">
          <thead>
            <tr>
              <th>#</th>
              <th>اسم الحساب</th>
              <th>الصناعة</th>
              <th>المدينة</th>
              <th>الهاتف</th>
              <th>الحالة</th>
              <th>الإيرادات</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            @for (acc of filtered(); track acc.accountID) {
              <tr>
                <td>{{ acc.accountID }}</td>
                <td class="fw-bold">{{ acc.accountName }}</td>
                <td>{{ acc.industry || '-' }}</td>
                <td>{{ acc.city || '-' }}</td>
                <td dir="ltr">{{ acc.phone || '-' }}</td>
                <td>
                  <span class="badge" [ngClass]="badgeClass(acc.status)">
                    {{ statusLabel(acc.status) }}
                  </span>
                </td>
                <td>{{ acc.annualRevenue | number:'1.0-0' }}</td>
                <td>
                  <a [routerLink]="['/accounts', acc.accountID, 'edit']"
                     class="btn btn-sm btn-outline-primary me-1">
                    <i class="bi bi-pencil"></i>
                  </a>
                  <button class="btn btn-sm btn-outline-danger" (click)="onDelete(acc)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="8" class="text-center text-muted py-5">
                  <i class="bi bi-inbox fs-1"></i>
                  <p class="mt-2">لا توجد حسابات</p>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .card { border: none; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
    .table th { background: #f8fafc; font-weight: 600; }
  `]
})
export class AccountsListComponent implements OnInit {
  private accountService = inject(AccountService);

  accounts = signal<Account[]>([]);
  filtered = signal<Account[]>([]);
  searchTerm = '';

  ngOnInit() {
    this.loadAccounts();
  }

  loadAccounts() {
    this.accountService.getAll().subscribe(data => {
      this.accounts.set(data);
      this.applyFilter();
    });
  }

  applyFilter() {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      this.filtered.set(this.accounts());
      return;
    }
    this.filtered.set(
      this.accounts().filter(a =>
        a.accountName.toLowerCase().includes(term) ||
        (a.city?.toLowerCase().includes(term) ?? false)
      )
    );
  }

  async onDelete(acc: Account) {
    const res = await Swal.fire({
      title: 'تأكيد الحذف',
      text: `هل تريد حذف "${acc.accountName}"؟`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'نعم، احذف',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#dc2626'
    });

    if (!res.isConfirmed) return;

    this.accountService.delete(acc.accountID).subscribe({
      next: () => {
        Swal.fire('تم الحذف', '', 'success');
        this.loadAccounts();
      }
    });
  }

  statusLabel(s: string) {
    return { Active: 'نشط', Inactive: 'غير نشط', Prospect: 'محتمل' }[s] ?? s;
  }

  badgeClass(s: string) {
    return {
      Active: 'bg-success',
      Inactive: 'bg-secondary',
      Prospect: 'bg-warning text-dark'
    }[s] ?? 'bg-secondary';
  }
}
