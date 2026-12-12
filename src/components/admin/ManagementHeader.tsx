import type { Tenant } from "@/services/AuthService";

type ManagementHeaderProps = {
  title: string;
  description: string;
  isPlatformAdmin: boolean;
  tenants: Tenant[];
  selectedTenantId: string;
  onTenantChange: (tenantId: string) => void;
};

function ManagementHeader({
  title,
  description,
  isPlatformAdmin,
  tenants,
  selectedTenantId,
  onTenantChange,
}: ManagementHeaderProps) {
  return (
    <header>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        {isPlatformAdmin && (
          <label className="sr-only" htmlFor="management-tenant">
            Select tenant
          </label>
        )}
        {isPlatformAdmin && (
          <select
            id="management-tenant"
            aria-label="Select tenant"
            className="select-with-chevron h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-72"
            value={selectedTenantId}
            disabled={!tenants.length}
            onChange={(event) => onTenantChange(event.target.value)}
          >
            {tenants.length ? tenants.map((tenant) => (
              <option key={tenant.tenantCode} value={tenant.tenantCode}>
                {tenant.name} ({tenant.tenantCode})
              </option>
            )) : <option value="">No tenants available</option>}
          </select>
        )}
      </div>

    </header>
  );
}

export default ManagementHeader;
