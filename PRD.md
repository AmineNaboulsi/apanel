# Product Requirements Document (PRD)
## Angular Hosting Panel (apanel)

### 1. Product Overview
The Angular Hosting Panel (`apanel`) is a web-based administration dashboard designed to manage an entire hosting infrastructure. It provides users and administrators with tools to provision, manage, and monitor Virtual Private Servers (VPS), web applications, databases, and container registries.

### 2. Tech Stack
- **Frontend Framework:** Angular 17
- **Styling:** TailwindCSS, Lucide Angular (Icons)
- **Authentication:** Keycloak (RBAC - Role Based Access Control)
- **Routing:** Angular Router with AuthGuards

### 3. Core Features & Requirements

#### 3.1 Authentication & Authorization
- **Requirement:** Secure access to the panel using Keycloak.
- **Details:** The application must protect all internal routes (dashboard, VPS, databases, etc.) using `AuthGuard`. Unauthorized users should be redirected to the login page or a dedicated `/unauthorized` route (404/403).
- **Roles:** The system will support various roles such as `admin`, `user`, `developer`, `dba`, and `vps-manager` (as hinted in route configurations).

#### 3.2 Dashboard
- **Route:** `/dashboard`
- **Requirement:** Provide a high-level overview of the hosting platform.
- **Details:** Display summary statistics, system health, and quick links to manage resources. Accessible to all authenticated users.

#### 3.3 VPS Management
- **Route:** `/vps`
- **Requirement:** Allow administrators and VPS managers to list and monitor Virtual Private Servers.
- **Details:** Display VPS instances, their statuses (running, stopped), and basic resource usage.

#### 3.4 Application & Web Site Management
- **Routes:** `/web-site`, `/applications`, `/applications/create`, `/applications/:ref`
- **Requirement:** Provide tools to deploy and manage web applications and static sites.
- **Details:** 
  - List existing applications.
  - Wizard/Form to create a new application service.
  - Detailed view of a specific application including configuration, deployments, and logs.

#### 3.5 Database Management
- **Routes:** `/databases`, `/databases/create`, `/databases/:ref`
- **Requirement:** Enable database administrators and developers to provision and manage databases.
- **Details:**
  - View all provisioned databases.
  - Provide a step-by-step wizard to create a new database instance.
  - Detailed configurations and connection strings for specific databases.

#### 3.6 Container Registry
- **Route:** `/container-registry`
- **Requirement:** Manage Docker/Container images hosted on the platform.
- **Details:** View repositories, image tags, and registry configuration. Supported for `admin` and `developer` roles.

#### 3.7 System Monitoring
- **Route:** `/monitoring`
- **Requirement:** Display detailed system metrics and logs.
- **Details:** Monitor overall platform health, container metrics, and network traffic. Supported for `admin` and `developer` roles.

### 4. User Interaction Flows
1. **Login Flow:** User authenticates via Keycloak -> Redirected to `/dashboard`.
2. **Resource Creation:** User navigates to `/applications/create` or `/databases/create` -> Fills out configuration -> Submits -> Redirected to details page.
3. **Resource Monitoring:** User navigates to `/monitoring` or specific resource details (`/applications/:ref`) to view real-time status.

### 5. Future Enhancements & Limitations
- Currently, some components might only modify local state or lack complete backend integration (to be verified during testing).
- RBAC data properties in routing (e.g., `data: { roles: [...] }`) needs to be fully validated and enforced during API calls as well.

---
*Generated based on project source and route analysis in preparation for testing phase.*
