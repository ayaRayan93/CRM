import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { AccountService } from '../../../Core/services/account.service';
import { AccountCreate } from '../../../Core/models/account.model';

@Component({
  selector: 'app-account-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- Page Header -->
    <div class="page-header d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="fw-bold mb-0">
          {{ isEdit() ? 'تعديل حساب' : 'إضافة حساب جديد' }}
        </h2>
        <p class="text-muted mb-0">
          {{ isEdit() ? 'قم بتحديث بيانات الحساب' : 'أدخل بيانات الحساب الجديد' }}
        </p>
      </div>
      <a routerLink="/accounts" class="btn btn-outline-secondary">
        <i class="bi bi-arrow-right"></i> رجوع
      </a>
    </div>

    <!-- Loading State -->
    @if (loading()) {
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">جارٍ التحميل...</p>
      </div>
    }

    <!-- Form -->
    @else {
      <div class="card">
        <div class="card-body p-4">
          <form (ngSubmit)="onSubmit()" #form="ngForm">
            <!-- Section 1: Basic Info -->
            <h5 class="section-title mb-3">
              <i class="bi bi-building"></i> المعلومات الأساسية
            </h5>

            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <label class="form-label">
                  اسم الحساب <span class="text-danger">*</span>
                </label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="model.accountName"
                  name="accountName"
                  #accountName="ngModel"
                  required
                  maxlength="200"
                  placeholder="مثال: شركة النيل للتجارة"
                />
                @if (accountName.invalid && accountName.touched) {
                  <small class="text-danger">اسم الحساب مطلوب</small>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">الصناعة</label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="model.industry"
                  name="industry"
                  maxlength="100"
                  placeholder="مثال: تقنية، تجارة، خدمات"
                />
              </div>
            </div>

            <!-- Section 2: Contact Info -->
            <h5 class="section-title mb-3">
              <i class="bi bi-telephone"></i> بيانات الاتصال
            </h5>

            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <label class="form-label">البريد الإلكتروني</label>
                <input
                  type="email"
                  class="form-control"
                  [(ngModel)]="model.email"
                  name="email"
                  #email="ngModel"
                  email
                  dir="ltr"
                  placeholder="info@company.com"
                />
                @if (email.invalid && email.touched) {
                  <small class="text-danger">صيغة البريد غير صحيحة</small>
                }
              </div>

              <div class="col-md-6">
                <label class="form-label">الهاتف</label>
                <input
                  type="tel"
                  class="form-control"
                  [(ngModel)]="model.phone"
                  name="phone"
                  dir="ltr"
                  maxlength="30"
                  placeholder="+20 100 000 0000"
                />
              </div>

              <div class="col-md-6">
                <label class="form-label">الموقع الإلكتروني</label>
                <input
                  type="url"
                  class="form-control"
                  [(ngModel)]="model.website"
                  name="website"
                  dir="ltr"
                  maxlength="200"
                  placeholder="https://company.com"
                />
              </div>

              <div class="col-md-3">
                <label class="form-label">المدينة</label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="model.city"
                  name="city"
                  maxlength="100"
                  placeholder="القاهرة"
                />
              </div>

              <div class="col-md-3">
                <label class="form-label">البلد</label>
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="model.country"
                  name="country"
                  maxlength="100"
                  placeholder="مصر"
                />
              </div>
            </div>

            <!-- Section 3: Business Info -->
            <h5 class="section-title mb-3">
              <i class="bi bi-graph-up"></i> بيانات العمل
            </h5>

            <div class="row g-3 mb-4">
              <div class="col-md-6">
                <label class="form-label">الإيرادات السنوية</label>
                <div class="input-group">
                  <input
                    type="number"
                    class="form-control"
                    [(ngModel)]="model.annualRevenue"
                    name="annualRevenue"
                    min="0"
                    step="1000"
                    placeholder="0"
                  />
                  <span class="input-group-text">ج.م</span>
                </div>
              </div>

              <div class="col-md-6">
                <label class="form-label">الحالة <span class="text-danger">*</span></label>
                <select
                  class="form-select"
                  [(ngModel)]="model.status"
                  name="status"
                  required
                >
                  <option value="Active">نشط</option>
                  <option value="Prospect">محتمل</option>
                  <option value="Inactive">غير نشط</option>
                </select>
              </div>
            </div>

            <!-- Actions -->
            <div class="d-flex gap-2 justify-content-end border-top pt-4">
              <a routerLink="/accounts" class="btn btn-light">
                <i class="bi bi-x-lg"></i> إلغاء
              </a>
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="form.invalid || saving()"
              >
                @if (saving()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>
                } @else {
                  <i class="bi bi-check-lg me-1"></i>
                }
                {{ isEdit() ? 'حفظ التعديلات' : 'إنشاء الحساب' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .card { border: none; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
    .section-title {
      color: #3b82f6;
      font-weight: 600;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 0.5rem;
    }
    .form-label { font-weight: 500; color: #475569; }
    .form-control:focus, .form-select:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 0.2rem rgba(59,130,246,0.15);
    }
    .page-header h2 { color: #1e293b; }
  `]
})
export class AccountFormComponent implements OnInit {
  private accountService = inject(AccountService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Signals
  isEdit = signal(false);
  loading = signal(false);
  saving = signal(false);

  // النموذج
  model: AccountCreate & { accountID?: number } = {
    accountName: '',
    industry: '',
    website: '',
    phone: '',
    email: '',
    city: '',
    country: '',
    annualRevenue: undefined,
    status: 'Active'
  };

  private accountId: number | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.accountId = Number(id);
        this.isEdit.set(true);
        this.loadAccount(this.accountId);
      }
    });
  }

  private loadAccount(id: number) {
    this.loading.set(true);
    this.accountService.getById(id).subscribe({
      next: (acc) => {
        this.model = {
          accountID: acc.accountID,
          accountName: acc.accountName,
          industry: acc.industry ?? '',
          website: acc.website ?? '',
          phone: acc.phone ?? '',
          email: acc.email ?? '',
          city: acc.city ?? '',
          country: acc.country ?? '',
          annualRevenue: acc.annualRevenue ?? undefined,
          status: acc.status
        };
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        Swal.fire('خطأ', 'فشل تحميل بيانات الحساب', 'error');
        this.router.navigate(['/accounts']);
      }
    });
  }

  onSubmit() {
    if (this.saving()) return;

    this.saving.set(true);

    const payload: AccountCreate = {
      accountName: this.model.accountName.trim(),
      industry: this.model.industry?.trim() || undefined,
      website: this.model.website?.trim() || undefined,
      phone: this.model.phone?.trim() || undefined,
      email: this.model.email?.trim() || undefined,
      city: this.model.city?.trim() || undefined,
      country: this.model.country?.trim() || undefined,
      annualRevenue: this.model.annualRevenue,
      status: this.model.status
    };

    const request$ = this.isEdit()
      ? this.accountService.update(this.accountId!, payload)
      : this.accountService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        Swal.fire({
          icon: 'success',
          title: this.isEdit() ? 'تم التحديث' : 'تم الإنشاء',
          text: this.isEdit()
            ? 'تم تحديث بيانات الحساب بنجاح'
            : 'تم إنشاء الحساب بنجاح',
          timer: 1500,
          showConfirmButton: false
        });
        this.router.navigate(['/accounts']);
      },
      error: (err) => {
        this.saving.set(false);
        // الـ ErrorInterceptor يعرض SweetAlert2 تلقائياً، لكن نضيف احتياطاً
        console.error(err);
      }
    });
  }
}
