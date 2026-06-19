import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule }                 from '@angular/common';
import { FormsModule }                  from '@angular/forms';
import { Router, RouterModule }         from '@angular/router';
import { Subject, forkJoin, of }        from 'rxjs';
import { takeUntil, timeout, catchError, finalize } from 'rxjs/operators';
import { AdminService }                 from '../../../../services/admin';
import { PaginationComponent }          from '../../../shared/pagination/pagination';
import { getPage }                      from '../../../shared/list-helper';

export type ReportKind = 'po' | 'grn';

export interface SearchFieldOption {
  value: string;
  label: string;
}

@Component({
  selector   : 'app-reports-hub',
  standalone : true,
  imports    : [CommonModule, FormsModule, RouterModule, PaginationComponent],
  templateUrl: './reports-hub.html',
  styleUrl   : './reports-hub.css'
})
export class ReportsHubComponent implements OnInit, OnDestroy {

  reportKind  : ReportKind = 'po';
  searchField  = 'pO_Number';
  searchQuery  = '';
  statusFilter = '';

  poList   : any[] = [];
  grnList  : any[] = [];
  filtered : any[] = [];
  paged    : any[] = [];

  currentPage = 1;
  pageSize    = 10;
  loading     = true;
  error       = '';
  loadWarning = '';

  readonly poSearchFields: SearchFieldOption[] = [
    { value: 'pO_Number',    label: 'PO Number'     },
    { value: 'supplierName', label: 'Supplier Name' },
    { value: 'status',       label: 'Status'        }
  ];

  readonly grnSearchFields: SearchFieldOption[] = [
    { value: 'gRN_Number', label: 'GRN Number' },
    { value: 'pO_Number',  label: 'PO Number'  },
    { value: 'receivedBy', label: 'Received By' }
  ];

  readonly poStatusOptions = [
    '', 'Draft', 'PendingApproval', 'Approved',
    'PartiallyReceived', 'Received', 'Completed', 'Cancelled'
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private adminService : AdminService,
    private router       : Router
  ) {}

  ngOnInit()  { this.loadData(); }
  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  get searchFields(): SearchFieldOption[] {
    return this.reportKind === 'po' ? this.poSearchFields : this.grnSearchFields;
  }

  onReportKindChange() {
    this.searchField  = this.searchFields[0].value;
    this.searchQuery  = '';
    this.statusFilter = '';
    this.refresh();
  }

  loadData() {
    this.loading = true; this.error = ''; this.loadWarning = '';
    
    // We will track the completion of both requests to set loading = false
    let completedCount = 0;
    const checkCompletion = () => {
      completedCount++;
      if (completedCount === 2) {
        this.loading = false;
        if (this.loadWarning) this.error = this.loadWarning.trim();
      }
      // Always refresh to show newly arrived data
      this.refresh();
    };

    this.adminService.getPurchaseOrders().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (po) => {
        this.poList = (po as any[]) || [];
        checkCompletion();
      },
      error: (err) => {
        this.loadWarning += 'Purchase Orders failed to load. ';
        this.poList = [];
        checkCompletion();
      }
    });

    this.adminService.getGRNs().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (grn) => {
        this.grnList = ((grn as any[]) || []).filter((g: any) => g.isActive !== false);
        checkCompletion();
      },
      error: (err) => {
        this.loadWarning += 'GRNs failed to load. ';
        this.grnList = [];
        checkCompletion();
      }
    });
  }

  retry() { this.loadData(); }

  refresh() {
    const source = this.reportKind === 'po' ? this.poList : this.grnList;
    const q = this.searchQuery.trim().toLowerCase();

    this.filtered = source.filter((item: any) => {
      if (this.reportKind === 'po' && this.statusFilter && item.status !== this.statusFilter) return false;
      return !q || this.itemMatchesSearch(item, q);
    });

    this.currentPage = 1;
    this.updatePage();
  }

  private itemMatchesSearch(item: any, q: string): boolean {
    if (this.searchField === 'pO_Number' && this.reportKind === 'grn') {
      const headerPo = (item.pO_Number || item.purchaseOrderNumber || '').toLowerCase();
      if (headerPo.includes(q)) return true;
      return (item.items || []).some((line: any) =>
        String(line.pO_Number || line.purchaseOrderNumber || '').toLowerCase().includes(q));
    }
    const raw = this.getFieldValue(item, this.searchField);
    return String(raw ?? '').toLowerCase().includes(q);
  }

  private getFieldValue(item: any, field: string): string {
    if (field === 'gRN_Number') {
      return item.gRN_Number || item.grn_Number || item.grnNumber || ('GRN-' + item.grnId);
    }
    return item[field] ?? '';
  }

  updatePage()        { this.paged = getPage(this.filtered, this.currentPage, this.pageSize); }
  onPageChanged(p: number)     { this.currentPage = p; this.updatePage(); }
  onPageSizeChanged(s: number) { this.pageSize = s; this.currentPage = 1; this.updatePage(); }

  openReport(item: any) {
    if (this.reportKind === 'po') {
      this.router.navigate(['/admin/purchase-orders/report', item.purchaseOrderId]);
    } else {
      this.router.navigate(['/admin/grn/report', item.grnId]);
    }
  }

  displayNumber(item: any): string {
    if (this.reportKind === 'po') return item.pO_Number || ('PO-' + item.purchaseOrderId);
    return item.gRN_Number || item.grn_Number || item.grnNumber || ('GRN-' + item.grnId);
  }

  displaySubtitle(item: any): string {
    if (this.reportKind === 'po') return item.supplierName || '—';
    const po = item.pO_Number || item.items?.[0]?.pO_Number;
    return po ? ('PO: ' + po) : (item.receivedBy || '—');
  }

  statusLabel(status: string): string {
    if (!status) return '—';
    return status.replace(/([A-Z])/g, ' $1').trim();
  }
}
