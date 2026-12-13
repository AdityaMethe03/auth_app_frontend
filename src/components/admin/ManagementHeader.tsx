import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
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
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedTenant = tenants.find(
    (tenant) => tenant.tenantCode === selectedTenantId,
  );

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function openOptions() {
    setIsOpen(true);
    const selectedIndex = tenants.findIndex(
      (tenant) => tenant.tenantCode === selectedTenantId,
    );
    requestAnimationFrame(() =>
      optionRefs.current[Math.max(selectedIndex, 0)]?.focus(),
    );
  }

  function selectTenant(tenantCode: string) {
    onTenantChange(tenantCode);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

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
          <div className="relative w-full sm:w-56" ref={containerRef}>
            <button
              id="management-tenant"
              ref={triggerRef}
              type="button"
              aria-label={`Select tenant${selectedTenant ? `, current tenant ${selectedTenant.name} (${selectedTenant.tenantCode})` : ""}`}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-controls="management-tenant-options"
              disabled={!tenants.length}
              onClick={() => (isOpen ? setIsOpen(false) : openOptions())}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" && !isOpen) {
                  event.preventDefault();
                  openOptions();
                }
              }}
              className="group flex h-9 w-full items-center justify-between gap-1.5 rounded-md border border-border bg-card px-2.5 text-left shadow-sm transition-all duration-200 hover:border-primary/50 hover:bg-accent/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-foreground">
                  {selectedTenant ? (
                    <>
                      {selectedTenant.name}{" "}
                      <span className="font-normal text-muted-foreground">
                        [ {selectedTenant.tenantCode} ]
                      </span>
                    </>
                  ) : "No tenants available"}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:text-foreground ${isOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isOpen && (
              <div
                id="management-tenant-options"
                role="listbox"
                aria-label="Available tenants"
                className="absolute right-0 top-full z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-xl ring-1 ring-black/5 sm:w-56"
              >
                {tenants.map((tenant, index) => {
                  const isSelected = tenant.tenantCode === selectedTenantId;
                  return (
                    <button
                      key={tenant.tenantCode}
                      ref={(element) => {
                        optionRefs.current[index] = element;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => selectTenant(tenant.tenantCode)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowDown") {
                          event.preventDefault();
                          optionRefs.current[(index + 1) % tenants.length]?.focus();
                        } else if (event.key === "ArrowUp") {
                          event.preventDefault();
                          optionRefs.current[(index - 1 + tenants.length) % tenants.length]?.focus();
                        } else if (event.key === "Escape") {
                          setIsOpen(false);
                          triggerRef.current?.focus();
                        }
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-medium">
                          {tenant.name}{" "}
                          <span className="font-normal text-muted-foreground">
                            [ {tenant.tenantCode} ]
                          </span>
                        </span>
                      </span>
                      {isSelected && (
                        <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

    </header>
  );
}

export default ManagementHeader;
