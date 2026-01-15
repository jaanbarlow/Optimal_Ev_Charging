import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Battery, TrendingDown, Leaf, ChevronRight, Calendar, Zap, MapPin, ChevronDown, AlertTriangle, X } from "lucide-react";
import { ResponsiveContainer, Tooltip, Line, LineChart, XAxis, YAxis, ReferenceDot } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface ChargingEvent {
  id: number;
  date: string;
  time: string;
  station: string;
  location: string;
  energyAdded: number;
  duration: string;
  cost: number;
  startSoc: number;
  endSoc: number;
  avgPower: number;
  avgTemp: number;
}

// High stress = above 80% OR avg power > 130kW
const isHighStress = (event: ChargingEvent) => event.endSoc > 80 || event.avgPower > 130;

interface MonthData {
  id: string;
  name: string;
  year: number;
  stats: {
    totalSessions: number;
    totalEnergy: number;
    totalCost: number;
    optimizedPercentage: number;
    degradationRate: number;
    avgPower: number;
    avgCharge: number;
  };
  feedback: {
    isGood: boolean;
    title: string;
    description: string;
  };
  events: ChargingEvent[];
}

// Data points in years (0.5 = 6 months, etc.)
const batteryHealthData = [
  // Historical data (your battery vs average - average is better, more dramatic gap)
  { year: 0.5, health: 96.0, avgHealth: 99.2 },
  { year: 1, health: 93.0, avgHealth: 98.5 },
  { year: 1.5, health: 90.5, avgHealth: 97.8 },
  { year: 2, health: 88.5, avgHealth: 97.0 },
  { year: 2.5, health: 87.0, avgHealth: 96.3 },
  { year: 3, health: 85.8, avgHealth: 95.6 },
  { year: 3.5, health: 84.8, avgHealth: 95.0 },
  // Current point - includes both health AND predicted to connect the lines
  { year: 3.8, health: 84.2, avgHealth: 94.6, predicted: 84.2, isCurrent: true },
  // Prediction data (only prediction from here)
  { year: 4, predicted: 83.5, avgHealth: 94.2 },
  { year: 4.25, predicted: 82.5, avgHealth: 93.8 },
  { year: 4.5, predicted: 81.5, avgHealth: 93.4 },
  { year: 4.75, predicted: 80.5, avgHealth: 93.0 },
  { year: 5, predicted: 79.5, avgHealth: 92.6 },
];

const monthlyData: MonthData[] = [
  {
    id: "dec-2025",
    name: "December",
    year: 2025,
    stats: {
      totalSessions: 14,
      totalEnergy: 412.8,
      totalCost: 116.45,
      optimizedPercentage: 85,
      degradationRate: 0.08,
      avgPower: 118,
      avgCharge: 29.5,
    },
    feedback: {
      isGood: true,
      title: "Excellent Charging Habits!",
      description: "Your charging patterns this month have been highly optimized. By avoiding frequent fast charges above 80% and maintaining moderate charging speeds, you've minimized battery stress.",
    },
    events: [
      { id: 1, date: "Dec 20, 2025", time: "14:32", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 45.2, duration: "52 min", cost: 12.80, startSoc: 22, endSoc: 85, avgPower: 112, avgTemp: 26 },
      { id: 2, date: "Dec 18, 2025", time: "09:15", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 32.8, duration: "38 min", cost: 9.25, startSoc: 35, endSoc: 80, avgPower: 98, avgTemp: 24 },
      { id: 3, date: "Dec 15, 2025", time: "18:45", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 58.4, duration: "1h 12min", cost: 16.50, startSoc: 12, endSoc: 95, avgPower: 105, avgTemp: 31 },
      { id: 4, date: "Dec 12, 2025", time: "11:20", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 28.6, duration: "32 min", cost: 8.10, startSoc: 42, endSoc: 80, avgPower: 135, avgTemp: 25 },
      { id: 5, date: "Dec 10, 2025", time: "20:05", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 25.4, duration: "28 min", cost: 7.15, startSoc: 45, endSoc: 75, avgPower: 95, avgTemp: 22 },
      { id: 6, date: "Dec 8, 2025", time: "07:30", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 30.2, duration: "34 min", cost: 8.55, startSoc: 38, endSoc: 78, avgPower: 105, avgTemp: 20 },
      { id: 7, date: "Dec 6, 2025", time: "15:45", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 22.8, duration: "26 min", cost: 6.45, startSoc: 48, endSoc: 72, avgPower: 92, avgTemp: 23 },
      { id: 8, date: "Dec 5, 2025", time: "12:00", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 35.6, duration: "40 min", cost: 10.05, startSoc: 30, endSoc: 80, avgPower: 110, avgTemp: 25 },
      { id: 9, date: "Dec 3, 2025", time: "16:20", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 28.4, duration: "32 min", cost: 8.00, startSoc: 40, endSoc: 78, avgPower: 108, avgTemp: 24 },
      { id: 10, date: "Dec 2, 2025", time: "09:50", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 42.2, duration: "48 min", cost: 11.90, startSoc: 25, endSoc: 82, avgPower: 115, avgTemp: 26 },
      { id: 11, date: "Dec 1, 2025", time: "19:15", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 18.5, duration: "22 min", cost: 5.25, startSoc: 55, endSoc: 78, avgPower: 88, avgTemp: 21 },
      { id: 12, date: "Nov 30, 2025", time: "14:00", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 15.2, duration: "18 min", cost: 4.30, startSoc: 58, endSoc: 75, avgPower: 85, avgTemp: 22 },
      { id: 13, date: "Nov 29, 2025", time: "10:30", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 14.8, duration: "17 min", cost: 4.20, startSoc: 60, endSoc: 78, avgPower: 90, avgTemp: 23 },
      { id: 14, date: "Nov 28, 2025", time: "17:40", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 14.7, duration: "17 min", cost: 4.15, startSoc: 62, endSoc: 80, avgPower: 92, avgTemp: 24 },
    ],
  },
  {
    id: "nov-2025",
    name: "November",
    year: 2025,
    stats: {
      totalSessions: 12,
      totalEnergy: 358.2,
      totalCost: 98.70,
      optimizedPercentage: 67,
      degradationRate: 0.12,
      avgPower: 142,
      avgCharge: 29.9,
    },
    feedback: {
      isGood: false,
      title: "Room for Improvement",
      description: "Several high-speed charging sessions above 90% contributed to increased battery wear. Try to limit charges to 80% when possible.",
    },
    events: [
      { id: 15, date: "Nov 26, 2025", time: "16:20", station: "QuickZap Station", location: "123 Fast Lane", energyAdded: 52.1, duration: "45 min", cost: 14.80, startSoc: 15, endSoc: 92, avgPower: 145, avgTemp: 34 },
      { id: 16, date: "Nov 24, 2025", time: "10:45", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 38.5, duration: "42 min", cost: 10.90, startSoc: 28, endSoc: 80, avgPower: 108, avgTemp: 25 },
      { id: 17, date: "Nov 22, 2025", time: "19:30", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 48.2, duration: "55 min", cost: 13.65, startSoc: 18, endSoc: 88, avgPower: 125, avgTemp: 29 },
      { id: 18, date: "Nov 20, 2025", time: "08:15", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 55.8, duration: "48 min", cost: 15.80, startSoc: 10, endSoc: 95, avgPower: 155, avgTemp: 35 },
      { id: 19, date: "Nov 17, 2025", time: "14:00", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 22.4, duration: "25 min", cost: 6.35, startSoc: 45, endSoc: 78, avgPower: 98, avgTemp: 24 },
      { id: 20, date: "Nov 14, 2025", time: "11:30", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 28.6, duration: "32 min", cost: 8.10, startSoc: 38, endSoc: 80, avgPower: 105, avgTemp: 26 },
      { id: 21, date: "Nov 12, 2025", time: "18:45", station: "QuickZap Station", location: "123 Fast Lane", energyAdded: 18.2, duration: "12 min", cost: 5.15, startSoc: 52, endSoc: 78, avgPower: 165, avgTemp: 38 },
      { id: 22, date: "Nov 9, 2025", time: "09:00", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 25.8, duration: "28 min", cost: 7.30, startSoc: 42, endSoc: 78, avgPower: 102, avgTemp: 23 },
      { id: 23, date: "Nov 6, 2025", time: "15:20", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 20.4, duration: "22 min", cost: 5.75, startSoc: 50, endSoc: 78, avgPower: 95, avgTemp: 25 },
      { id: 24, date: "Nov 4, 2025", time: "20:10", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 18.5, duration: "20 min", cost: 5.25, startSoc: 55, endSoc: 80, avgPower: 98, avgTemp: 22 },
      { id: 25, date: "Nov 2, 2025", time: "12:45", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 15.2, duration: "10 min", cost: 4.30, startSoc: 58, endSoc: 78, avgPower: 170, avgTemp: 36 },
      { id: 26, date: "Nov 1, 2025", time: "07:30", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 14.5, duration: "16 min", cost: 4.10, startSoc: 60, endSoc: 78, avgPower: 95, avgTemp: 21 },
    ],
  },
  {
    id: "oct-2025",
    name: "October",
    year: 2025,
    stats: {
      totalSessions: 16,
      totalEnergy: 445.6,
      totalCost: 125.30,
      optimizedPercentage: 81,
      degradationRate: 0.09,
      avgPower: 115,
      avgCharge: 27.9,
    },
    feedback: {
      isGood: true,
      title: "Great Month!",
      description: "You maintained excellent charging discipline with most sessions staying within the optimal 20-80% range. Keep it up!",
    },
    events: [
      { id: 27, date: "Oct 30, 2025", time: "08:15", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 35.2, duration: "38 min", cost: 9.95, startSoc: 32, endSoc: 80, avgPower: 102, avgTemp: 22 },
      { id: 28, date: "Oct 28, 2025", time: "14:00", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 42.8, duration: "48 min", cost: 12.10, startSoc: 25, endSoc: 82, avgPower: 118, avgTemp: 24 },
      { id: 29, date: "Oct 26, 2025", time: "17:30", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 29.5, duration: "32 min", cost: 8.35, startSoc: 38, endSoc: 78, avgPower: 95, avgTemp: 23 },
      { id: 30, date: "Oct 24, 2025", time: "10:45", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 32.4, duration: "36 min", cost: 9.15, startSoc: 35, endSoc: 80, avgPower: 108, avgTemp: 25 },
      { id: 31, date: "Oct 22, 2025", time: "19:00", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 25.8, duration: "28 min", cost: 7.30, startSoc: 42, endSoc: 78, avgPower: 98, avgTemp: 21 },
      { id: 32, date: "Oct 20, 2025", time: "12:30", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 38.2, duration: "42 min", cost: 10.80, startSoc: 28, endSoc: 80, avgPower: 112, avgTemp: 26 },
      { id: 33, date: "Oct 18, 2025", time: "07:45", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 22.6, duration: "25 min", cost: 6.40, startSoc: 48, endSoc: 78, avgPower: 95, avgTemp: 20 },
      { id: 34, date: "Oct 16, 2025", time: "15:15", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 28.4, duration: "32 min", cost: 8.00, startSoc: 40, endSoc: 80, avgPower: 105, avgTemp: 24 },
      { id: 35, date: "Oct 14, 2025", time: "11:00", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 18.5, duration: "20 min", cost: 5.25, startSoc: 52, endSoc: 78, avgPower: 98, avgTemp: 23 },
      { id: 36, date: "Oct 12, 2025", time: "18:20", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 35.8, duration: "40 min", cost: 10.10, startSoc: 30, endSoc: 80, avgPower: 110, avgTemp: 25 },
      { id: 37, date: "Oct 10, 2025", time: "09:30", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 20.2, duration: "22 min", cost: 5.70, startSoc: 50, endSoc: 78, avgPower: 95, avgTemp: 22 },
      { id: 38, date: "Oct 8, 2025", time: "14:45", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 30.6, duration: "34 min", cost: 8.65, startSoc: 35, endSoc: 78, avgPower: 108, avgTemp: 26 },
      { id: 39, date: "Oct 6, 2025", time: "20:00", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 24.2, duration: "26 min", cost: 6.85, startSoc: 45, endSoc: 78, avgPower: 102, avgTemp: 21 },
      { id: 40, date: "Oct 4, 2025", time: "16:30", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 26.8, duration: "30 min", cost: 7.55, startSoc: 42, endSoc: 80, avgPower: 105, avgTemp: 24 },
      { id: 41, date: "Oct 2, 2025", time: "08:00", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 18.4, duration: "20 min", cost: 5.20, startSoc: 55, endSoc: 78, avgPower: 98, avgTemp: 20 },
      { id: 42, date: "Oct 1, 2025", time: "13:15", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 16.2, duration: "18 min", cost: 4.60, startSoc: 58, endSoc: 78, avgPower: 95, avgTemp: 23 },
    ],
  },
  {
    id: "sep-2025",
    name: "September",
    year: 2025,
    stats: {
      totalSessions: 11,
      totalEnergy: 312.4,
      totalCost: 88.20,
      optimizedPercentage: 72,
      degradationRate: 0.10,
      avgPower: 122,
      avgCharge: 28.4,
    },
    feedback: {
      isGood: true,
      title: "Solid Performance",
      description: "Good charging habits overall. A few sessions went above optimal levels but the impact was minimal.",
    },
    events: [
      { id: 43, date: "Sep 28, 2025", time: "11:00", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 40.2, duration: "44 min", cost: 11.35, startSoc: 28, endSoc: 82, avgPower: 108, avgTemp: 26 },
      { id: 44, date: "Sep 26, 2025", time: "15:45", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 55.8, duration: "1h 05min", cost: 15.80, startSoc: 12, endSoc: 90, avgPower: 125, avgTemp: 30 },
      { id: 45, date: "Sep 24, 2025", time: "09:20", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 28.4, duration: "32 min", cost: 8.00, startSoc: 40, endSoc: 80, avgPower: 105, avgTemp: 25 },
      { id: 46, date: "Sep 22, 2025", time: "18:30", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 32.6, duration: "36 min", cost: 9.20, startSoc: 35, endSoc: 80, avgPower: 110, avgTemp: 24 },
      { id: 47, date: "Sep 20, 2025", time: "12:15", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 22.8, duration: "25 min", cost: 6.45, startSoc: 48, endSoc: 78, avgPower: 98, avgTemp: 26 },
      { id: 48, date: "Sep 17, 2025", time: "07:45", station: "MorningCharge", location: "789 Sunrise Ave", energyAdded: 25.2, duration: "28 min", cost: 7.10, startSoc: 45, endSoc: 80, avgPower: 102, avgTemp: 22 },
      { id: 49, date: "Sep 14, 2025", time: "14:00", station: "EcoCharge Plaza", location: "123 Main Street", energyAdded: 35.4, duration: "38 min", cost: 10.00, startSoc: 32, endSoc: 80, avgPower: 112, avgTemp: 27 },
      { id: 50, date: "Sep 11, 2025", time: "19:45", station: "PowerMax Station", location: "789 Electric Dr", energyAdded: 18.6, duration: "12 min", cost: 5.25, startSoc: 55, endSoc: 78, avgPower: 165, avgTemp: 35 },
      { id: 51, date: "Sep 8, 2025", time: "10:30", station: "GreenPower Hub", location: "456 Oak Avenue", energyAdded: 20.4, duration: "22 min", cost: 5.75, startSoc: 50, endSoc: 78, avgPower: 100, avgTemp: 24 },
      { id: 52, date: "Sep 5, 2025", time: "16:20", station: "NightCharge Hub", location: "555 Power Blvd", energyAdded: 18.2, duration: "20 min", cost: 5.15, startSoc: 52, endSoc: 78, avgPower: 98, avgTemp: 23 },
      { id: 53, date: "Sep 2, 2025", time: "08:00", station: "ChargeUp Central", location: "321 Volt Lane", energyAdded: 14.8, duration: "16 min", cost: 4.20, startSoc: 60, endSoc: 78, avgPower: 95, avgTemp: 21 },
    ],
  },
];

const ChargingHistory = () => {
  const [selectedEvent, setSelectedEvent] = useState<ChargingEvent | null>(null);
  const [openMonths, setOpenMonths] = useState<string[]>(["dec-2025"]);

  const toggleMonth = (monthId: string) => {
    setOpenMonths(prev => 
      prev.includes(monthId) 
        ? prev.filter(id => id !== monthId)
        : [...prev, monthId]
    );
  };

  const [showWarning, setShowWarning] = useState(true);

  // Current battery stats - matching the graph data at year 3.8
  const currentHealth = 84.2;
  const degradationRate = 2.8;
  const lastUpdated = "20.12.2025";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Battery Health Monitor */}
      <Card className="glass p-6 rounded-3xl overflow-hidden relative">
        {/* Header with title and legend */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-display font-semibold">Battery Health Monitor</h2>
            <p className="text-sm text-muted-foreground">Porsche Taycan 2025</p>
          </div>
          <div className="flex items-center gap-6 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[hsl(210,100%,60%)]" />
              <span className="text-muted-foreground">Your Battery</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-[hsl(210,100%,60%)]/60" />
              <span className="text-muted-foreground">Average</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 border-t-2 border-dashed border-muted-foreground" />
              <span className="text-muted-foreground">Prediction</span>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-xl border border-border bg-card/50">
            <div className="flex items-center gap-2 mb-2">
              <Battery className="w-4 h-4 text-[hsl(210,100%,60%)]" />
              <span className="text-sm text-muted-foreground">Current Health</span>
            </div>
            <p className="text-3xl font-display font-bold">{currentHealth}%</p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card/50">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-destructive" />
              <span className="text-sm text-muted-foreground">Degradation Rate</span>
            </div>
            <p className="text-3xl font-display font-bold">
              <span className="text-destructive">-{degradationRate}%</span>
              <span className="text-lg text-muted-foreground">/yr</span>
            </p>
          </div>
          <div className="p-4 rounded-xl border border-border bg-card/50">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-destructive" />
              <span className="text-sm text-muted-foreground">Last Updated</span>
            </div>
            <p className="text-3xl font-display font-bold">{lastUpdated}</p>
          </div>
        </div>

        {/* Chart */}
        <div className="h-72 w-full bg-gradient-to-b from-muted/20 to-transparent rounded-2xl p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={batteryHealthData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
              <defs>
                <linearGradient id="healthGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="hsl(142, 76%, 45%)" />
                  <stop offset="100%" stopColor="hsl(210, 100%, 55%)" />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="year" 
                axisLine={{ stroke: 'hsl(215, 15%, 25%)', strokeWidth: 1 }}
                tickLine={false}
                tick={{ fill: 'hsl(215, 15%, 60%)', fontSize: 12, fontWeight: 500 }}
                tickFormatter={(value) => `${value}y`}
                domain={[0.5, 5]}
                ticks={[1, 2, 3, 4, 5]}
              />
              <YAxis 
                domain={[75, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'hsl(215, 15%, 60%)', fontSize: 12, fontWeight: 500 }}
                tickFormatter={(value) => `${value}%`}
                ticks={[75, 80, 85, 90, 95, 100]}
                width={45}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(220, 20%, 10%)',
                  border: '1px solid hsl(220, 15%, 25%)',
                  borderRadius: '16px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  padding: '12px 16px',
                }}
                labelStyle={{ color: 'hsl(210, 20%, 95%)', fontWeight: 600, marginBottom: 4 }}
                labelFormatter={(value) => `Year ${value}`}
                formatter={(value: number, name: string) => {
                  const labels: Record<string, string> = {
                    health: 'Your Battery',
                    predicted: 'Predicted',
                    avgHealth: 'Average User'
                  };
                  return value ? [`${value.toFixed(1)}%`, labels[name] || name] : null;
                }}
              />
              {/* Average line - subtle */}
              <Line 
                type="monotone" 
                dataKey="avgHealth" 
                stroke="hsl(45, 90%, 55%)"
                strokeWidth={2}
                strokeOpacity={0.7}
                dot={false}
                connectNulls
              />
              {/* Your battery health line - gradient */}
              <Line 
                type="monotone" 
                dataKey="health" 
                stroke="url(#healthGradient)"
                strokeWidth={3}
                dot={{ fill: 'hsl(210, 100%, 55%)', strokeWidth: 2, stroke: 'hsl(220, 20%, 10%)', r: 5 }}
                activeDot={{ fill: 'hsl(210, 100%, 65%)', strokeWidth: 3, stroke: 'hsl(220, 20%, 10%)', r: 8 }}
                connectNulls
              />
              {/* Prediction line (dashed) */}
              <Line 
                type="monotone" 
                dataKey="predicted" 
                stroke="hsl(215, 15%, 50%)"
                strokeWidth={2}
                strokeDasharray="8 6"
                dot={false}
                connectNulls
              />
              {/* Current position marker - on the health line at year 3.8 */}
              <ReferenceDot 
                x={3.8} 
                y={84.2} 
                r={10} 
                fill="hsl(0, 75%, 55%)" 
                stroke="hsl(220, 20%, 10%)"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Current status label */}
        <div className="flex justify-center mt-2">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full bg-destructive" />
            <span className="text-muted-foreground">Current: Year 3.8 - 84.2%</span>
          </div>
        </div>

        {/* Warning Banner */}
        {showWarning && (
          <div className="mt-4 p-4 rounded-xl bg-warning/10 border border-warning/30 relative">
            <button 
              onClick={() => setShowWarning(false)}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-full bg-warning/20">
                <AlertTriangle className="w-5 h-5 text-warning" />
              </div>
              <div className="flex-1 pr-6">
                <p className="text-sm text-foreground">
                  Your current charging habits are accelerating battery degradation faster than average. 
                  This may negatively impact your vehicle's range over time and reduce its resale value.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Monthly History */}
      <div>
        <h3 className="text-lg font-display font-semibold mb-4">Monthly History</h3>
        <div className="space-y-3">
          {monthlyData.map((month) => (
            <Collapsible
              key={month.id}
              open={openMonths.includes(month.id)}
              onOpenChange={() => toggleMonth(month.id)}
            >
              <Card className="glass rounded-2xl overflow-hidden">
                <CollapsibleTrigger className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${month.feedback.isGood ? 'bg-success/10' : 'bg-warning/10'}`}>
                      <Calendar className={`w-5 h-5 ${month.feedback.isGood ? 'text-success' : 'text-warning'}`} />
                    </div>
                    <div className="text-left">
                      <p className="font-medium">{month.name} {month.year}</p>
                      <p className="text-sm text-muted-foreground">
                        {month.stats.totalSessions} sessions • {month.stats.totalEnergy} kWh
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`text-right ${month.feedback.isGood ? 'text-success' : 'text-warning'}`}>
                      <p className="font-display font-bold">{month.stats.optimizedPercentage}%</p>
                      <p className="text-xs opacity-80">optimized</p>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${openMonths.includes(month.id) ? 'rotate-180' : ''}`} />
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="px-4 pb-4 space-y-4">
                    {/* Feedback */}
                    <div className={`p-4 rounded-2xl ${month.feedback.isGood ? 'bg-success/10 border border-success/20' : 'bg-warning/10 border border-warning/20'}`}>
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${month.feedback.isGood ? 'bg-success/20' : 'bg-warning/20'}`}>
                          <Leaf className={`w-5 h-5 ${month.feedback.isGood ? 'text-success' : 'text-warning'}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-medium ${month.feedback.isGood ? 'text-success' : 'text-warning'}`}>
                              {month.feedback.title}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {month.feedback.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center p-3 rounded-xl bg-muted/50">
                        <p className="text-xl font-display font-bold">{month.stats.totalSessions}</p>
                        <p className="text-xs text-muted-foreground">Sessions</p>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-muted/50">
                        <p className="text-xl font-display font-bold">€{month.stats.totalCost}</p>
                        <p className="text-xs text-muted-foreground">Total Cost</p>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-muted/50">
                        <p className="text-xl font-display font-bold">{month.stats.avgPower} kW</p>
                        <p className="text-xs text-muted-foreground">Avg Power</p>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-muted/50">
                        <p className="text-xl font-display font-bold">{month.stats.avgCharge} kWh</p>
                        <p className="text-xs text-muted-foreground">Avg Charge</p>
                      </div>
                    </div>

                    {/* Events */}
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground">Sessions</p>
                      {month.events.map((event) => {
                        const highStress = isHighStress(event);
                        return (
                          <Card 
                            key={event.id}
                            className="p-3 rounded-xl bg-muted/30 cursor-pointer hover:bg-muted/50 transition-all"
                            onClick={() => setSelectedEvent(event)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${!highStress ? 'bg-success/10' : 'bg-warning/10'}`}>
                                  <Zap className={`w-4 h-4 ${!highStress ? 'text-success' : 'text-warning'}`} />
                                </div>
                                <div>
                                  <p className="text-sm font-medium">{event.station}</p>
                                  <p className="text-xs text-muted-foreground">{event.date}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  <p className="text-sm font-semibold">+{event.energyAdded} kWh</p>
                                  <p className="text-xs text-muted-foreground">€{event.cost.toFixed(2)}</p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          ))}
        </div>
      </div>

      {/* Event Detail Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="glass border-border rounded-3xl max-w-md">
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">{selectedEvent.station}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{selectedEvent.location}</span>
                </div>
                
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{selectedEvent.date} at {selectedEvent.time}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl bg-muted/50">
                    <p className="text-sm text-muted-foreground">Energy Added</p>
                    <p className="text-xl font-display font-bold">+{selectedEvent.energyAdded} kWh</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50">
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="text-xl font-display font-bold">{selectedEvent.duration}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50">
                    <p className="text-sm text-muted-foreground">Avg Power</p>
                    <p className="text-xl font-display font-bold">{selectedEvent.avgPower} kW</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50">
                    <p className="text-sm text-muted-foreground">Session Cost</p>
                    <p className="text-xl font-display font-bold">€{selectedEvent.cost.toFixed(2)}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Charge Range</span>
                    <span className="font-medium">{selectedEvent.startSoc}% → {selectedEvent.endSoc}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ 
                        marginLeft: `${selectedEvent.startSoc}%`,
                        width: `${selectedEvent.endSoc - selectedEvent.startSoc}%` 
                      }}
                    />
                  </div>
                </div>

                {(() => {
                  const highStress = isHighStress(selectedEvent);
                  return (
                    <div className={`p-4 rounded-xl ${!highStress ? 'bg-success/10 border border-success/20' : 'bg-warning/10 border border-warning/20'}`}>
                      <div className="flex items-center gap-2">
                        <Leaf className={`w-4 h-4 ${!highStress ? 'text-success' : 'text-warning'}`} />
                        <span className={`text-sm font-medium ${!highStress ? 'text-success' : 'text-warning'}`}>
                          {!highStress ? 'Optimized Session' : 'High-Stress Session'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {!highStress 
                          ? 'This charging session followed best practices for battery longevity.'
                          : `This session may have increased battery wear${selectedEvent.endSoc > 80 ? ' due to charging above 80%' : ''}${selectedEvent.endSoc > 80 && selectedEvent.avgPower > 130 ? ' and' : ''}${selectedEvent.avgPower > 130 ? ' due to high average charging power' : ''}.`}
                      </p>
                    </div>
                  );
                })()}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChargingHistory;