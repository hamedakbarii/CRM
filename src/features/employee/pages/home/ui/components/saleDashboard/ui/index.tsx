/* eslint-disable react-hooks/set-state-in-effect */
import {
  CircleDollarSign,
  FileText,
  // MoreHorizontal,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getCustomerStatistics,
  getInvoiceStatistics,
  getRevenueStatistics,
} from "../../../../services";

interface ICustomerStatistics {
  totalCustomers: number;
  activeCustomers: number;
  newCustomersThisMonth: number;
  averageCustomerLifetimeValue: number;
}
interface IRevenueByDate {
  date: string;
  revenue: number;
}
interface IRevenueByProduct {
  productName: string;
  revenue: number;
}
interface IInvoiceStatistics {
  totalInvoices: number;
  totalRevenue: number;
  averageInvoiceValue: number;
  invoicesThisMonth: number;
  revenueThisMonth: number;
  invoicesByStatus: {
    status: string;
    count: number;
    totalAmount: number;
  }[];
}
interface IRevenueStatistics {
  totalRevenue: number;
  revenueLast30Days: number;
  revenueLast90Days: number;
  revenueLast365Days: number;
  revenueByProduct: IRevenueByProduct[];
  revenueByDate: IRevenueByDate[];
}

const numberFormatter = new Intl.NumberFormat("fa-IR");
const statusColors = [
  "bg-emerald-50 text-emerald-700",
  "bg-sky-50 text-sky-700",
  "bg-amber-50 text-amber-700",
  "bg-slate-100 text-slate-600",
];

const formatNumber = (value?: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? numberFormatter.format(value)
    : "—";

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_4px_20px_rgba(22,61,89,0.05)] ${className}`}
    >
      {children}
    </section>
  );
}

function PanelHeading({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle?: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5 sm:py-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
          <Icon size={17} />
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-800">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-[10px] text-slate-400">{subtitle}</p>
          )}
        </div>
      </div>
      {/* <button
        type="button"
        className="rounded-md p-1 text-slate-400 transition hover:bg-slate-50 hover:text-emerald-600"
        title="گزینه‌های بیشتر"
      >
        <MoreHorizontal size={19} />
      </button> */}
    </div>
  );
}

function SalesChart({
  data,
  totalRevenue,
}: {
  data: IRevenueByDate[];
  totalRevenue?: number;
}) {
  // ابعاد داخلی نمودار
  const width = 600;
  const height = 240;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...data.map((item) => item.revenue), 0) * 1.15 || 1;

  const points = data.map((item, index) => {
    const x =
      padding.left +
      (data.length < 2 ? 0.5 : index / (data.length - 1)) * chartWidth;
    const y =
      padding.top + chartHeight - (item.revenue / maxValue) * chartHeight;
    return { x, y, ...item };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  // ناحیه زیر نمودار
  const areaPoints =
    points.length > 0
      ? [
          `${points[0].x},${padding.top + chartHeight}`,
          ...points.map((p) => `${p.x},${p.y}`),
          `${points[points.length - 1].x},${padding.top + chartHeight}`,
        ].join(" ")
      : "";

  // خطوط افقی راهنما
  const gridLines = 4;
  const gridValues = Array.from({ length: gridLines + 1 }, (_, i) => {
    const value = (maxValue / gridLines) * i;
    const y = padding.top + chartHeight - (value / maxValue) * chartHeight;
    return { y, value: Math.round(value) };
  });

  return (
    <div className="flex-1 px-4 pb-4 pt-5 sm:px-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] text-slate-400">مجموع درآمد</p>
          <strong className="text-xl text-slate-800">
            {formatNumber(totalRevenue)}{" "}
            <span className="text-xs font-normal text-slate-400">ریال</span>
          </strong>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="flex h-48 items-center justify-center text-xs text-slate-400 sm:h-56">
          داده‌ای برای نمایش روند درآمد وجود ندارد
        </p>
      ) : (
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-48 w-full sm:h-56"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="نمودار روند فروش"
          >
            {/* گرادیان برای ناحیه زیر نمودار */}
            <defs>
              <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f9f76" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#0f9f76" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* خطوط راهنمای افقی */}
            {gridValues.map((line, i) => (
              <g key={i}>
                <line
                  x1={padding.left}
                  y1={line.y}
                  x2={width - padding.right}
                  y2={line.y}
                  stroke="#e8f0f3"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 8}
                  y={line.y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#94a3b8"
                >
                  {numberFormatter.format(line.value)}
                </text>
              </g>
            ))}

            {/* ناحیه زیر نمودار */}
            <polygon points={areaPoints} fill="url(#areaGradient)" />

            {/* خط نمودار */}
            <polyline
              points={polylinePoints}
              fill="none"
              stroke="#0f9f76"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* نقاط و برچسب‌ها */}
            {points.map((point) => (
              <g key={point.date}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="4"
                  fill="white"
                  stroke="#0f9f76"
                  strokeWidth="2.5"
                />
                <text
                  x={point.x}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  {point.date}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}

function ProductRevenue({ products }: { products: IRevenueByProduct[] }) {
  const maxRevenue = Math.max(...products.map((product) => product.revenue), 0);
  return (
    <div className="flex-1 space-y-3 px-4 py-5 sm:px-5">
      {products.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-400">
          اطلاعاتی برای محصولات ثبت نشده است
        </p>
      ) : (
        products.map((product) => (
          <div key={product.productName}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
              <span className="truncate text-slate-600">
                {product.productName}
              </span>
              <strong className="shrink-0 text-slate-700">
                {formatNumber(product.revenue)} ریال
              </strong>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: `${maxRevenue > 0 ? (product.revenue / maxRevenue) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function InvoiceStatus({
  statuses,
}: {
  statuses: IInvoiceStatistics["invoicesByStatus"];
}) {
  if (statuses.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-slate-400">
        اطلاعاتی از وضعیت فاکتورها ثبت نشده است
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-right text-xs">
        <thead className="bg-slate-50 text-[10px] text-slate-400">
          <tr>
            <th className="px-4 py-3 font-medium">وضعیت</th>
            <th className="px-3 py-3 font-medium">تعداد فاکتور</th>
            <th className="px-4 py-3 font-medium">مبلغ کل (ریال)</th>
          </tr>
        </thead>
        <tbody>
          {statuses.map((item, index) => (
            <tr key={item.status} className="border-t border-slate-100">
              <td className="px-4 py-3">
                <span
                  className={`inline-block rounded-full px-2 py-1 text-[10px] ${statusColors[index % statusColors.length]}`}
                >
                  {item.status}
                </span>
              </td>
              <td className="px-3 py-3 text-slate-600">
                {formatNumber(item.count)}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {formatNumber(item.totalAmount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SalesDashboard() {
  const [customerStatistics, setCustomerStatistics] =
    useState<ICustomerStatistics>();
  const [invoiceStatistics, setInvoiceStatistics] =
    useState<IInvoiceStatistics>();
  const [revenueStatistics, setRevenueStatistics] =
    useState<IRevenueStatistics>();

  const fetchCustomerStatistics = async () => {
    const response = await getCustomerStatistics();
    setCustomerStatistics(response?.data);
  };
  const fetchInvoiceStatistics = async () => {
    const response = await getInvoiceStatistics();
    setInvoiceStatistics(response?.data);
  };
  const fetchRevenueStatistics = async () => {
    const response = await getRevenueStatistics();
    setRevenueStatistics(response?.data);
  };

  useEffect(() => {
    fetchCustomerStatistics();
    fetchInvoiceStatistics();
    fetchRevenueStatistics();
  }, []);

  const kpis = [
    {
      label: "مجموع درآمد",
      value: revenueStatistics?.totalRevenue,
      unit: "ریال",
      icon: CircleDollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "درآمد این ماه",
      value: invoiceStatistics?.revenueThisMonth,
      unit: "ریال",
      icon: TrendingUp,
      color: "text-cyan-600",
      bg: "bg-cyan-50",
    },
    {
      label: "فاکتورهای این ماه",
      value: invoiceStatistics?.invoicesThisMonth,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "تعداد کل فاکتورها",
      value: invoiceStatistics?.totalInvoices,
      icon: FileText,
      color: "text-sky-600",
      bg: "bg-sky-50",
    },
    {
      label: "میانگین مبلغ فاکتور",
      value: invoiceStatistics?.averageInvoiceValue,
      unit: "ریال",
      icon: Target,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "مشتریان فعال",
      value: customerStatistics?.activeCustomers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "تعداد کل مشتریان",
      value: customerStatistics?.totalCustomers,
      icon: Users,
      color: "text-sky-600",
      bg: "bg-sky-50",
    },
    {
      label: "ارزش طول عمر مشتری",
      value: customerStatistics?.averageCustomerLifetimeValue,
      unit: "ریال",
      icon: Target,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "مشتریان جدید این ماه",
      value: customerStatistics?.newCustomersThisMonth,
      icon: Users,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
  ];

  return (
    <div dir="rtl" className="w-full min-w-0 bg-slate-50/60">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 p-4 sm:gap-5 sm:p-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-800 sm:text-xl">
              داشبورد فروش
            </h1>
            <p className="mt-0.5 text-[11px] text-slate-400">
              نمای کلی درآمد، فاکتورها و مشتریان
            </p>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(22,61,89,0.05)] transition hover:shadow-[0_6px_24px_rgba(22,61,89,0.08)]"
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex size-10 items-center justify-center rounded-xl ${kpi.bg} ${kpi.color}`}
                >
                  <kpi.icon size={21} />
                </span>
                {/* <button
                  type="button"
                  className="rounded-md p-1 text-slate-300 transition hover:bg-slate-50 hover:text-slate-500"
                >
                  <MoreHorizontal size={18} />
                </button> */}
              </div>

              <p className="mt-3 text-xs text-slate-500">{kpi.label}</p>

              <div className="mt-1 flex items-baseline gap-1">
                <strong className="text-xl text-slate-800">
                  {formatNumber(kpi.value)}
                </strong>
                {kpi.unit && (
                  <span className="text-[10px] text-slate-400">{kpi.unit}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Chart + Funnel */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Panel className="lg:col-span-2">
            <PanelHeading
              title="نمودار روند فروش"
              subtitle="درآمد ثبت‌شده به تفکیک تاریخ"
              icon={TrendingUp}
            />
            <SalesChart
              data={revenueStatistics?.revenueByDate ?? []}
              totalRevenue={revenueStatistics?.totalRevenue}
            />
          </Panel>

          <Panel>
            <PanelHeading
              title="درآمد محصولات"
              subtitle="مقایسه درآمد ثبت‌شده"
              icon={CircleDollarSign}
            />
            <ProductRevenue
              products={revenueStatistics?.revenueByProduct ?? []}
            />
          </Panel>
        </div>

        <Panel>
          <PanelHeading
            title="وضعیت فاکتورها"
            subtitle="تعداد و مبلغ فاکتورها به تفکیک وضعیت"
            icon={FileText}
          />
          <InvoiceStatus statuses={invoiceStatistics?.invoicesByStatus ?? []} />
        </Panel>
      </div>
    </div>
  );
}
