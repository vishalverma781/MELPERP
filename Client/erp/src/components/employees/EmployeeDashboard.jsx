import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";
import {
  FaCalendarAlt,
  FaBug,
  FaMoneyCheckAlt,
  FaMapMarkerAlt,
  FaChartBar,
  FaChartPie,
  FaCheckCircle,
} from "react-icons/fa";
import { motion } from "framer-motion";

// Executive Corporate Color Palette for Employee Workspace
const EMPLOYEE_PALETTE = [
  { name: "Attendance", color: "#4f46e5", bg: "bg-indigo-50", text: "text-indigo-600", border: "border-indigo-100" },
  { name: "Leaves", color: "#f43f5e", bg: "bg-rose-50", text: "text-rose-600", border: "border-rose-100" },
  { name: "Track Issues", color: "#0ea5e9", bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-100" },
  { name: "Payrolls", color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100" },
];

// Modern Minimalist Custom Tooltip
const CleanTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-slate-700/60 text-xs">
        <p className="font-semibold text-slate-300">{label || data.name}</p>
        <p className="font-bold text-white text-sm mt-0.5 flex items-center gap-1.5">
          <span>{data.value}</span>
          <span className="text-slate-400 font-normal text-xs">records</span>
        </p>
      </div>
    );
  }
  return null;
};

const EmployeeDashboardFull = ({ setActivePage }) => {
  const [stats, setStats] = useState({
    attendance: 0,
    leaves: 0,
    trackIssues: 0,
    payrolls: 0,
  });
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/dashboard/employee-counts`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setStats(res.data);
      } catch (err) {
        console.error("Error fetching employee dashboard data:", err);
      }
    };

    fetchData();

    // Set current date in professional format
    const today = new Date();
    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    setCurrentDate(today.toLocaleDateString("en-US", options));
  }, []);

  const barData = [
    { name: "Attendance", count: stats.attendance || 0 },
    { name: "Leaves", count: stats.leaves || 0 },
    { name: "Track Issues", count: stats.trackIssues || 0 },
    { name: "Payrolls", count: stats.payrolls || 0 },
  ];

  const pieData = [
    { name: "Attendance", value: stats.attendance || 0 },
    { name: "Leaves", value: stats.leaves || 0 },
    { name: "Track Issues", value: stats.trackIssues || 0 },
    { name: "Payrolls", value: stats.payrolls || 0 },
  ];

  const totalUnits =
    (stats.attendance || 0) +
    (stats.leaves || 0) +
    (stats.trackIssues || 0) +
    (stats.payrolls || 0);

  const cards = [
    {
      title: "Attendance",
      value: stats.attendance || 0,
      icon: <FaCalendarAlt size={18} />,
      color: "from-blue-600 to-indigo-600",
      action: "Mark Attendance",
    },
    {
      title: "Leaves",
      value: stats.leaves || 0,
      icon: <FaCalendarAlt size={18} />,
      color: "from-rose-500 to-red-600",
      action: "Apply Leave",
    },
    {
      title: "Track Issues",
      value: stats.trackIssues || 0,
      icon: <FaBug size={18} />,
      color: "from-sky-500 to-blue-600",
      action: "Track Issue",
    },
    {
      title: "Payrolls",
      value: stats.payrolls || 0,
      icon: <FaMoneyCheckAlt size={18} />,
      color: "from-emerald-500 to-teal-600",
      action: "Payrolls",
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 20 } },
  };

  const chartVariants = {
    hidden: { opacity: 0, scale: 0.96 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 150, damping: 20 } },
  };

  return (
    <div className="w-full min-h-[calc(100vh-72px)] md:h-[calc(100vh-72px)] bg-[#f8fafc] p-2.5 sm:p-3 lg:p-4 flex flex-col justify-between overflow-y-auto md:overflow-hidden relative">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-indigo-50/60 to-transparent -z-10 pointer-events-none"></div>

      {/* Header Banner */}
      <div className="w-full bg-white/80 backdrop-blur-md px-4 py-2 sm:py-2.5 mb-2
                      shadow-xs rounded-xl border border-slate-200/80
                      flex flex-col sm:flex-row justify-between items-center relative overflow-hidden z-10 shrink-0">
        <div className="z-10 text-center sm:text-left">
          <h1 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight leading-tight">
            MahakalInfra Esolution <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Pvt. Ltd.</span>
          </h1>
          <p className="text-slate-500 text-[11px] font-medium flex items-center justify-center sm:justify-start gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Employee Workspace Overview
          </p>
        </div>

        <div className="z-10 mt-1.5 sm:mt-0 flex items-center gap-2">
          {/* Quick Attendance Check-in Button */}
          <button
            onClick={() => setActivePage && setActivePage("Mark Attendance")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <FaMapMarkerAlt size={12} className="animate-bounce" />
            <span>Mark Attendance</span>
          </button>

          {/* Date Badge */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 text-slate-700 px-3 py-1 rounded-lg text-xs font-semibold shadow-xs">
            <div className="p-1 bg-indigo-50 rounded text-indigo-600">
              <FaCalendarAlt size={12} />
            </div>
            <span className="text-[11px]">{currentDate}</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Strip (4 Cards) */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-2 z-10 relative shrink-0"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {cards.map((card, idx) => (
          <motion.div
            key={idx}
            variants={cardVariants}
            onClick={() => {
              if (card.action && setActivePage) {
                setActivePage(card.action);
              }
            }}
            className="relative overflow-hidden bg-white p-2.5 rounded-xl shadow-xs border border-slate-200/80 hover:shadow-md hover:border-slate-300 transition-all duration-200 group cursor-pointer"
          >
            <div className={`absolute -right-3 -top-3 w-12 h-12 rounded-full bg-gradient-to-br ${card.color} opacity-10 group-hover:opacity-15 transition-opacity`}></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="min-w-0 mr-1">
                <p className="text-slate-500 text-[11px] font-semibold truncate leading-tight">{card.title}</p>
                <h3 className="text-lg sm:text-xl font-black text-slate-800 mt-0.5 tracking-tight leading-none">{card.value}</h3>
              </div>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br ${card.color} text-white shadow-xs shrink-0`}>
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Executive Analytics Section (3 Clean Professional Cards Filling Remaining Height) */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 z-10 relative flex-1 min-h-0 w-full pb-6 md:pb-0"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Card 1: Activity Stats (Clean Modern Bar Chart) */}
        <motion.div
          variants={chartVariants}
          className="bg-white p-3 sm:p-3.5 rounded-xl shadow-xs border border-slate-200/80 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden min-h-[250px] md:min-h-0 md:h-full"
        >
          <div className="flex items-center justify-between mb-1 shrink-0">
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <FaChartBar className="text-indigo-600 text-xs sm:text-sm" />
                Workforce Metrics
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Activity &amp; records tracking</p>
            </div>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-semibold rounded border border-indigo-100">
              Metrics
            </span>
          </div>

          <div className="flex-1 min-h-[130px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 8, right: 6, left: -26, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 500 }}
                  dy={4}
                />
                <YAxis
                  stroke="#94a3b8"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 500 }}
                />
                <Tooltip
                  content={<CleanTooltip />}
                  cursor={{ fill: 'rgba(241, 245, 249, 0.7)', rx: 4 }}
                />
                <Bar
                  dataKey="count"
                  radius={[4, 4, 0, 0]}
                  barSize={24}
                >
                  {barData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={EMPLOYEE_PALETTE[index % EMPLOYEE_PALETTE.length].color}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Metrics Footer */}
          <div className="grid grid-cols-3 gap-1 mt-1 pt-1.5 border-t border-slate-100 text-center shrink-0">
            <div className="py-0.5 px-1 bg-slate-50 rounded border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Top Stat</p>
              <p className="text-[11px] font-bold text-slate-800">Attendance</p>
            </div>
            <div className="py-0.5 px-1 bg-slate-50 rounded border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Average</p>
              <p className="text-[11px] font-bold text-slate-800">{(totalUnits / 4).toFixed(1)}</p>
            </div>
            <div className="py-0.5 px-1 bg-slate-50 rounded border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Total</p>
              <p className="text-[11px] font-bold text-slate-800">{totalUnits}</p>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Status Breakdown (Executive Donut Chart) */}
        <motion.div
          variants={chartVariants}
          className="bg-white p-3 sm:p-3.5 rounded-xl shadow-xs border border-slate-200/80 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden min-h-[250px] md:min-h-0 md:h-full"
        >
          <div className="flex items-center justify-between mb-1 shrink-0">
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <FaChartPie className="text-sky-600 text-xs sm:text-sm" />
                Distribution Overview
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Activity share &amp; proportions</p>
            </div>
            <span className="px-2 py-0.5 bg-sky-50 text-sky-700 text-[10px] font-semibold rounded border border-sky-100">
              Share
            </span>
          </div>

          <div className="flex-1 min-h-[120px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={64}
                  paddingAngle={3}
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`donut-cell-${index}`}
                      fill={EMPLOYEE_PALETTE[index % EMPLOYEE_PALETTE.length].color}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CleanTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Clean Minimalist Center Label */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-lg font-black text-slate-800 tracking-tight leading-none">{totalUnits}</span>
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">Total</span>
            </div>
          </div>

          {/* Micro Legend Table */}
          <div className="grid grid-cols-2 gap-1 mt-1 pt-1.5 border-t border-slate-100 shrink-0">
            {pieData.map((item, idx) => {
              const theme = EMPLOYEE_PALETTE[idx % EMPLOYEE_PALETTE.length];
              const percent = totalUnits > 0 ? Math.round((item.value / totalUnits) * 100) : 0;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between px-1.5 py-0.5 rounded bg-slate-50/80 border border-slate-100/70 text-[10px]"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: theme.color }}
                    />
                    <span className="text-slate-600 font-medium truncate">{item.name}</span>
                  </div>
                  <div className="text-right shrink-0 ml-1">
                    <span className="font-semibold text-slate-800">{item.value}</span>
                    <span className="text-[9px] text-slate-400 ml-0.5">({percent}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Card 3: Operational Trajectory (Smooth Spline Area Chart) */}
        <motion.div
          variants={chartVariants}
          className="bg-white p-3 sm:p-3.5 rounded-xl shadow-xs border border-slate-200/80 hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden min-h-[250px] md:min-h-0 md:h-full"
        >
          <div className="flex items-center justify-between mb-1 shrink-0">
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                <FaCheckCircle className="text-emerald-600 text-xs sm:text-sm" />
                Operational Velocity
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Trajectory curve &amp; trends</p>
            </div>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded border border-emerald-100">
              Live Sync
            </span>
          </div>

          <div className="flex-1 min-h-[130px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={barData}
                margin={{ top: 8, right: 6, left: -26, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="areaGradientEmployee" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 500 }}
                  dy={4}
                />
                <YAxis
                  stroke="#94a3b8"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: '#64748b', fontWeight: 500 }}
                />
                <Tooltip content={<CleanTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fill="url(#areaGradientEmployee)"
                  dot={{ r: 3, fill: "#ffffff", stroke: "#4f46e5", strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: "#4f46e5", stroke: "#ffffff", strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Velocity Footer */}
          <div className="grid grid-cols-3 gap-1 mt-1 pt-1.5 border-t border-slate-100 text-center shrink-0">
            <div className="py-0.5 px-1 bg-slate-50 rounded border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Attendance</p>
              <p className="text-[11px] font-bold text-emerald-600">Active</p>
            </div>
            <div className="py-0.5 px-1 bg-slate-50 rounded border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Records</p>
              <p className="text-[11px] font-bold text-slate-800">Verified</p>
            </div>
            <div className="py-0.5 px-1 bg-slate-50 rounded border border-slate-100">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Sync</p>
              <p className="text-[11px] font-bold text-indigo-600">Real-time</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default EmployeeDashboardFull;
