import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { LayoutComponent } from './components/shared/layout/layout';
import { AccessDeniedComponent } from './components/shared/access-denied/access-denied';
import { authGuard } from './guards/auth-guard';
import { permissionGuard } from './guards/permission.guard';

// ==================== ADMIN CORE ====================
import { DashboardComponent } from './components/admin/admin-core/dashboard/dashboard';
import { RoleManagerComponent } from './components/admin/admin-core/role-manager/role-manager';

// ==================== INVENTORY ====================
import { ItemCategoryListComponent } from './components/admin/inventory/item-category-list/item-category-list';
import { ItemCategoryAddEditComponent } from './components/admin/inventory/item-category-add-edit/item-category-add-edit';
import { SubcategoryListComponent } from './components/admin/inventory/subcategory-list/subcategory-list';
import { SubcategoryAddEditComponent } from './components/admin/inventory/subcategory-add-edit/subcategory-add-edit';
import { LocationTreeComponent } from './components/admin/inventory/location-tree/location-tree';
import { FloorListComponent } from './components/admin/inventory/floor-list/floor-list';
import { FloorAddEditComponent } from './components/admin/inventory/floor-add-edit/floor-add-edit';
import { SectionListComponent } from './components/admin/inventory/section-list/section-list';
import { SectionAddEditComponent } from './components/admin/inventory/section-add-edit/section-add-edit';
import { RackListComponent } from './components/admin/inventory/rack-list/rack-list';
import { RackAddEditComponent } from './components/admin/inventory/rack-add-edit/rack-add-edit';
import { ShelfListComponent } from './components/admin/inventory/shelf-list/shelf-list';
import { ShelfAddEditComponent } from './components/admin/inventory/shelf-add-edit/shelf-add-edit';

// ==================== CATALOG ====================
import { AuthorListComponent } from './components/admin/catalog/author-list/author-list';
import { AuthorAddEditComponent } from './components/admin/catalog/author-add-edit/author-add-edit';
import { PublisherListComponent } from './components/admin/catalog/publisher-list/publisher-list';
import { PublisherAddEditComponent } from './components/admin/catalog/publisher-add-edit/publisher-add-edit';
import { BookListComponent } from './components/admin/catalog/book-list/book-list';
import { BookAddEditComponent } from './components/admin/catalog/book-add-edit/book-add-edit';
import { BookEditionListComponent } from './components/admin/catalog/book-edition-list/book-edition-list';
import { BookEditionAddEditComponent } from './components/admin/catalog/book-edition-add-edit/book-edition-add-edit';
import { PhysicalCopyListComponent } from './components/admin/catalog/physical-copy-list/physical-copy-list';
import { PhysicalCopyAddEditComponent } from './components/admin/catalog/physical-copy-add-edit/physical-copy-add-edit';
import { PhysicalCopyShelveComponent } from './components/admin/catalog/physical-copy-shelve/physical-copy-shelve';

// ==================== MEMBERS ====================
import { MembershipTypeListComponent } from './components/admin/members/membership-type-list/membership-type-list';
import { MembershipTypeAddEditComponent } from './components/admin/members/membership-type-add-edit/membership-type-add-edit';
import { FineRuleListComponent } from './components/admin/members/fine-rule-list/fine-rule-list';
import { FineRuleAddEditComponent } from './components/admin/members/fine-rule-add-edit/fine-rule-add-edit';
import { MemberListComponent } from './components/admin/members/member-list/member-list';
import { MemberAddEditComponent } from './components/admin/members/member-add-edit/member-add-edit';

// ==================== CIRCULATION ====================
import { BorrowingListComponent }    from './components/admin/circulation/borrowing-list/borrowing-list';
import { BorrowingDetailComponent }  from './components/admin/circulation/borrowing-detail/borrowing-detail';
import { BorrowingRequestComponent } from './components/admin/circulation/borrowing-request/borrowing-request';
import { PaymentListComponent }      from './components/admin/circulation/payment-list/payment-list';
import { PaymentDetailComponent }    from './components/admin/circulation/payment-detail/payment-detail';
import { PaymentAddComponent }       from './components/admin/circulation/payment-add/payment-add';
import { ReservationListComponent }   from './components/admin/circulation/reservation-list/reservation-list';
import { ReservationDetailComponent } from './components/admin/circulation/reservation-detail/reservation-detail';
import { ReservationAddComponent }    from './components/admin/circulation/reservation-add/reservation-add';

// ==================== PROCUREMENT ====================
import { SupplierListComponent } from './components/admin/procurement/supplier-list/supplier-list';
import { SupplierAddEditComponent } from './components/admin/procurement/supplier-add-edit/supplier-add-edit';
import { PurchaseOrderListComponent } from './components/admin/procurement/purchase-order-list/purchase-order-list';
import { PurchaseOrderCreateComponent } from './components/admin/procurement/purchase-order-create/purchase-order-create';
import { PurchaseOrderDetailComponent } from './components/admin/procurement/purchase-order-detail/purchase-order-detail';
import { PurchaseOrderReceiveComponent } from './components/admin/procurement/purchase-order-receive/purchase-order-receive';
import { GRNListComponent } from './components/admin/procurement/grn-list/grn-list';
import { GRNCreateComponent } from './components/admin/procurement/grn-create/grn-create';
import { GRNDetailComponent } from './components/admin/procurement/grn-detail/grn-detail';
import { GRNInspectComponent } from './components/admin/procurement/grn-inspect/grn-inspect';
import { GrnReportComponent } from './components/admin/procurement/grn-report/grn-report';
import { PoReportComponent } from './components/admin/procurement/po-report/po-report';
import { ReportsHubComponent } from './components/admin/reports/reports-hub/reports-hub';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'admin',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },

      // ==================== ACCESS DENIED ====================
      { path: 'access-denied', component: AccessDeniedComponent },

      // ==================== REPORTS ====================
      {
        path: 'reports',
        component: ReportsHubComponent,
        canActivate: [permissionGuard],
        data: { roles: ['Admin', 'Librarian'] }
      },

      // ==================== LOCATION ROUTES ====================
      {
        path: 'location',
        canActivate: [permissionGuard],
        data: { roles: ['Admin', 'Librarian', 'Staff'] },
        children: [
          { path: 'tree',                  component: LocationTreeComponent },
          { path: 'floors',                component: FloorListComponent },
          { path: 'floors/add',            component: FloorAddEditComponent },
          { path: 'floors/edit/:id',       component: FloorAddEditComponent },
          { path: 'floors/details/:id',    component: FloorAddEditComponent },
          { path: 'sections',              component: SectionListComponent },
          { path: 'sections/add',          component: SectionAddEditComponent },
          { path: 'sections/edit/:id',     component: SectionAddEditComponent },
          { path: 'sections/details/:id',  component: SectionAddEditComponent },
          { path: 'racks',                 component: RackListComponent },
          { path: 'racks/add',             component: RackAddEditComponent },
          { path: 'racks/edit/:id',        component: RackAddEditComponent },
          { path: 'racks/details/:id',     component: RackAddEditComponent },
          { path: 'shelves',               component: ShelfListComponent },
          { path: 'shelves/add',           component: ShelfAddEditComponent },
          { path: 'shelves/edit/:id',      component: ShelfAddEditComponent },
          { path: 'shelves/details/:id',   component: ShelfAddEditComponent },
          { path: '',                      redirectTo: 'tree', pathMatch: 'full' }
        ]
      },

      // ==================== INVENTORY ROUTES ====================
      {
        path: 'item-categories',
        component: ItemCategoryListComponent,
        canActivate: [permissionGuard],
        data: { roles: ['Admin', 'Librarian', 'Staff'] }
      },
      { path: 'item-categories/add',          component: ItemCategoryAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'item-categories/edit/:id',     component: ItemCategoryAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'item-categories/details/:id',  component: ItemCategoryAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      {
        path: 'sub-categories',
        component: SubcategoryListComponent,
        canActivate: [permissionGuard],
        data: { roles: ['Admin', 'Librarian', 'Staff'] }
      },
      { path: 'sub-categories/add',           component: SubcategoryAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'sub-categories/edit/:id',      component: SubcategoryAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'sub-categories/details/:id',   component: SubcategoryAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      // ==================== CATALOG ROUTES ====================
      { path: 'authors',               component: AuthorListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'authors/add',           component: AuthorAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'authors/edit/:id',      component: AuthorAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'authors/details/:id',   component: AuthorAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      { path: 'publishers',            component: PublisherListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'publishers/add',        component: PublisherAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'publishers/edit/:id',   component: PublisherAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'publishers/details/:id', component: PublisherAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      { path: 'books',                 component: BookListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'books/add',             component: BookAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'books/edit/:id',        component: BookAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'books/details/:id',     component: BookAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      { path: 'book-editions',             component: BookEditionListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'book-editions/add',         component: BookEditionAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'book-editions/edit/:id',    component: BookEditionAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'book-editions/details/:id', component: BookEditionAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      { path: 'physical-copies',              component: PhysicalCopyListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'physical-copies/add',          component: PhysicalCopyAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'physical-copies/edit/:id',     component: PhysicalCopyAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'physical-copies/details/:id',  component: PhysicalCopyAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'physical-copies/shelve',       component: PhysicalCopyShelveComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      // ==================== MEMBERS ROUTES ====================
      { path: 'membership-types',              component: MembershipTypeListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'membership-types/add',          component: MembershipTypeAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'membership-types/edit/:id',     component: MembershipTypeAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'membership-types/details/:id',  component: MembershipTypeAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      { path: 'fine-rules',            component: FineRuleListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'fine-rules/add',        component: FineRuleAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'fine-rules/edit/:id',   component: FineRuleAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'fine-rules/details/:id', component: FineRuleAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      { path: 'members',               component: MemberListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'members/add',           component: MemberAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'members/edit/:id',      component: MemberAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'members/details/:id',   component: MemberAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      // ==================== CIRCULATION ROUTES ====================
      { path: 'circulation',               component: BorrowingListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'circulation/request',       component: BorrowingRequestComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'circulation/details/:id',   component: BorrowingDetailComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      // ==================== PAYMENT ROUTES ====================
      { path: 'payments',              component: PaymentListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'payments/add',          component: PaymentAddComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'payments/details/:id',  component: PaymentDetailComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      // ==================== RESERVATION ROUTES ====================
      { path: 'reservations',              component: ReservationListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'reservations/add',          component: ReservationAddComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },
      { path: 'reservations/details/:id',  component: ReservationDetailComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian', 'Staff'] } },

      // ==================== PROCUREMENT ROUTES ====================
      { path: 'suppliers',                   component: SupplierListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'suppliers/add',               component: SupplierAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'suppliers/edit/:id',          component: SupplierAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },
      { path: 'suppliers/details/:id',       component: SupplierAddEditComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      { path: 'purchase-orders',             component: PurchaseOrderListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'purchase-orders/create',      component: PurchaseOrderCreateComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'purchase-orders/receive/:id', component: PurchaseOrderReceiveComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'purchase-orders/report/:id',  component: PoReportComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'purchase-orders/details/:id', component: PurchaseOrderDetailComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'purchase-orders/:id',         component: PurchaseOrderDetailComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      // ==================== GRN ROUTES ====================
      { path: 'grn',              component: GRNListComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'grn/create',       component: GRNCreateComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'grn/inspect/:id',  component: GRNInspectComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'grn/inspect',      component: GRNInspectComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'grn/details/:id',  component: GRNDetailComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },
      { path: 'grn/report/:id',   component: GrnReportComponent, canActivate: [permissionGuard], data: { roles: ['Admin', 'Librarian'] } },

      // ==================== SYSTEM ROUTES ====================
      { path: 'role-manager', component: RoleManagerComponent, canActivate: [permissionGuard], data: { roles: ['Admin'] } },

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];