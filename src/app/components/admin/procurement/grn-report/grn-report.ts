import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule }                from '@angular/common';
import { FormsModule }                 from '@angular/forms';
import { ActivatedRoute, Router }      from '@angular/router';
import { Subject }                     from 'rxjs';
import { takeUntil, timeout, catchError } from 'rxjs/operators';
import { of }                          from 'rxjs';
import { AdminService }                from '../../../../services/admin';

@Component({
  selector   : 'app-grn-report',
  standalone : true,
  imports    : [CommonModule, FormsModule],
  templateUrl: './grn-report.html',
  styleUrl   : './grn-report.css'
})
export class GrnReportComponent implements OnInit, OnDestroy {

  grn           : any    = null;
  loading                = true;
  error                  = '';
  today                  = new Date();
  searchQuery            = '';
  itemSearchType         : 'bookTitle'|'edition' = 'bookTitle';
  filteredItems : any[]  = [];
  viewMode      : 'detail'|'preview'|'list' = 'detail';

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
    if (!id || isNaN(id)) { this.error = 'Invalid GRN ID.'; this.loading = false; this.cdr.detectChanges(); return; }
    this.load(id);
  }
  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  private load(id: number) {
    this.loading = true; this.error = '';
    this.adminService.getGRN(id).pipe(
      timeout(15_000),
      catchError(err => {
        this.error   = err?.name === 'TimeoutError'
          ? 'Request timed out — check server connection.'
          : ('Failed to load GRN: ' + (err?.error?.message || err?.message || 'Unknown error'));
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
      this.grn = d; this.updateFiltered();
      this.cdr.detectChanges();
    });
  }

  retry()  { const id = +this.route.snapshot.params['id']; if (id) this.load(id); }
  back()   { this.router.navigate(['/admin/reports']); }
  print()  { this.doPrint(); }
  downloadPdf() { this.doPrint(); }
  setView(m: 'detail'|'preview'|'list') { this.viewMode = m; }

  updateFiltered() {
    if (!this.grn?.items) { this.filteredItems = []; return; }
    const q = this.searchQuery.toLowerCase().trim();
    this.filteredItems = !q ? [...this.grn.items]
      : this.grn.items.filter((i: any) =>
          String(i[this.itemSearchType] ?? '').toLowerCase().includes(q));
  }
  onSearch(v: string) { this.searchQuery = v; this.updateFiltered(); }

  // ── Totals ────────────────────────────────────────────────────
  get totQty()      { return (this.grn?.items||[]).reduce((s:number,i:any)=>s+(i.quantity||0),0); }
  get totAccepted() { return (this.grn?.items||[]).reduce((s:number,i:any)=>s+(i.acceptedQuantity??i.quantity??0),0); }
  get totRejected() { return this.totQty - this.totAccepted; }
  get acceptRate()  { return this.totQty ? Math.round(this.totAccepted/this.totQty*1000)/10 : 100; }

  get grnNum(): string {
    return this.grn?.gRN_Number || this.grn?.grn_Number || this.grn?.grnNumber
        || (this.grn?.grnId ? 'GRN-'+this.grn.grnId : 'GRN-???');
  }
  get poNum(): string {
    if (this.grn?.purchaseOrderNumber) return this.grn.purchaseOrderNumber;
    const f = (this.grn?.items||[])[0];
    return f?.pO_Number || f?.purchaseOrderNumber || '—';
  }

  statusCls(s:string) {
    const m:Record<string,string>={pending:'pending',inspected:'inspected',approved:'approved',rejected:'rejected',completed:'approved'};
    return 'gs-'+(m[(s||'pending').toLowerCase()]||'pending');
  }

  // ── Print via hidden iframe ────────────────────────────────────
  private doPrint() {
    const el = document.querySelector('.report-page') as HTMLElement|null;
    if (!el) { alert('Report not ready yet.'); return; }

    const styles = Array.from(document.querySelectorAll('style'))
      .map(s => s.innerHTML).join('\n');

    const html = '<!DOCTYPE html><html lang="en"><head>'
      + '<meta charset="utf-8"><title>GRN ' + this.grnNum + '</title>'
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
      : (win.addEventListener('load',()=>setTimeout(go,350),{once:true}), setTimeout(go,1500));
  }
}
