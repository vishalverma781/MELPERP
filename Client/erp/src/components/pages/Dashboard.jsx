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
  CartesianGrid
} from "recharts";
import {
  FaUsers,
  FaProjectDiagram,
  FaBuilding,
  FaUserTie,
  FaUserShield,
  FaCalendarAlt,
  FaChartBar,
  FaChartPie,
  FaCheckCircle
} from "react-icons/fa";
import { motion } from "framer-motion";

// Executive Corporate Color Palette
const CORPORATE_PALETTE = [
  { name: "Employees", color: "#4f46e5", bg: "bg-indigo-50", text: "text-indigo-600", border: "border-indigo-100" },
  { name: "Engineers", color: "#0ea5e9", bg: "bg-sky-50", text: "text-sky-600", border: "border-sky-100" },
  { name: "Projects", color: "#8b5cf6", bg: "bg-purple-50", text: "text-purple-600", border: "border-purple-100" },
  { name: "Plazas", color: "#f59e0b", bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-100" },
  { name: "Roles", color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-100" },
  { name: "Admins", color: "#64748b", bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200" },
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
          <span className="text-slate-400 font-normal text-xs">units</span>
        </p>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    employees: 0,
    engineers: 0,
    projects: 0,
    plazas: 0,
    roles: 0,
    admins: 0,
  });

  const [currentDate, setCurrentDate] = useState("");

  const PREMIUM_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/dashboard/counts`);
        const count = res.data.employees;
        setStats({
          employees: count,
          engineers: count,
          projects: res.data.projects,
          plazas: res.data.plazas,
          roles: res.data.roles,
          admins: res.data.admins,
        });
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };

    fetchData();
    const today = new Date();
    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    setCurrentDate(today.toLocaleDateString("en-US", options));
  }, []);

  const barData = [
    { name: "Employees", count: stats.employees },
    { name: "Engineers", count: stats.engineers },
    { name: "Projects", count: stats.projects },
    { name: "Plazas", count: stats.plazas },
    { name: "Roles", count: stats.roles },
    { name: "Admins", count: stats.admins },
  ];

  const pieData = [
    { name: "Employees", value: stats.employees },
    { name: "Engineers", value: stats.engineers },
    { name: "Projects", value: stats.projects },
    { name: "Plazas", value: stats.plazas },
    { name: "Roles", value: stats.roles },
    { name: "Admins", value: stats.admins },
  ];

  const cards = [
    { title: "Total Employees", value: stats.employees, icon: <FaUsers size={22} />, color: "from-blue-600 to-indigo-600", shadow: "shadow-blue-500/40", bg: "bg-blue-50 text-blue-600" },
    { title: "Engineers", value: stats.engineers, icon: <FaUserTie size={22} />, color: "from-emerald-500 to-teal-500", shadow: "shadow-emerald-500/40", bg: "bg-emerald-50 text-emerald-600" },
    { title: "Active Projects", value: stats.projects, icon: <FaProjectDiagram size={22} />, color: "from-violet-600 to-purple-600", shadow: "shadow-purple-500/40", bg: "bg-violet-50 text-violet-600" },
    { title: "Plazas", value: stats.plazas, icon: <FaBuilding size={22} />, color: "from-amber-500 to-orange-500", shadow: "shadow-orange-500/40", bg: "bg-amber-50 text-amber-600" },
    { title: "User Roles", value: stats.roles, icon: <FaUserShield size={22} />, color: "from-pink-500 to-rose-500", shadow: "shadow-pink-500/40", bg: "bg-pink-50 text-pink-600" },
    { title: "Admins", value: stats.admins, icon: <FaUserShield size={22} />, color: "from-red-500 to-rose-600", shadow: "shadow-red-500/40", bg: "bg-red-50 text-red-600" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 20 } },
  };

  const chartVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 150, damping: 20 } },
  };

  const totalUnits =
    (stats.employees || 0) +
    (stats.engineers || 0) +
    (stats.projects || 0) +
    (stats.plazas || 0) +
    (stats.roles || 0) +
    (stats.admins || 0);

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Premium Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50/80 to-transparent -z-10 pointer-events-none"></div>

      <motion.div
        animate={{ scale: [1, 1.2, 1], x: [0, 50, 0], y: [0, 30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-10 right-10 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"
      />

      <motion.div
        animate={{ scale: [1, 1.3, 1], x: [0, -40, 0], y: [0, -50, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute top-40 right-60 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"
      />

      <motion.div
        animate={{ scale: [1, 1.1, 1], x: [0, 60, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        className="absolute bottom-20 left-10 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 pointer-events-none"
      />

      {/* Header */}
      <div className="w-full bg-white/70 backdrop-blur-xl px-4 sm:px-8 py-4 sm:py-6 mb-6 sm:mb-8 
                      shadow-sm rounded-2xl sm:rounded-3xl border border-white
                      flex flex-col sm:flex-row justify-between items-center relative overflow-hidden z-10">

        <div className="z-10 text-center sm:text-left">
          <h1 className="text-xl sm:text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight">
            MahakalInfra Esolution <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Pvt. Ltd.</span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1 sm:mt-2 font-medium flex items-center justify-center sm:justify-start gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Live Dashboard Overview
          </p>
        </div>

        <div className="z-10 mt-3 sm:mt-0 flex items-center gap-2 sm:gap-3 
                        bg-white border border-slate-100 text-slate-700
                        px-3.5 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl 
                        text-xs sm:text-sm font-semibold shadow-sm
                        hover:shadow-md hover:border-indigo-100 transition-all duration-300 cursor-default">
          <div className="p-1.5 sm:p-2 bg-indigo-50 rounded-lg sm:rounded-xl text-indigo-600 shadow-inner">
            <FaCalendarAlt size={14} />
          </div>
          <span>{currentDate}</span>
        </div>
      </div>

      {/* Cards */}
      <motion.div
        className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-6 mb-6 sm:mb-8 z-10 relative"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {cards.map((card, idx) => (
          <motion.div
            key={idx}
            variants={cardVariants}
            className="relative overflow-hidden bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
          >
            {/* Subtle background glow */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${card.color} opacity-10 group-hover:opacity-20 transition-opacity duration-300`}></div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 text-sm font-medium">{card.title}</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-1">{card.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${card.color} text-white shadow-lg ${card.shadow}`}>
                {card.icon}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Executive Analytics Section (3 Clean Professional Cards) */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 z-10 relative pb-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Card 1: Company Growth (Clean Modern Bar Chart) */}
        <motion.div
          variants={chartVariants}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <FaChartBar className="text-indigo-600 text-base" />
                  Company Growth
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Workforce &amp; asset distribution</p>
              </div>
              <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-md border border-indigo-100">
                Metrics
              </span>
            </div>

            <div className="w-full h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barData}
                  margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#94a3b8"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                    dy={8}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                  />
                  <Tooltip
                    content={<CleanTooltip />}
                    cursor={{ fill: 'rgba(241, 245, 249, 0.7)', rx: 6 }}
                  />
                  <Bar
                    dataKey="count"
                    radius={[6, 6, 0, 0]}
                    barSize={26}
                  >
                    {barData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CORPORATE_PALETTE[index % CORPORATE_PALETTE.length].color}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Metrics Footer */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-center">
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Top Stat</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">Employees</p>
            </div>
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Average</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{(totalUnits / 6).toFixed(1)}</p>
            </div>
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total Units</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">{totalUnits}</p>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Team Composition (Executive Donut Chart) */}
        <motion.div
          variants={chartVariants}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <FaChartPie className="text-sky-600 text-base" />
                  Team Composition
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Category breakdown &amp; share</p>
              </div>
              <span className="px-2.5 py-1 bg-sky-50 text-sky-700 text-xs font-semibold rounded-md border border-sky-100">
                Share
              </span>
            </div>

            <div className="w-full h-[190px] relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={3}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`donut-cell-${index}`}
                        fill={CORPORATE_PALETTE[index % CORPORATE_PALETTE.length].color}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CleanTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Clean Minimalist Center Label */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-2xl font-bold text-slate-800 tracking-tight">{totalUnits}</span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
              </div>
            </div>
          </div>

          {/* Micro Legend Table */}
          <div className="grid grid-cols-2 gap-1.5 mt-2 pt-3 border-t border-slate-100">
            {pieData.map((item, idx) => {
              const theme = CORPORATE_PALETTE[idx % CORPORATE_PALETTE.length];
              const percent = totalUnits > 0 ? Math.round((item.value / totalUnits) * 100) : 0;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-slate-50/70 border border-slate-100/80 text-xs"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: theme.color }}
                    />
                    <span className="text-slate-600 font-medium truncate text-[11px]">{item.name}</span>
                  </div>
                  <div className="text-right shrink-0 ml-1">
                    <span className="font-semibold text-slate-800 text-[11px]">{item.value}</span>
                    <span className="text-[10px] text-slate-400 ml-1">({percent}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Card 3: Operational Velocity & Trajectory (Smooth Spline Area Chart) */}
        <motion.div
          variants={chartVariants}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                  <FaCheckCircle className="text-emerald-600 text-base" />
                  Operational Velocity
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Volumetric activity trajectory</p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-md border border-emerald-100">
                Live Sync
              </span>
            </div>

            <div className="w-full h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={barData}
                  margin={{ top: 15, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="areaGradientCorporate" x1="0" y1="0" x2="0" y2="1">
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
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                    dy={8}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                  />
                  <Tooltip content={<CleanTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fill="url(#areaGradientCorporate)"
                    dot={{ r: 3.5, fill: "#ffffff", stroke: "#4f46e5", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#4f46e5", stroke: "#ffffff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Velocity Footer */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-center">
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Health</p>
              <p className="text-xs font-bold text-emerald-600 mt-0.5">100% Active</p>
            </div>
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Allocation</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">Optimal</p>
            </div>
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Sync</p>
              <p className="text-xs font-bold text-indigo-600 mt-0.5">Real-time</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
