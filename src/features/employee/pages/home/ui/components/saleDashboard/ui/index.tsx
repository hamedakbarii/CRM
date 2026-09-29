import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  CircleDollarSign,
  FileText,
  Handshake,
  MoreHorizontal,
  // Plus,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

const numberFormatter = new Intl.NumberFormat("fa-IR");

const salesTrend = [
  { month: "فروردین", value: 42 },
  { month: "اردیبهشت", value: 58 },
  { month: "خرداد", value: 51 },
  { month: "تیر", value: 64 },
  { month: "مرداد", value: 76 },
  { month: "شهریور", value: 88 },
];

const opportunities = [
  {
    title: "قرارداد پشتیبانی سالانه",
    customer: "شرکت فناوران پارس",
    amount: "۸۵۰,۰۰۰,۰۰۰",
    status: "مذاکره",
    tone: "amber",
  },
  {
    title: "تجهیزات شبکه سازمانی",
    customer: "بانک توسعه ایرانی",
    amount: "۴۲۰,۰۰۰,۰۰۰",
    status: "پیشنهاد قیمت",
    tone: "blue",
  },
  {
    title: "خدمات مشاوره فروش",
    customer: "گروه صنعتی آریا",
    amount: "۲۹۰,۰۰۰,۰۰۰",
    status: "در حال بررسی",
    tone: "violet",
  },
  {
    title: "نرم‌افزار مدیریت مشتریان",
    customer: "درمان گستر شرق",
    amount: "۶۸۰,۰۰۰,۰۰۰",
    status: "قرارداد نهایی",
    tone: "green",
  },
  {
    title: "افزایش ظرفیت مرکز تماس",
    customer: "موسسه راهکار نوین",
    amount: "۱۸۰,۰۰۰,۰۰۰",
    status: "جدید",
    tone: "cyan",
  },
];

const statusStyles: Record<string, string> = {
  amber: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
  blue: "bg-sky-50 text-sky-700 ring-1 ring-sky-100",
  violet: "bg-violet-50 text-violet-700 ring-1 ring-violet-100",
  green: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  cyan: "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-100",
};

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
      <button
        type="button"
        className="rounded-md p-1 text-slate-400 transition hover:bg-slate-50 hover:text-emerald-600"
        title="گزینه‌های بیشتر"
      >
        <MoreHorizontal size={19} />
      </button>
    </div>
  );
}

function SalesChart() {
  // ابعاد داخلی نمودار
  const width = 600;
  const height = 240;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };

  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...salesTrend.map((d) => d.value)) * 1.15;

  const points = salesTrend.map((item, index) => {
    const x = padding.left + (index / (salesTrend.length - 1)) * chartWidth;
    const y = padding.top + chartHeight - (item.value / maxValue) * chartHeight;
    return { x, y, ...item };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");

  // ناحیه زیر نمودار
  const areaPoints = [
    `${points[0].x},${padding.top + chartHeight}`,
    ...points.map((p) => `${p.x},${p.y}`),
    `${points[points.length - 1].x},${padding.top + chartHeight}`,
  ].join(" ");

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
          <p className="text-[11px] text-slate-400">مجموع فروش این دوره</p>
          <strong className="text-xl text-slate-800">
            ۳,۶۲۵,۰۰۰,۰۰۰{" "}
            <span className="text-xs font-normal text-slate-400">ریال</span>
          </strong>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-600">
          ↑ ۱۸٪ نسبت به ماه قبل
        </span>
      </div>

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
            <g key={point.month}>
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
                {point.month}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function Funnel() {
  const stages = [
    { label: "سرنخ اولیه", value: 11, width: "100%" },
    { label: "بررسی و نیازسنجی", value: 87, width: "78%" },
    { label: "ارائه پیشنهاد", value: 56, width: "58%" },
    { label: "مذاکره", value: 39, width: "42%" },
    { label: "قرارداد نهایی", value: 23, width: "28%" },
  ];

  return (
    <div className="flex-1 space-y-3 px-4 py-5 sm:px-5">
      {stages.map((stage, index) => (
        <div key={stage.label} className="flex items-center gap-3">
          <div className="w-24 shrink-0 text-[11px] text-slate-500 sm:w-28">
            {stage.label}
          </div>
          <div className="h-6 flex-1 overflow-hidden rounded-l-full bg-slate-100">
            <div
              className={`h-full rounded-l-full ${
                index % 2 ? "bg-cyan-500" : "bg-emerald-500"
              }`}
              style={{ width: stage.width }}
            />
          </div>
          <strong className="w-8 text-left text-xs text-slate-700">
            {numberFormatter.format(stage.value)}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function SalesDashboard() {
  const kpis = [
    {
      label: "تعداد سرنخ جدید",
      value: "11",
      change: "+۱۲٪ نسبت به دوره قبل",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "مبلغ فروش",
      value: "۴,۸۵۰,۰۰۰,۰۰۰",
      unit: "ریال",
      change: "+۲۴٪ نسبت به دوره قبل",
      icon: CircleDollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "تعداد قرارداد",
      value: "۳۲",
      change: "+۸٪ نسبت به دوره قبل",
      icon: Handshake,
      color: "text-cyan-600",
      bg: "bg-cyan-50",
    },
    {
      label: "میزان موفقیت",
      value: "۷۸٪",
      change: "+۵٪ نسبت به دوره قبل",
      icon: Target,
      color: "text-orange-500",
      bg: "bg-orange-50",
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
              نمای کلی عملکرد فروش در دوره جاری
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-500 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700 sm:text-xs"
            >
              <CalendarDays size={15} className="text-emerald-600" />
              <span className="hidden sm:inline">۱۴۰۴/۰۶/۰۱ تا ۱۴۰۴/۰۶/۳۱</span>
              <span className="sm:hidden">۱۴۰۴/۰۶</span>
              <ChevronDown size={13} />
            </button>

            <button
              type="button"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
              title="اعلان‌ها"
            >
              <Bell size={17} />
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="hflex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_20px_rgba(22,61,89,0.05)] transition hover:shadow-[0_6px_24px_rgba(22,61,89,0.08)]"
            >
              <div className="flex items-start justify-between">
                <span
                  className={`flex size-10 items-center justify-center rounded-xl ${kpi.bg} ${kpi.color}`}
                >
                  <kpi.icon size={21} />
                </span>
                <button
                  type="button"
                  className="rounded-md p-1 text-slate-300 transition hover:bg-slate-50 hover:text-slate-500"
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>

              <p className="mt-3 text-xs text-slate-500">{kpi.label}</p>

              <div className="mt-1 flex items-baseline gap-1">
                <strong className="text-xl text-slate-800">{kpi.value}</strong>
                {kpi.unit && (
                  <span className="text-[10px] text-slate-400">{kpi.unit}</span>
                )}
              </div>

              <p className="mt-2 text-[10px] font-medium text-emerald-600">
                {kpi.change}
              </p>
            </div>
          ))}
        </div>

        {/* Chart + Funnel */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Panel className="lg:col-span-2">
            <PanelHeading
              title="نمودار روند فروش"
              subtitle="مقایسه فروش شش ماه اخیر"
              icon={TrendingUp}
            />
            <SalesChart />
          </Panel>

          <Panel>
            <PanelHeading
              title="مراحل فروش"
              subtitle="تعداد فرصت در هر مرحله"
              icon={Target}
            />
            <Funnel />
          </Panel>
        </div>

        {/* Opportunities Table */}
        <Panel>
          <PanelHeading
            title="آخرین فرصت‌های فروش"
            subtitle="۵ فرصت به‌روزشده اخیر"
            icon={FileText}
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-right text-xs">
              <thead className="bg-slate-50 text-[10px] text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium sm:px-5">عنوان فرصت</th>
                  <th className="px-3 py-3 font-medium">مشتری</th>
                  <th className="px-3 py-3 font-medium">مبلغ (ریال)</th>
                  <th className="px-3 py-3 font-medium">مرحله</th>
                  <th className="px-4 py-3 font-medium sm:px-5">آخرین تغییر</th>
                </tr>
              </thead>

              <tbody>
                {opportunities.map((item, index) => (
                  <tr
                    key={item.title}
                    className="border-t border-slate-100 transition hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-700 sm:px-5">
                      {item.title}
                    </td>
                    <td className="px-3 py-3 text-slate-500">
                      {item.customer}
                    </td>
                    <td className="px-3 py-3 text-slate-600">{item.amount}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block rounded-full px-2 py-1 text-[10px] ${
                          statusStyles[item.tone]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 sm:px-5">
                      {numberFormatter.format(index + 1)} ساعت پیش
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            className="flex w-full items-center justify-center gap-1 border-t border-slate-100 py-3 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-50"
          >
            مشاهده همه فرصت‌ها <ChevronLeft size={14} />
          </button>
        </Panel>

        {/* Floating Action Button */}
        {/* <button
          type="button"
          className="fixed bottom-5 left-5 z-50 flex size-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-95"
          title="افزودن فرصت فروش"
        >
          <Plus size={22} />
        </button> */}
      </div>
    </div>
  );
}
