import { Routes } from '@angular/router';
import { AuthGuard } from './services/guards/auth.guard';

export const routes: Routes = [
  // ── Dashboard (any authenticated user) ───────────────────────────
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },

  // ── App Services section ─────────────────────────────────────────
  // Viewing requires at least APP_SERVICE_VIEW
  {
    path: 'web-site',
    loadComponent: () => import('./features/web-sites/web-sites.component').then(m => m.WebSitesComponent),
    canActivate: [AuthGuard],
    data: { roles: ['APP_SERVICE_VIEW', 'APP_SERVICE_DEPLOY', 'APP_SERVICE_MANAGE', 'ADMIN'] }
  },
  {
    path: 'applications',
    loadComponent: () => import('./features/web-sites/web-sites.component').then(m => m.WebSitesComponent),
    canActivate: [AuthGuard],
    data: { roles: ['APP_SERVICE_VIEW', 'APP_SERVICE_DEPLOY', 'APP_SERVICE_MANAGE', 'ADMIN'] }
  },
  // Creating/deploying requires at least APP_SERVICE_DEPLOY
  {
    path: 'applications/create',
    loadComponent: () => import('./features/web-sites/components/app-service-create/app-service-create.component').then(m => m.AppServiceCreateComponent),
    canActivate: [AuthGuard],
    data: { roles: ['APP_SERVICE_DEPLOY', 'APP_SERVICE_MANAGE', 'ADMIN'] }
  },
  {
    path: 'applications/:ref',
    loadComponent: () => import('./features/web-sites/components/app-service-detail/app-service-detail.component').then(m => m.AppServiceDetailComponent),
    canActivate: [AuthGuard],
    data: { roles: ['APP_SERVICE_VIEW', 'APP_SERVICE_DEPLOY', 'APP_SERVICE_MANAGE', 'ADMIN'] }
  },

  // ── Managed Databases section ────────────────────────────────────
  {
    path: 'databases',
    loadComponent: () => import('./features/databases/databases.component').then(m => m.DatabasesComponent),
    canActivate: [AuthGuard],
    data: { roles: ['DATABASE_VIEW', 'DATABASE_CREATE', 'DATABASE_MANAGE', 'ADMIN'] }
  },
  // Creating requires at least DATABASE_CREATE
  {
    path: 'databases/create',
    loadComponent: () => import('./features/databases/components/database-wizard-container/database-wizard-container.component').then(m => m.DatabaseWizardContainerComponent),
    canActivate: [AuthGuard],
    data: { roles: ['DATABASE_CREATE', 'DATABASE_MANAGE', 'ADMIN'] }
  },
  {
    path: 'databases/:ref',
    loadComponent: () => import('./features/databases/components/database-detail/database-detail.component').then(m => m.DatabaseDetailComponent),
    canActivate: [AuthGuard],
    data: { roles: ['DATABASE_VIEW', 'DATABASE_CREATE', 'DATABASE_MANAGE', 'ADMIN'] }
  },

  // ── Container Registry section ───────────────────────────────────
  {
    path: 'container-registry',
    loadComponent: () => import('./features/container-registry/container-registry.component').then(m => m.ContainerRegistryComponent),
    canActivate: [AuthGuard],
    data: { roles: ['REGISTRY_PULL', 'REGISTRY_PUSH', 'REGISTRY_MANAGE', 'ADMIN'] }
  },

  // ── Hosting Servers (ADMIN only) ─────────────────────────────────
  {
    path: 'vps',
    loadComponent: () => import('./features/vps/vps.component').then(m => m.VpsComponent),
    canActivate: [AuthGuard],
    data: { roles: ['ADMIN'] }
  },

  // ── Monitoring (any authenticated user) ──────────────────────────
  {
    path: 'monitoring',
    loadComponent: () => import('./features/monitoring/monitoring.component').then(m => m.MonitoringComponent),
    canActivate: [AuthGuard]
  },

  // ── Access Denied ────────────────────────────────────────────────
  {
    path: '403',
    loadComponent: () => import('./features/access-denied/access-denied.component').then(m => m.AccessDeniedComponent)
  },

  // ── Unauthorized (legacy route, redirect to 403) ────────────────
  {
    path: 'unauthorized',
    redirectTo: '/403',
    pathMatch: 'full'
  },

  // ── Default & fallback ───────────────────────────────────────────
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: '**',
    loadComponent: () => import('./features/page-not-found/page-not-found.component').then(m => m.PageNotFoundComponent)
  }
];
