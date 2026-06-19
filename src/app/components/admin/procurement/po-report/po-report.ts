import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule }                 from '@angular/common';
import { FormsModule }                  from '@angular/forms';
import { ActivatedRoute, Router }       from '@angular/router';
import { Subject }                      from 'rxjs';
import { takeUntil, timeout, catchError } from 'rxjs/operators';
import { of }                           from 'rxjs';
import { AdminService }                 from '../../../../services/admin';

@Component({
  selector   : 'app-po-report',
  standalone : true,
  imports    : [CommonModule, FormsModule],
  templateUrl: './po-report.html',
  styleUrl   : './po-report.css'
})
export class PoReportComponent implements OnInit, OnDestroy {

  order         : any     = null;
  loading                 = true;
  error                   = '';
  today                   = new Date();
  searchQuery             = '';
  itemSearchType          : 'bookTitle' | 'edition' = 'bookTitle';
  filteredItems : any[]   = [];
  viewMode      : 'detail' | 'preview' | 'list' = 'detail';

  readonly itemSearchOptions = [
    { value: 'bookTitle', label: 'Book Title' },
    { value: 'edition',   label: 'Edition'    }
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private route        : ActivatedRoute,
    private router       : Router,
    private adminService : AdminService,
    private cdr          : ChangeDetectorRef
  ) {}

  ngOnInit() {
    const id = +this.route.snapshot.params['id'];
    if (!id || isNaN(id)) { this.error = 'Invalid PO ID.'; this.loading = false; this.cdr.detectChanges(); return; }
    this.load(id);
  }
  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  private load(id: number) {
    this.loading = true; this.error = '';
    this.adminService.getPurchaseOrder(id).pipe(
      timeout(15_000),
      catchError(err => {
        this.error   = err?.name === 'TimeoutError'
          ? 'Request timed out — check server connection.'
          : ('Failed to load PO: ' + (err?.error?.message || err?.message || 'Unknown error'));
        this.loading = false;
        this.cdr.detectChanges();
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(d => {
      this.loading = false;
      if (!d) {
        if (!this.error) this.error = 'Report data is empty or not found.';
        this.cdr.detectChanges();
        return;
      }
      this.order = d; this.updateFiltered();
      this.cdr.detectChanges();
    });
  }

  retry() { const id = +this.route.snapshot.params['id']; if (id) this.load(id); }
  back()  { this.router.navigate(['/admin/reports']); }
  print() { this.doPrint(); }
  downloadPdf() { this.doPrint(); }
  setView(m: 'detail'|'preview'|'list') { this.viewMode = m; }

  updateFiltered() {
    if (!this.order?.items) { this.filteredItems = []; return; }
    const q = this.searchQuery.toLowerCase().trim();
    this.filteredItems = !q ? [...this.order.items]
      : this.order.items.filter((i: any) =>
          String(i[this.itemSearchType] ?? '').toLowerCase().includes(q));
  }
  onSearch(v: string) { this.searchQuery = v; this.updateFiltered(); }

  // ── Totals ────────────────────────────────────────────────────
  get subTotal()    { return (this.order?.items||[]).reduce((s:number,i:any)=>s+(i.unitCost||0)*(i.orderedQuantity||0),0); }
  get grandTotal()  { return this.subTotal + (this.order?.additionalCharge||0); }
  get totOrdered()  { return (this.order?.items||[]).reduce((s:number,i:any)=>s+(i.orderedQuantity||0),0); }
  get totReceived() { return (this.order?.items||[]).reduce((s:number,i:any)=>s+(i.receivedQuantity||0),0); }
  get totPending()  { return (this.order?.items||[]).reduce((s:number,i:any)=>s+(i.remainingQuantity||0),0); }
  get fillRate()    { return this.totOrdered ? Math.round(this.totReceived/this.totOrdered*1000)/10 : 0; }

  statusLabel(s:string) {
    const m:Record<string,string> = {
      Draft:'Draft', PendingApproval:'Pending Approval', Approved:'Approved',
      PartiallyReceived:'Partially Received', Received:'Received',
      Completed:'Completed', Cancelled:'Cancelled'
    };
    return m[s] || s || '—';
  }
  statusCls(s:string) {
    const m:Record<string,string> = {
      Draft:'draft', PendingApproval:'pending', Approved:'approved',
      PartiallyReceived:'partial', Received:'received',
      Completed:'completed', Cancelled:'cancelled'
    };
    return 'status-' + (m[s] || 'pending');
  }

  // ── Print via hidden iframe (never blocked, prints only report) ─
  private doPrint() {
    const el = document.querySelector('.report-page') as HTMLElement|null;
    if (!el) { alert('Report not ready yet.'); return; }

    const styles = Array.from(document.querySelectorAll('style'))
      .map(s => s.innerHTML).join('\n');

    const html = '<!DOCTYPE html><html lang="en"><head>'
      + '<meta charset="utf-8"><title>PO ' + (this.order?.pO_Number||'') + '</title>'
      + '<style>' + styles + '</style>'
      + '<style>'
      + 'html,body{margin:0;padding:0;background:#fff;font-family:"Segoe UI",sans-serif;}'
      + '.report-page{box-shadow:none!important;border-radius:0!important;max-width:100%!important;margin:0!important;width:100%!important;overflow:visible!important;}'
      + '.no-print,.toolbar-bar,.filter-section,.action-bar,.view-toggle{display:none!important;}'
      + '*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}'
      + '@page{size:A4 portrait;margin:12mm 14mm;}'
      + '</style></head><body>' + el.outerHTML + '</body></html>';

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;border:0;opacity:0;';
    document.body.appendChild(iframe);
    const win = iframe.contentWindow!;
    win.document.open(); win.document.write(html); win.document.close();

    const go = () => { try { win.focus(); win.print(); } catch(_){} setTimeout(()=>iframe.remove(),2000); };
    win.document.readyState === 'complete'
      ? setTimeout(go, 350)
      : (win.addEventListener('load', ()=>setTimeout(go,350),{once:true}), setTimeout(go,1500));
  }
}
