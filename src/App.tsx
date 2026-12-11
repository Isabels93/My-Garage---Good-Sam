import { useEffect, useMemo, useRef, useState } from "react";
import { INITIAL_VEHICLES, VEHICLE_IMAGES } from "./mockData";
import { enrollProtection, lookupVehicle } from "./services";
import type { Page, ProtectionKey, Vehicle, VehicleDraft, VehicleType } from "./types";

const STORAGE_KEY = "goodsam-garage-demo-v1";
const sidebarItems = [
  ["settings", "Membership Details"],
  ["user", "Profile"],
  ["star", "Rewards"],
  ["car", "My Garage"],
  ["map", "Travel Planner"],
  ["bolt", "Camp Reservations"],
  ["mail", "Email Preferences"],
  ["users", "Community"],
];

const productContent: Record<
  ProtectionKey,
  { name: string; short: string; description: string; icon: string }
> = {
  roadside: {
    name: "Roadside Assistance",
    short: "Help for unexpected breakdowns and roadside emergencies.",
    description:
      "Get support when you need a tow, jump start, tire change, fuel delivery, or lockout assistance.",
    icon: "road",
  },
  insurance: {
    name: "Insurance",
    short: "Explore available insurance options for this vehicle.",
    description:
      "Review vehicle-specific insurance options designed for the way you travel and the vehicle you own.",
    icon: "shield",
  },
  tireWheel: {
    name: "Tire & Wheel Protection",
    short: "Protection for unexpected tire and wheel damage.",
    description:
      "Explore coverage for damage caused by road hazards such as potholes, nails, glass, and debris.",
    icon: "tire",
  },
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const paths: Record<string, React.ReactNode> = {
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19 13.5v-3l-2-.7-.7-1.7.9-1.9-2.1-2.1-1.9.9-1.7-.7-.7-2h-3l-.7 2-1.7.7-1.9-.9-2.1 2.1.9 1.9-.7 1.7-2 .7v3l2 .7.7 1.7-.9 1.9 2.1 2.1 1.9-.9 1.7.7.7 2h3l.7-2 1.7-.7 1.9.9 2.1-2.1-.9-1.9.7-1.7z" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M18 8a4 4 0 0 1 0 7M22 21v-2a4 4 0 0 0-3-3.8" />
      </>
    ),
    star: <path d="m12 2 3 6 6.5 1-4.7 4.6 1.1 6.5-5.9-3.1-5.9 3.1 1.1-6.5L2.5 9 9 8z" />,
    car: (
      <>
        <path d="m5 11 1.5-4h11l1.5 4" />
        <path d="M3 11h18v7H3z" />
        <circle cx="6.5" cy="18" r="1.5" />
        <circle cx="17.5" cy="18" r="1.5" />
      </>
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),
    bolt: <path d="m13 2-9 12h8l-1 8 9-12h-8z" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    close: (
      <>
        <path d="m5 5 14 14M19 5 5 19" />
      </>
    ),
    more: (
      <>
        <circle cx="12" cy="5" r="1" fill="currentColor" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
        <circle cx="12" cy="19" r="1" fill="currentColor" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    back: (
      <>
        <path d="m15 18-6-6 6-6" />
      </>
    ),
    road: (
      <>
        <path d="M8 21 10 3M16 21 14 3M12 7v3M12 14v3" />
      </>
    ),
    shield: <path d="M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5z" />,
    tire: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <path d="m12 8 2-4M8.5 10 5 7M8.5 14 5 17M12 16l2 4M15.5 14l3.5 3M15.5 10 19 7" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6" />
      </>
    ),
    edit: (
      <>
        <path d="m4 16-1 5 5-1L19 9l-4-4zM13 7l4 4" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function GlobalHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="global-header">
      <div className="header-inner">
        <button className="mobile-menu" onClick={onMenu} aria-label="Open account navigation">
          <Icon name="menu" size={24} />
        </button>
        <button
          className="logo-button"
          onClick={() => window.scrollTo(0, 0)}
          aria-label="Good Sam home"
        >
          <img src="/assets/ea2e27c8ca52b62b.svg" alt="Good Sam" />
        </button>
        <nav className="main-nav" aria-label="Good Sam">
          <a href="#membership">Membership & Rewards</a>
          <a href="#campgrounds">Campgrounds & Rentals</a>
          <a href="#protection">Protection Products</a>
          <a href="#loans">Loans</a>
          <a href="#valuator">RV Valuator</a>
          <a href="#service">Mobile RV Service</a>
        </nav>
        <div className="header-account">
          <span>866-205-7451</span>
          <Icon name="user" size={18} />
        </div>
      </div>
    </header>
  );
}

function AccountSidebar({ mobile, onClose }: { mobile?: boolean; onClose?: () => void }) {
  return (
    <aside className={mobile ? "sidebar mobile-sidebar" : "sidebar"} aria-label="Customer account">
      {mobile && (
        <div className="mobile-sidebar-title">
          <strong>John’s Account</strong>
          <button className="icon-button" onClick={onClose} aria-label="Close navigation">
            <Icon name="close" />
          </button>
        </div>
      )}
      <div className="account-title">John’s Account</div>
      <nav>
        {sidebarItems.map(([icon, label]) => (
          <button
            key={label}
            className={label === "My Garage" ? "sidebar-link active" : "sidebar-link"}
            onClick={label === "My Garage" ? onClose : undefined}
          >
            <Icon name={icon} size={21} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="support-block">
        <strong>Need Help?</strong>
        <p>If you have a question or need help with your account, please contact us.</p>
        <strong>Customer Service</strong>
        <p>Monday to Friday 8 AM to 9 PM ET</p>
        <a href="tel:18774663726">1-877-GOODSAM</a>
        <a href="mailto:support@example.com">Email us</a>
      </div>
    </aside>
  );
}

function Footer({ onReset }: { onReset: () => void }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <img src="/assets/c1c1dbc6adc06aae.svg" alt="Good Sam" className="footer-logo" />
          <p>Helping you make the most of every mile.</p>
        </div>
        <div>
          <strong>What we offer</strong>
          <a href="#membership">Membership</a>
          <a href="#roadside">Roadside Assistance</a>
          <a href="#insurance">Insurance</a>
          <a href="#tire">Tire & Wheel Protection</a>
        </div>
        <div>
          <strong>Support</strong>
          <a href="#about">About Us</a>
          <a href="#contact">Contact us</a>
          <a href="#account">My Account</a>
          <a href="#help">Help center</a>
        </div>
        <div>
          <strong>Our partners</strong>
          <a href="#campingworld">Camping World</a>
          <a href="#overtons">Overton’s</a>
          <button className="reset-demo" onClick={onReset}>
            Reset demo
          </button>
        </div>
      </div>
      <p className="disclosure">
        Independent portfolio demonstration. Uses simulated data and does not connect to Good Sam
        customer accounts or services.
      </p>
    </footer>
  );
}

function DemonstrationPanel({
  onReset,
  onUsePopulated,
  onUseEmpty,
}: {
  onReset: () => void;
  onUsePopulated: () => void;
  onUseEmpty: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <aside className={open ? "demo-panel open" : "demo-panel"} aria-label="Portfolio demonstration controls">
      <button className="demo-panel-toggle" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span>Portfolio demo</span><Icon name={open ? "close" : "chevron"} size={17} />
      </button>
      {open && <div className="demo-panel-content">
        <strong>My Garage — product demonstration</strong>
        <p>Explore vehicle management, protection enrollment, service records, validation, and responsive layouts using fictional data.</p>
        <div className="demo-workflows"><span>Try a workflow</span><ol><li>Add a vehicle with VIN lookup</li><li>Open a vehicle and add protection</li><li>Edit or remove a vehicle</li></ol></div>
        <div className="demo-panel-actions">
          <button className="secondary-button" onClick={onUsePopulated}>Populated state</button>
          <button className="secondary-button" onClick={onUseEmpty}>Empty state</button>
          <button className="text-button" onClick={onReset}>Reset demo</button>
          <a className="text-button" href="#case-study">Return to case study</a>
        </div>
      </div>}
    </aside>
  );
}

function ProtectionGauge({ count, compact = false }: { count: number; compact?: boolean }) {
  const status = ["No Protection", "Low Protection", "Limited Protection", "Full Protection"][
    count
  ];
  const meterAssets = [
    "/assets/62c86af44ca10953.svg",
    "/assets/6defde08154f2502.svg",
    "/assets/2d661da12c1522dc.svg",
    "/assets/d83601111b6895b6.svg",
  ];
  return (
    <div className={compact ? "gauge-wrap compact" : "gauge-wrap"}>
      <img className="gauge" src={meterAssets[count]} alt="" aria-hidden="true" />
      <div
        className="gauge-copy"
        role="img"
        aria-label={`${status}. Protection level ${count} of 3.`}
      >
        <strong>{status}</strong>
        <span>Protection Level: {count} of 3</span>
      </div>
    </div>
  );
}

function VehicleCard({
  vehicle,
  onView,
  onProtect,
  onEdit,
  onRemove,
}: {
  vehicle: Vehicle;
  onView: () => void;
  onProtect: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const count = vehicle.protection.length;
  return (
    <article className="vehicle-card">
      <div className="vehicle-image-wrap">
        <img src={vehicle.image} alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`} />
        <button
          className="overflow-button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={`Manage ${vehicle.make} ${vehicle.model}`}
        >
          <Icon name="more" />
        </button>
        {open && (
          <div className="overflow-menu">
            <button onClick={onView}>
              <Icon name="car" size={16} />
              View vehicle
            </button>
            <button onClick={onEdit}>
              <Icon name="edit" size={16} />
              Edit vehicle
            </button>
            <button className="danger" onClick={onRemove}>
              <Icon name="trash" size={16} />
              Remove vehicle
            </button>
          </div>
        )}
      </div>
      <div className="vehicle-card-body">
        <button className="vehicle-title" onClick={onView}>
          {vehicle.year} {vehicle.make} {vehicle.model}
        </button>
        <p>{vehicle.trim || "Vehicle details incomplete"}</p>
        <ProtectionGauge count={count} compact />
        <div className="card-actions">
          <button className="primary-button full" onClick={count === 3 ? onView : onProtect}>
            {count === 3 ? "View protection" : "Add protection"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Breadcrumbs({ page, onGarage }: { page: Page; onGarage: () => void }) {
  if (page.name === "garage")
    return (
      <div className="mobile-breadcrumb">
        Account <Icon name="chevron" size={14} /> My Garage
      </div>
    );
  return (
    <button className="back-link" onClick={onGarage}>
      <Icon name="back" size={16} />
      Back to My Garage
    </button>
  );
}

function GarageDashboard({
  vehicles,
  onAdd,
  onView,
  onProtect,
  onEdit,
  onRemove,
}: {
  vehicles: Vehicle[];
  onAdd: () => void;
  onView: (id: string) => void;
  onProtect: (id: string) => void;
  onEdit: (vehicle: Vehicle) => void;
  onRemove: (vehicle: Vehicle) => void;
}) {
  const [filter, setFilter] = useState<"all" | "rvs" | "cars">("all");
  const filtered = vehicles.filter(
    (vehicle) =>
      filter === "all" ||
      (filter === "cars" ? vehicle.type === "automobile" : vehicle.type !== "automobile"),
  );
  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>My Garage</h1>
          <p>Add and manage your vehicles in one place.</p>
        </div>
        <button className="primary-button" onClick={onAdd}>
          <Icon name="plus" size={17} />
          Add vehicle
        </button>
      </div>
      {vehicles.length > 0 && (
        <div className="filter-tabs" role="tablist" aria-label="Filter vehicles">
          {(["all", "rvs", "cars"] as const).map((value) => (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              onClick={() => setFilter(value)}
            >
              {value === "rvs" ? "RVs" : value[0].toUpperCase() + value.slice(1)}
            </button>
          ))}
        </div>
      )}
      {filtered.length ? (
        <div className="vehicle-grid">
          {filtered.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onView={() => onView(vehicle.id)}
              onProtect={() => onProtect(vehicle.id)}
              onEdit={() => onEdit(vehicle)}
              onRemove={() => onRemove(vehicle)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <Icon name="car" size={42} />
          </div>
          <h2>{vehicles.length ? "No vehicles match this filter" : "Your garage is ready"}</h2>
          <p>
            {vehicles.length
              ? "Choose another vehicle type to see more."
              : "Add your first vehicle to keep its details and protection in one convenient place."}
          </p>
          {!vehicles.length && (
            <button className="primary-button" onClick={onAdd}>
              <Icon name="plus" size={17} />
              Add your first vehicle
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function VehicleDetails({
  vehicle,
  onBack,
  onEdit,
  onProtect,
  onNotify,
}: {
  vehicle: Vehicle;
  onBack: () => void;
  onEdit: () => void;
  onProtect: () => void;
  onNotify: (message: string) => void;
}) {
  const [tab, setTab] = useState<"protection" | "service">("protection");
  const [records, setRecords] = useState([
    { id: "oil", title: "Oil & filter service", date: "Oct 18, 2026", provider: "Northside Honda", mileage: "18,420 mi" },
    { id: "tire", title: "Tire rotation", date: "Jul 02, 2026", provider: "Northside Honda", mileage: "15,110 mi" },
  ]);
  const associated = vehicle.protection.map((key) => productContent[key]);
  const available = (Object.keys(productContent) as ProtectionKey[]).filter(
    (key) => !vehicle.protection.includes(key),
  );
  return (
    <section className="details-page">
      <Breadcrumbs page={{ name: "details", vehicleId: vehicle.id }} onGarage={onBack} />
      <div className="vehicle-hero">
        <img src={vehicle.image} alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`} />
        <div className="vehicle-summary">
          <div className="summary-heading">
            <div>
              <h1>
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h1>
              <p>{vehicle.trim}</p>
            </div>
            <button className="text-button" onClick={onEdit}>
              Edit vehicle
            </button>
          </div>
          <dl className="vehicle-meta">
            <div>
              <dt>Nickname</dt>
              <dd>{vehicle.nickname || "Not added"}</dd>
            </div>
            <div>
              <dt>VIN</dt>
              <dd>{maskVin(vehicle.vin)}</dd>
            </div>
          </dl>
          <div className="drive-summary">
            <p>DriveShield helps you identify protection gaps and discover relevant options.</p>
            <ProtectionGauge count={vehicle.protection.length} compact />
          </div>
        </div>
      </div>
      <div className="section-tabs">
        <button className={tab === "protection" ? "active" : ""} onClick={() => setTab("protection")}>Protection</button>
        <button className={tab === "service" ? "active" : ""} onClick={() => setTab("service")}>Service records</button>
      </div>
      {tab === "service" ? (
        <section className="detail-section service-records">
          <div className="section-heading"><div><h2>Service records</h2><p>Keep a simple history of maintenance for this vehicle.</p></div><button className="primary-button" onClick={() => {
            setRecords((items) => [{ id: String(Date.now()), title: "Vehicle inspection", date: "Today", provider: "My Garage", mileage: "Mileage not added" }, ...items]);
            onNotify("Service record added.");
          }}><Icon name="plus" size={17} />Add record</button></div>
          <div className="record-list">{records.map((record) => <article className="service-record" key={record.id}><div><strong>{record.title}</strong><p>{record.provider} · {record.mileage}</p></div><div className="record-actions"><time>{record.date}</time><button className="text-button" onClick={() => { setRecords((items) => items.filter((item) => item.id !== record.id)); onNotify("Service record removed."); }}>Remove</button></div></article>)}</div>
        </section>
      ) : <>
      <section className="detail-section">
        <div className="section-heading">
          <div>
            <h2>Your protection</h2>
            <p>Products currently associated with this vehicle.</p>
          </div>
          {vehicle.protection.length < 3 && (
            <button className="primary-button" onClick={onProtect}>
              Add protection
            </button>
          )}
        </div>
        {associated.length ? (
          <div className="product-grid">
            {associated.map((product) => (
              <div className="simple-product" key={product.name}>
                <span className="status-badge success">Associated</span>
                <Icon name={product.icon} size={28} />
                <h3>{product.name}</h3>
                <p>{product.short}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="info-banner">
            No protection products are associated yet. Explore available options below.
          </div>
        )}
      </section>
      {available.length > 0 && (
        <section className="detail-section">
          <h2>Available protection</h2>
          <p>Explore options relevant to this vehicle.</p>
          <div className="product-grid">
            {available.map((key) => (
              <div className="simple-product" key={key}>
                <Icon name={productContent[key].icon} size={28} />
                <h3>{productContent[key].name}</h3>
                <p>{productContent[key].short}</p>
                <button className="text-button" onClick={onProtect}>
                  Explore protection
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      </>}
    </section>
  );
}

function ProductCard({
  productKey,
  vehicle,
  onExplore,
}: {
  productKey: ProtectionKey;
  vehicle: Vehicle;
  onExplore: () => void;
}) {
  const product = productContent[productKey];
  const associated = vehicle.protection.includes(productKey);
  const review = vehicle.eligibilityReview?.includes(productKey);
  return (
    <article className="protection-card">
      <div className="product-icon">
        <Icon name={product.icon} size={28} />
      </div>
      <div className="product-card-heading">
        <h2>{product.name}</h2>
        <span className={`status-badge ${associated ? "success" : review ? "review" : ""}`}>
          {associated
            ? "Associated protection"
            : review
              ? "Eligibility needs review"
              : "Available to explore"}
        </span>
      </div>
      <p>{product.short}</p>
      <button className={associated ? "secondary-button" : "primary-button"} onClick={onExplore}>
        {associated ? "View details" : review ? "Review eligibility" : "Explore product"}
      </button>
    </article>
  );
}

function ProtectionPage({
  vehicle,
  onBack,
  onExplore,
}: {
  vehicle: Vehicle;
  onBack: () => void;
  onExplore: (product: ProtectionKey) => void;
}) {
  return (
    <section>
      <Breadcrumbs page={{ name: "protection", vehicleId: vehicle.id }} onGarage={onBack} />
      <div className="protection-header">
        <img src={vehicle.image} alt="" />
        <div>
          <span className="eyebrow">Protection for</span>
          <h1>
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h1>
          <p>{vehicle.trim}</p>
        </div>
        <ProtectionGauge count={vehicle.protection.length} compact />
      </div>
      <div className="protection-intro">
        <h2>DriveShield protection</h2>
        <p>
          See what’s associated and explore protection options for your vehicle. This gauge counts
          associated product categories; it does not assess policy quality or coverage completeness.
        </p>
      </div>
      <div className="protection-products">
        {(Object.keys(productContent) as ProtectionKey[]).map((key) => (
          <ProductCard
            key={key}
            productKey={key}
            vehicle={vehicle}
            onExplore={() => onExplore(key)}
          />
        ))}
      </div>
    </section>
  );
}

function Dialog({
  title,
  children,
  onClose,
  wide,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const escape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [onClose]);
  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className={wide ? "dialog wide" : "dialog"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <div className="dialog-heading">
          <h2 id="dialog-title">{title}</h2>
          <button ref={closeRef} className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const emptyDraft: VehicleDraft = {
  type: "automobile",
  year: "",
  make: "",
  model: "",
  trim: "",
  nickname: "",
  vin: "",
};

function AddVehicleWizard({
  vehicles,
  onClose,
  onComplete,
  onExplore,
}: {
  vehicles: Vehicle[];
  onClose: () => void;
  onComplete: (vehicle: Vehicle) => void;
  onExplore: (vehicleId: string) => void;
}) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<VehicleDraft>(emptyDraft);
  const [selectedType, setSelectedType] = useState<"car" | "rv" | null>(null);
  const [method, setMethod] = useState<"vin" | "manual">("vin");
  const [lookupState, setLookupState] = useState<"idle" | "loading" | "error" | "found">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdVehicleId, setCreatedVehicleId] = useState("");
  const set = (key: keyof VehicleDraft, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const duplicate = vehicles.some(
    (vehicle) => vehicle.vin && draft.vin && vehicle.vin.replace(/•/g, "") === draft.vin,
  );

  const runLookup = async () => {
    if (draft.vin.length !== 17) return setErrors({ vin: "Enter all 17 VIN characters." });
    setErrors({});
    setLookupState("loading");
    try {
      const result = await lookupVehicle(draft.vin);
      setDraft((current) => ({ ...current, ...result }));
      setLookupState("found");
    } catch {
      setLookupState("error");
    }
  };
  const validateManual = () => {
    const next: Record<string, string> = {};
    if (!draft.year) next.year = "Select a year.";
    if (!draft.make.trim()) next.make = "Enter the vehicle make.";
    if (!draft.model.trim()) next.model = "Enter the vehicle model.";
    if (!draft.trim.trim()) next.trim = "Enter the vehicle trim or type.";
    setErrors(next);
    if (!Object.keys(next).length) setStep(3);
  };
  const finish = () => {
    const vehicle: Vehicle = {
      ...draft,
      id: `${draft.make}-${draft.model}-${Date.now()}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      image: VEHICLE_IMAGES[draft.type],
      protection: [],
    };
    onComplete(vehicle);
    setCreatedVehicleId(vehicle.id);
    setStep(4);
  };

  return (
    <section className="add-vehicle-page">
      {step < 4 && (
        <button className="back-link" onClick={onClose}>
          <Icon name="back" size={16} />
          Back to My Garage
        </button>
      )}
      <div className="add-vehicle-content">
        {step > 1 && step < 4 && (
          <ol className="stepper" aria-label="Progress">
            <li className={step >= 1 ? "active" : ""}>
              1<span>Type</span>
            </li>
            <li className={step >= 2 ? "active" : ""}>
              2<span>Identify</span>
            </li>
            <li className={step >= 3 ? "active" : ""}>
              3<span>Review</span>
            </li>
          </ol>
        )}
        {step === 1 && (
          <div className="wizard-panel">
            <div className="wizard-heading">
              <h1>Select a vehicle type</h1>
              <p>Select the vehicle that best matches yours.</p>
            </div>
            <div className="type-grid">
              {(
                [
                  [
                    "car",
                    "automobile",
                    "car",
                    "Add car",
                    "Park your trucks, sedans, crossovers, vans.",
                  ],
                  [
                    "rv",
                    "motorized-rv",
                    "road",
                    "Add RVs",
                    "Your digital garage for motorhomes, RVs.",
                  ],
                ] as const
              ).map(([selection, value, icon, label, copy]) => (
                <button
                  key={value}
                  className={selectedType === selection ? "type-card selected" : "type-card"}
                  onClick={() => {
                    setSelectedType(selection);
                    setDraft({ ...draft, type: value as VehicleType });
                  }}
                >
                  <Icon name={icon} size={32} />
                  <strong>{label}</strong>
                  <span>{copy}</span>
                  {selectedType === selection && (
                    <span className="selected-check">
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="dialog-actions">
              <button
                className="primary-button"
                disabled={!selectedType}
                onClick={() => setStep(2)}
              >
                Next
              </button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="wizard-panel">
            <div className="method-tabs">
              <button className={method === "vin" ? "active" : ""} onClick={() => setMethod("vin")}>
                Enter VIN
              </button>
              <button
                className={method === "manual" ? "active" : ""}
                onClick={() => setMethod("manual")}
              >
                Enter manually
              </button>
            </div>
            {method === "vin" ? (
              <div className="vin-panel">
                <label htmlFor="vin">Vehicle identification number (VIN)</label>
                <div className="vin-input-wrap">
                  <input
                    id="vin"
                    value={draft.vin}
                    maxLength={17}
                    onChange={(e) => {
                      set("vin", e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, ""));
                      setLookupState("idle");
                    }}
                    aria-describedby="vin-help vin-error"
                  />
                  <span>{draft.vin.length}/17</span>
                </div>
                <p id="vin-help" className="help-text">
                  Find the VIN near the driver-side dashboard, door jamb, registration, or insurance
                  card.
                </p>
                {errors.vin && (
                  <p id="vin-error" className="field-error">
                    {errors.vin}
                  </p>
                )}
                {duplicate && (
                  <div className="warning-banner">
                    This VIN may already be in your garage. Review the existing vehicle before
                    continuing.
                  </div>
                )}
                {lookupState === "error" && (
                  <div className="error-banner">
                    We couldn’t find that vehicle. Check the VIN or{" "}
                    <button onClick={() => setMethod("manual")}>
                      enter vehicle information manually
                    </button>
                    .
                  </div>
                )}
                {lookupState === "found" && (
                  <div className="success-banner">
                    <Icon name="check" size={18} />
                    Vehicle found: {draft.year} {draft.make} {draft.model} {draft.trim}
                  </div>
                )}
                <div className="dialog-actions">
                  <button className="secondary-button" onClick={() => setStep(1)}>
                    Back
                  </button>
                  {lookupState === "found" ? (
                    <button className="primary-button" onClick={() => setStep(3)}>
                      Continue
                    </button>
                  ) : (
                    <button
                      className="primary-button"
                      disabled={lookupState === "loading"}
                      onClick={runLookup}
                    >
                      {lookupState === "loading" ? "Looking up vehicle…" : "Look up vehicle"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <ManualFields
                draft={draft}
                set={set}
                errors={errors}
                onBack={() => setStep(1)}
                onContinue={validateManual}
              />
            )}
          </div>
        )}
        {step === 3 && (
          <div className="wizard-panel">
            <div className="review-vehicle">
              <img src={VEHICLE_IMAGES[draft.type]} alt="" />
              <div>
                <span className="eyebrow">Review vehicle</span>
                <h3>
                  {draft.year} {draft.make} {draft.model}
                </h3>
                <p>{draft.trim}</p>
                <p>{draft.vin ? `VIN ending in ${draft.vin.slice(-4)}` : "VIN not provided"}</p>
              </div>
            </div>
            <div className="review-fields">
              <label>
                Vehicle nickname (optional)
                <input
                  value={draft.nickname}
                  onChange={(e) => set("nickname", e.target.value)}
                  placeholder="e.g., Weekend Cruiser"
                />
              </label>
              <button
                className="text-button"
                onClick={() => {
                  setMethod("manual");
                  setStep(2);
                }}
              >
                Edit vehicle information
              </button>
            </div>
            <div className="dialog-actions">
              <button className="secondary-button" onClick={() => setStep(2)}>
                Back
              </button>
              <button className="primary-button" onClick={finish}>
                Add to My Garage
              </button>
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="success-state">
            <div className="success-icon">
              <Icon name="check" size={34} />
            </div>
            <h3>
              {draft.year} {draft.make} {draft.model} is now in My Garage.
            </h3>
            <p>You can review its details now or explore DriveShield protection options.</p>
            <div className="success-actions">
              <button className="secondary-button" onClick={onClose}>
                Return to My Garage
              </button>
              <button className="primary-button" onClick={() => onExplore(createdVehicleId)}>
                Explore vehicle protection
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ManualFields({
  draft,
  set,
  errors,
  onBack,
  onContinue,
}: {
  draft: VehicleDraft;
  set: (key: keyof VehicleDraft, value: string) => void;
  errors: Record<string, string>;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <>
      <div className="form-grid">
        <label>
          Year
          <select value={draft.year} onChange={(e) => set("year", e.target.value)}>
            <option value="">Select year</option>
            {["2025", "2024", "2023", "2022", "2021"].map((year) => (
              <option key={year}>{year}</option>
            ))}
          </select>
          {errors.year && <span className="field-error">{errors.year}</span>}
        </label>
        <label>
          Make
          <input
            value={draft.make}
            onChange={(e) => set("make", e.target.value)}
            placeholder={draft.type === "automobile" ? "Honda" : "Winnebago"}
          />
          {errors.make && <span className="field-error">{errors.make}</span>}
        </label>
        <label>
          Model
          <input
            value={draft.model}
            onChange={(e) => set("model", e.target.value)}
            placeholder="Model"
          />
          {errors.model && <span className="field-error">{errors.model}</span>}
        </label>
        <label>
          {draft.type === "towable-rv" ? "Trailer type" : "Trim"}
          <input
            value={draft.trim}
            onChange={(e) => set("trim", e.target.value)}
            placeholder={draft.type === "motorized-rv" ? "Class C Motorhome" : "Trim or type"}
          />
          {errors.trim && <span className="field-error">{errors.trim}</span>}
        </label>
        {draft.type !== "automobile" && (
          <label>
            Length (optional)
            <input placeholder="e.g., 24 ft" />
          </label>
        )}
        <label>
          VIN (optional)
          <input
            value={draft.vin}
            maxLength={17}
            onChange={(e) => set("vin", e.target.value.toUpperCase())}
            placeholder="17-character VIN"
          />
        </label>
      </div>
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onBack}>
          Back
        </button>
        <button className="primary-button" onClick={onContinue}>
          Review vehicle
        </button>
      </div>
    </>
  );
}

function EditVehicleDialog({
  vehicle,
  onClose,
  onSave,
}: {
  vehicle: Vehicle;
  onClose: () => void;
  onSave: (vehicle: Vehicle) => void;
}) {
  const [draft, setDraft] = useState(vehicle);
  return (
    <Dialog title="Edit vehicle" onClose={onClose}>
      <div className="form-grid single">
        <label>
          Year
          <input
            value={draft.year}
            onChange={(e) => setDraft({ ...draft, year: e.target.value })}
          />
        </label>
        <label>
          Make
          <input
            value={draft.make}
            onChange={(e) => setDraft({ ...draft, make: e.target.value })}
          />
        </label>
        <label>
          Model
          <input
            value={draft.model}
            onChange={(e) => setDraft({ ...draft, model: e.target.value })}
          />
        </label>
        <label>
          Trim or type
          <input
            value={draft.trim}
            onChange={(e) => setDraft({ ...draft, trim: e.target.value })}
          />
        </label>
        <label className="span-2">
          Vehicle nickname
          <input
            value={draft.nickname}
            onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
          />
        </label>
      </div>
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onClose}>
          Cancel
        </button>
        <button className="primary-button" onClick={() => onSave(draft)}>
          Save changes
        </button>
      </div>
    </Dialog>
  );
}

function ProductDialog({
  vehicle,
  productKey,
  onClose,
  onEnroll,
}: {
  vehicle: Vehicle;
  productKey: ProtectionKey;
  onClose: () => void;
  onEnroll: () => Promise<void>;
}) {
  const product = productContent[productKey];
  const associated = vehicle.protection.includes(productKey);
  const review = vehicle.eligibilityReview?.includes(productKey);
  const [enrolling, setEnrolling] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  return (
    <Dialog title={product.name} onClose={onClose}>
      <div className="product-dialog-hero">
        <div className="product-icon large">
          <Icon name={product.icon} size={36} />
        </div>
        <div>
          <span className="eyebrow">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </span>
          <p>{product.description}</p>
        </div>
      </div>
      {associated ? (
        <div className="success-banner">
          <Icon name="check" size={18} />
          This product is already associated with your vehicle.
        </div>
      ) : review ? (
        <div className="warning-banner">
          Eligibility needs review. In a live experience, a licensed specialist would help confirm
          next steps.
        </div>
      ) : (
        <>
          <div className="demo-notice">
            <strong>Demonstration enrollment</strong>
            <p>
              No payment or personal account information will be collected. Completing this step
              only updates the prototype.
            </p>
          </div>
          <label className="confirm-check">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            I understand this is a simulated enrollment.
          </label>
        </>
      )}
      <div className="dialog-actions">
        <button className="secondary-button" onClick={onClose}>
          Close
        </button>
        {!associated && !review && (
          <button
            className="primary-button"
            disabled={enrolling || !confirmed}
            onClick={async () => {
              setEnrolling(true);
              await onEnroll();
            }}
          >
            {enrolling ? "Adding protection…" : "Complete simulated enrollment"}
          </button>
        )}
      </div>
    </Dialog>
  );
}

type ProtectionStep = "select" | "provider" | "details" | "confirm" | "success";

function ProtectionFlow({
  vehicle,
  onClose,
  onEnroll,
}: {
  vehicle: Vehicle;
  onClose: () => void;
  onEnroll: (key: ProtectionKey) => Promise<void>;
}) {
  const [step, setStep] = useState<ProtectionStep>("select");
  const [selected, setSelected] = useState<ProtectionKey | null>(null);
  const [provider, setProvider] = useState<"good-sam" | "other" | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const available = (Object.keys(productContent) as ProtectionKey[]).filter(
    (key) => !vehicle.protection.includes(key),
  );

  const chooseProduct = (key: ProtectionKey) => {
    setSelected(key);
    setStep(key === "roadside" ? "provider" : "details");
  };
  const back = () => {
    if (step === "confirm") setStep("details");
    else if (step === "details" && selected === "roadside") setStep("provider");
    else setStep("select");
  };
  const complete = async () => {
    if (!selected) return;
    setEnrolling(true);
    await onEnroll(selected);
    setEnrolling(false);
    setStep("success");
  };

  const title =
    step === "select"
      ? "Add protection Products"
      : step === "success"
        ? "Protection added"
        : selected
          ? `Add ${productContent[selected].name}`
          : "Add protection";

  return (
    <Dialog title={title} onClose={onClose}>
      {step === "select" && (
        <div className="protection-selection">
          <p className="dialog-subtitle">
            Select coverage from the list below to increase your protection level.
          </p>
          <strong className="modal-vehicle-name">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </strong>
          <ProtectionGauge count={vehicle.protection.length} compact />
          <div className="protection-option-list">
            {(Object.keys(productContent) as ProtectionKey[]).map((key) => {
              const associated = vehicle.protection.includes(key);
              return (
                <button
                  key={key}
                  className="protection-option"
                  disabled={associated}
                  onClick={() => chooseProduct(key)}
                >
                  <span>
                    <strong>{productContent[key].name}</strong>
                    <small>
                      {associated
                        ? "Already associated with this vehicle"
                        : key === "insurance"
                          ? "Add your vehicle and personal liability insurance policy"
                          : key === "roadside"
                            ? "Add your Roadside Assistance coverage policy"
                            : "Add your tire and wheel protection policy"}
                    </small>
                  </span>
                  {associated ? <Icon name="check" /> : <Icon name="plus" />}
                </button>
              );
            })}
          </div>
          {!available.length && (
            <div className="success-banner">
              <Icon name="check" size={18} />
              Full protection is already associated with this vehicle.
            </div>
          )}
        </div>
      )}

      {step === "provider" && (
        <div className="protection-form">
          <p className="dialog-subtitle">
            Tell us where your Roadside Assistance coverage is from.
          </p>
          <div className="provider-options">
            <button
              className={provider === "good-sam" ? "provider-card selected" : "provider-card"}
              onClick={() => setProvider("good-sam")}
            >
              <span className="radio-dot" />
              <span>
                <strong>Good Sam Roadside Assistance</strong>
                <small>Connect an existing Good Sam plan.</small>
              </span>
            </button>
            <button
              className={provider === "other" ? "provider-card selected" : "provider-card"}
              onClick={() => setProvider("other")}
            >
              <span className="radio-dot" />
              <span>
                <strong>Another roadside provider</strong>
                <small>Add coverage you have with another company.</small>
              </span>
            </button>
          </div>
          <div className="dialog-actions split">
            <button className="secondary-button" onClick={back}>
              Back
            </button>
            <button
              className="primary-button"
              disabled={!provider}
              onClick={() => setStep("details")}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {step === "details" && selected && (
        <div className="protection-form">
          <p className="dialog-subtitle">
            Add a few policy details so this coverage can appear in My Garage.
          </p>
          {selected === "roadside" && provider === "good-sam" ? (
            <label>
              Good Sam membership or policy number
              <input placeholder="Enter membership or policy number" />
            </label>
          ) : (
            <>
              <label>
                Provider name
                <input
                  placeholder={selected === "roadside" ? "Roadside provider" : "Insurance provider"}
                />
              </label>
              <label>
                Policy or plan number
                <input placeholder="Enter policy number" />
              </label>
            </>
          )}
          <div className="demo-notice">
            <strong>Portfolio demonstration</strong>
            <p>These details are simulated and are not sent to a provider.</p>
          </div>
          <div className="dialog-actions split">
            <button className="secondary-button" onClick={back}>
              Back
            </button>
            <button className="primary-button" onClick={() => setStep("confirm")}>
              Review
            </button>
          </div>
        </div>
      )}

      {step === "confirm" && selected && (
        <div className="protection-form">
          <div className="review-protection">
            <div className="product-icon">
              <Icon name={productContent[selected].icon} size={28} />
            </div>
            <div>
              <strong>{productContent[selected].name}</strong>
              <p>
                {selected === "roadside"
                  ? provider === "good-sam"
                    ? "Good Sam Roadside Assistance"
                    : "Non-Good Sam roadside coverage"
                  : productContent[selected].short}
              </p>
            </div>
          </div>
          <label className="confirm-check">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            I understand this is a simulated association and does not change a real policy.
          </label>
          <div className="dialog-actions split">
            <button className="secondary-button" onClick={back}>
              Back
            </button>
            <button
              className="primary-button"
              disabled={!confirmed || enrolling}
              onClick={complete}
            >
              {enrolling ? "Adding protection…" : "Add protection"}
            </button>
          </div>
        </div>
      )}

      {step === "success" && selected && (
        <div className="success-state compact-success">
          <div className="success-icon">
            <Icon name="check" size={34} />
          </div>
          <h3>{productContent[selected].name} has been added.</h3>
          <p>Your DriveShield protection level is now updated.</p>
          <button className="primary-button" onClick={onClose}>
            Done
          </button>
        </div>
      )}
    </Dialog>
  );
}

function maskVin(vin: string) {
  if (!vin) return "Not provided";
  const clean = vin.replace(/•/g, "");
  return `•••••••••••••${clean.slice(-4)}`;
}

export default function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : INITIAL_VEHICLES;
    } catch {
      return INITIAL_VEHICLES;
    }
  });
  const [page, setPage] = useState<Page>({ name: "garage" });
  const [mobileNav, setMobileNav] = useState(false);
  const [adding, setAdding] = useState(false);
  const [protectionVehicleId, setProtectionVehicleId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [removing, setRemoving] = useState<Vehicle | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(vehicles)), [vehicles]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const currentVehicle = useMemo(
    () =>
      page.name === "garage"
        ? undefined
        : vehicles.find((vehicle) => vehicle.id === page.vehicleId),
    [page, vehicles],
  );
  const showToast = (message: string) => setToast(message);
  const saveVehicle = (vehicle: Vehicle) => {
    setVehicles((items) => items.map((item) => (item.id === vehicle.id ? vehicle : item)));
    setEditing(null);
    showToast("Vehicle information updated.");
  };
  const addVehicle = (vehicle: Vehicle) => {
    setVehicles((items) => [...items, vehicle]);
    showToast("Vehicle added to My Garage.");
  };
  const removeVehicle = () => {
    if (!removing) return;
    setVehicles((items) => items.filter((item) => item.id !== removing.id));
    if (page.name !== "garage" && page.vehicleId === removing.id) setPage({ name: "garage" });
    setRemoving(null);
    showToast("Vehicle removed from My Garage.");
  };
  const reset = () => {
    setVehicles(INITIAL_VEHICLES);
    setPage({ name: "garage" });
    localStorage.removeItem(STORAGE_KEY);
    showToast("Demo restored to the original example data.");
  };

  return (
    <div className="app-shell">
      <GlobalHeader onMenu={() => setMobileNav(true)} />
      <div className="portfolio-banner" role="note">
        Interactive Portfolio Demonstration — Not a Live Good Sam Product
      </div>
      {mobileNav && (
        <div className="mobile-nav-backdrop">
          <AccountSidebar mobile onClose={() => setMobileNav(false)} />
        </div>
      )}
      <div className="mobile-breadcrumbs">
        <Breadcrumbs page={page} onGarage={() => setPage({ name: "garage" })} />
      </div>
      <div className="account-layout">
        <AccountSidebar />
        <main id="main-content">
          {adding ? (
            <AddVehicleWizard
              vehicles={vehicles}
              onClose={() => setAdding(false)}
              onComplete={addVehicle}
              onExplore={(vehicleId) => {
                setAdding(false);
                setProtectionVehicleId(vehicleId);
              }}
            />
          ) : page.name === "garage" ? (
            <GarageDashboard
              vehicles={vehicles}
              onAdd={() => setAdding(true)}
              onView={(vehicleId) => setPage({ name: "details", vehicleId })}
              onProtect={setProtectionVehicleId}
              onEdit={setEditing}
              onRemove={setRemoving}
            />
          ) : currentVehicle ? (
            <VehicleDetails
              vehicle={currentVehicle}
              onBack={() => setPage({ name: "garage" })}
              onEdit={() => setEditing(currentVehicle)}
              onProtect={() => setProtectionVehicleId(currentVehicle.id)}
              onNotify={showToast}
            />
          ) : null}
        </main>
      </div>
      <Footer onReset={reset} />
      <DemonstrationPanel
        onReset={reset}
        onUsePopulated={() => { setVehicles(INITIAL_VEHICLES); setPage({ name: "garage" }); showToast("Showing populated example data."); }}
        onUseEmpty={() => { setVehicles([]); setPage({ name: "garage" }); showToast("Showing the empty garage state."); }}
      />
      {editing && (
        <EditVehicleDialog
          vehicle={editing}
          onClose={() => setEditing(null)}
          onSave={saveVehicle}
        />
      )}
      {removing && (
        <Dialog title="Remove vehicle?" onClose={() => setRemoving(null)}>
          <div className="remove-copy">
            <p>
              Remove{" "}
              <strong>
                {removing.year} {removing.make} {removing.model}
              </strong>{" "}
              from My Garage?
            </p>
            {removing.protection.length > 0 && (
              <div className="warning-banner">
                Removing this vehicle from My Garage does not necessarily cancel associated
                protection products. Contact the product provider to make policy changes.
              </div>
            )}
          </div>
          <div className="dialog-actions">
            <button className="secondary-button" onClick={() => setRemoving(null)}>
              Keep vehicle
            </button>
            <button className="destructive-button" onClick={removeVehicle}>
              Remove vehicle
            </button>
          </div>
        </Dialog>
      )}
      {protectionVehicleId && vehicles.find((vehicle) => vehicle.id === protectionVehicleId) && (
        <ProtectionFlow
          vehicle={vehicles.find((vehicle) => vehicle.id === protectionVehicleId)!}
          onClose={() => setProtectionVehicleId(null)}
          onEnroll={async (key) => {
            await enrollProtection(key);
            setVehicles((items) =>
              items.map((vehicle) =>
                vehicle.id === protectionVehicleId
                  ? { ...vehicle, protection: [...vehicle.protection, key] }
                  : vehicle,
              ),
            );
            showToast(`${productContent[key].name} added. DriveShield status updated.`);
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={19} />
          {toast}
        </div>
      )}
    </div>
  );
}
