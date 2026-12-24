import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem
} from '@angular/cdk/drag-drop';
import Swal from 'sweetalert2';
import { OpportunityService } from '../../Core/services/opportunity.service';
import { AccountService } from '../../Core/services/account.service';
import { Opportunity, OpportunityStage } from '../../Core/models/opportunity.model';
import { Account } from '../../Core/models/account.model';
import { Observable } from 'rxjs';

interface Column {
  stage: OpportunityStage;
  title: string;
  color: string;
}

@Component({
  selector: 'app-pipeline',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  template: `
    <div class="pipeline-header d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="fw-bold mb-0">خط أنابيب المبيعات (Pipeline)</h2>
        <p class="text-muted mb-0">اسحب الفرص بين المراحل لتحديث حالتها</p>
      </div>
      <button class="btn btn-primary" (click)="openCreateModal()">
        <i class="bi bi-plus-lg"></i> فرصة جديدة
      </button>
    </div>

    <!-- Kanban Board -->
    <div class="kanban-board" cdkDropListGroup>
      @for (col of columns; track col.stage) {
        <div class="kanban-column">
          <div class="column-header" [style.border-top-color]="col.color">
            <h6 class="mb-0">{{ col.title }}</h6>
            <span class="badge bg-light text-dark">
              {{ getColumnItems(col.stage).length }}
            </span>
          </div>

          <div class="column-forecast">
            <small class="text-muted">إجمالي متوقع</small>
            <strong>{{ columnTotal(col.stage) | number:'1.0-0' }} ج.م</strong>
          </div>

          <div
            class="column-body"
            cdkDropList
            [cdkDropListData]="getColumnItems(col.stage)"
            [id]="col.stage"
            [cdkDropListConnectedTo]="allStages"
            (cdkDropListDropped)="onDrop($event, col.stage)"
          >
            @for (opp of getColumnItems(col.stage); track opp.opportunityID) {
              <div class="opp-card" cdkDrag (click)="openDetail(opp)">
                <div class="d-flex justify-content-between align-items-start mb-2">
                  <h6 class="mb-0">{{ opp.name }}</h6>
                  <button class="btn btn-sm btn-light" (click)="$event.stopPropagation(); editOpp(opp)">
                    <i class="bi bi-pencil"></i>
                  </button>
                </div>
                <div class="text-muted small mb-2">
                  <i class="bi bi-building"></i> {{ opp.accountName }}
                </div>
                <div class="d-flex justify-content-between align-items-center">
                  <span class="fw-bold text-success">
                    {{ opp.amount | number:'1.0-0' }} ج.م
                  </span>
                  <small class="text-muted">{{ opp.probability }}%</small>
                </div>
                @if (opp.expectedCloseDate) {
                  <div class="mt-2 small text-muted">
                    <i class="bi bi-calendar"></i> {{ opp.expectedCloseDate | date:'shortDate' }}
                  </div>
                }
              </div>
            } @empty {
              <div class="empty-column">
                <i class="bi bi-inbox"></i>
                <p class="small text-muted mb-0">لا توجد فرص</p>
              </div>
            }
          </div>
        </div>
      }
    </div>

    <!-- Modal: Create/Edit Opportunity -->
    @if (showModal()) {
      <div class="modal-backdrop fade show" (click)="closeModal()"></div>
      <div class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                {{ editingId() ? 'تعديل فرصة' : 'فرصة جديدة' }}
              </h5>
              <button type="button" class="btn-close" (click)="closeModal()"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">اسم الفرصة *</label>
                <input type="text" class="form-control"
                       [(ngModel)]="form.name" placeholder="مثال: توريد معدات" />
              </div>
              <div class="mb-3">
                <label class="form-label">الحساب (العميل) *</label>
                <select class="form-select" [(ngModel)]="form.accountID">
                  <option [ngValue]="0" disabled>اختر حساباً...</option>
                  @for (acc of accounts(); track acc.accountID) {
                    <option [ngValue]="acc.accountID">{{ acc.accountName }}</option>
                  }
                </select>
              </div>
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">القيمة (ج.م)</label>
                  <input type="number" class="form-control"
                         [(ngModel)]="form.amount" min="0" />
                </div>
                <div class="col-md-6 mb-3">
                  <label class="form-label">الاحتمالية (%)</label>
                  <input type="number" class="form-control"
                         [(ngModel)]="form.probability" min="0" max="100" />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">المرحلة</label>
                <select class="form-select" [(ngModel)]="form.stage">
                  <option value="Prospecting">Prospecting</option>
                  <option value="Qualification">Qualification</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Negotiation">Negotiation</option>
                </select>
              </div>
              <div class="mb-3">
                <label class="form-label">تاريخ الإغلاق المتوقع</label>
                <input type="date" class="form-control"
                       [(ngModel)]="form.expectedCloseDate" />
              </div>
            </div>
            <div class="modal-footer">
              <button class="btn btn-light" (click)="closeModal()">إلغاء</button>
              <button class="btn btn-primary" (click)="save()"
                      [disabled]="!form.name || !form.accountID || saving()">
                @if (saving()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>
                }
                حفظ
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .kanban-board {
      display: flex;
      gap: 1rem;
      overflow-x: auto;
      padding-bottom: 1rem;
      min-height: 70vh;
    }
    .kanban-column {
      flex: 0 0 280px;
      background: #fff;
      border-radius: 0.75rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
      display: flex;
      flex-direction: column;
    }
    .column-header {
      padding: 1rem 1rem 0.75rem;
      border-top: 4px solid #3b82f6;
      border-radius: 0.75rem 0.75rem 0 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #fff;
    }
    .column-header h6 { font-weight: 700; color: #1e293b; }
    .column-forecast {
      background: #f8fafc;
      padding: 0.5rem 1rem;
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
    }
    .column-body {
      flex: 1;
      padding: 0.75rem;
      min-height: 200px;
      overflow-y: auto;
    }
    .opp-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      padding: 0.75rem;
      margin-bottom: 0.75rem;
      cursor: grab;
      transition: all 0.15s;
    }
    .opp-card:hover {
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59,130,246,0.1);
    }
    .opp-card:active { cursor: grabbing; }
    .opp-card h6 { font-size: 0.9rem; }
    .empty-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
      color: #cbd5e1;
    }
    .empty-column i { font-size: 2rem; }
    .cdk-drag-preview {
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      border-radius: 0.5rem;
    }
    .cdk-drag-placeholder { opacity: 0.3; }
    .cdk-drag-animating { transition: transform 250ms cubic-bezier(0,0,0.2,1); }
  `]
})
export class PipelineComponent implements OnInit {
  private oppService = inject(OpportunityService);
  private accountService = inject(AccountService);

  columns: Column[] = [
    { stage: 'Prospecting',   title: 'استكشاف', color: '#94a3b8' },
    { stage: 'Qualification', title: 'تأهيل',   color: '#60a5fa' },
    { stage: 'Proposal',      title: 'عرض سعر', color: '#f59e0b' },
    { stage: 'Negotiation',   title: 'تفاوض',   color: '#8b5cf6' },
    { stage: 'ClosedWon',     title: 'فاز ✓',   color: '#10b981' }
  ];

  allStages = this.columns.map(c => c.stage);

  opportunities = signal<Opportunity[]>([]);
  accounts = signal<Account[]>([]);
  showModal = signal(false);
  saving = signal(false);
  editingId = signal<number | null>(null);

  form: any = {
    name: '',
    accountID: 0,
    amount: 0,
    probability: 10,
    stage: 'Prospecting',
    expectedCloseDate: ''
  };

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.oppService.getAll().subscribe(data => this.opportunities.set(data));
    this.accountService.getAll().subscribe(data => this.accounts.set(data));
  }

  getColumnItems(stage: OpportunityStage): Opportunity[] {
    return this.opportunities().filter(o => o.stage === stage);
  }

  columnTotal(stage: OpportunityStage): number {
    return this.getColumnItems(stage).reduce((sum, o) => sum + o.amount, 0);
  }

  onDrop(event: CdkDragDrop<Opportunity[]>, targetStage: OpportunityStage) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      const opp = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      // تحديث الـ Backend
      this.oppService.updateStage(opp.opportunityID, targetStage).subscribe({
        next: () => {
          // تحديث الـ Signal المحلي
          this.opportunities.update(list =>
            list.map(o =>
              o.opportunityID === opp.opportunityID
                ? { ...o, stage: targetStage }
                : o
            )
          );
          if (targetStage === 'ClosedWon') {
            Swal.fire({
              icon: 'success',
              title: '🎉 فوز!',
              text: `تم الفوز بالفرصة "${opp.name}"`,
              timer: 1800,
              showConfirmButton: false
            });
          }
        }
      });
    }
  }

  openCreateModal() {
    this.editingId.set(null);
    this.form = {
      name: '',
      accountID: 0,
      amount: 0,
      probability: 10,
      stage: 'Prospecting',
      expectedCloseDate: ''
    };
    this.showModal.set(true);
  }

  editOpp(opp: Opportunity) {
    this.editingId.set(opp.opportunityID);
    this.form = {
      name: opp.name,
      accountID: opp.accountID,
      amount: opp.amount,
      probability: opp.probability,
      stage: opp.stage,
      expectedCloseDate: opp.expectedCloseDate ?? ''
    };
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  save() {
    if (!this.form.name || !this.form.accountID) return;
    this.saving.set(true);

    const payload = {
      accountID: Number(this.form.accountID),
      name: this.form.name,
      stage: this.form.stage,
      amount: Number(this.form.amount),
      probability: Number(this.form.probability),
      expectedCloseDate: this.form.expectedCloseDate || undefined
    };

    const req$ :Observable<unknown> = this.editingId()
      ? this.oppService.update(this.editingId()!, payload)
      : this.oppService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeModal();
        this.loadAll();
        Swal.fire({
          icon: 'success',
          title: 'تم الحفظ',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: () => this.saving.set(false)
    });
  }

  async openDetail(opp: Opportunity) {
    const result = await Swal.fire({
      title: opp.name,
      html: `
        <div class="text-end">
          <p><strong>العميل:</strong> ${opp.accountName}</p>
          <p><strong>القيمة:</strong> ${opp.amount.toLocaleString()} ج.م</p>
          <p><strong>الاحتمالية:</strong> ${opp.probability}%</p>
          <p><strong>المرحلة:</strong> ${opp.stage}</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: '🎉 فاز',
      cancelButtonText: 'إغلاق',
      confirmButtonColor: '#10b981'
    });

    if (result.isConfirmed && !['ClosedWon','ClosedLost'].includes(opp.stage)) {
      this.oppService.close(opp.opportunityID, true).subscribe(() => this.loadAll());
    }
  }
}
