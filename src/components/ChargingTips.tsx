import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, AlertTriangle, Zap, Battery, Thermometer, ChevronRight, Calendar, MapPin, TrendingDown } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const chargingTips = [
  {
    id: 1,
    icon: Battery,
    title: "Keep it Between 20-80%",
    description: "Avoid regularly charging above 80% or letting the battery drop below 20%. This range minimizes stress on the cells.",
  },
  {
    id: 2,
    icon: Zap,
    title: "Limit Fast Charging",
    description: "Use DC fast charging sparingly. Frequent high-speed charging generates heat and accelerates battery wear.",
  },
  {
    id: 3,
    icon: Thermometer,
    title: "Avoid Extreme Temperatures",
    description: "Don't charge in very hot or cold conditions. Precondition the battery before charging when possible.",
  },
];

interface BadSession {
  id: number;
  date: string;
  time: string;
  station: string;
  location: string;
  energyAdded: number;
  duration: string;
  startSoc: number;
  endSoc: number;
  peakPower: number;
  avgTemp: number;
  degradationImpact: number;
  issue: string;
}

const badSessions: BadSession[] = [
  {
    id: 1,
    date: "Dec 15, 2025",
    time: "18:45",
    station: "PowerMax Station",
    location: "789 Electric Dr",
    energyAdded: 58.4,
    duration: "1h 12min",
    startSoc: 12,
    endSoc: 95,
    peakPower: 150,
    avgTemp: 38,
    degradationImpact: 0.15,
    issue: "Charged to 95% with high battery temperature",
  },
  {
    id: 2,
    date: "Dec 8, 2025",
    time: "22:30",
    station: "NightCharge Hub",
    location: "555 Power Blvd",
    energyAdded: 62.1,
    duration: "58 min",
    startSoc: 8,
    endSoc: 100,
    peakPower: 150,
    avgTemp: 35,
    degradationImpact: 0.18,
    issue: "Full charge from very low battery",
  },
  {
    id: 3,
    date: "Nov 28, 2025",
    time: "14:15",
    station: "QuickZap Station",
    location: "123 Fast Lane",
    energyAdded: 45.2,
    duration: "35 min",
    startSoc: 5,
    endSoc: 88,
    peakPower: 175,
    avgTemp: 42,
    degradationImpact: 0.22,
    issue: "High-speed charge with overheated battery",
  },
];

const ChargingTips = () => {
  const [selectedSession, setSelectedSession] = useState<BadSession | null>(null);

  const totalDegradationImpact = badSessions.reduce((sum, s) => sum + s.degradationImpact, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tips Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-display font-semibold">Optimize Your Charging</h2>
        </div>
        
        <div className="space-y-3">
          {chargingTips.map((tip) => (
            <Card key={tip.id} className="glass p-4 rounded-2xl">
              <div className="flex items-start gap-4">
                <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
                  <tip.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">{tip.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{tip.description}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Bad Sessions Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <h2 className="text-lg font-display font-semibold">High-Impact Sessions</h2>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <TrendingDown className="w-4 h-4 text-destructive" />
            <span className="text-destructive font-medium">-{totalDegradationImpact.toFixed(2)}% impact</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">
          These sessions caused higher than normal battery degradation. Tap to learn what went wrong.
        </p>
        
        <div className="space-y-3">
          {badSessions.map((session, index) => (
            <Card 
              key={session.id}
              className="glass p-4 rounded-2xl cursor-pointer hover:bg-muted/50 transition-all duration-200 hover:scale-[1.01] border-warning/20"
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => setSelectedSession(session)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-warning/10">
                    <AlertTriangle className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="font-medium">{session.station}</p>
                    <p className="text-sm text-muted-foreground">{session.date} • {session.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-display font-semibold text-destructive">-{session.degradationImpact}%</p>
                    <p className="text-xs text-muted-foreground">degradation</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Session Detail Dialog */}
      <Dialog open={!!selectedSession} onOpenChange={() => setSelectedSession(null)}>
        <DialogContent className="glass border-border rounded-3xl max-w-md">
          {selectedSession && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl">{selectedSession.station}</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4 mt-4">
                <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                    <span className="text-sm font-medium text-destructive">What Went Wrong</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedSession.issue}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-destructive" />
                    <span className="text-lg font-display font-bold text-destructive">
                      -{selectedSession.degradationImpact}% battery health
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{selectedSession.location}</span>
                </div>
                
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{selectedSession.date} at {selectedSession.time}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-4 rounded-xl bg-muted/50">
                    <p className="text-sm text-muted-foreground">Energy Added</p>
                    <p className="text-xl font-display font-bold">{selectedSession.energyAdded} kWh</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50">
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="text-xl font-display font-bold">{selectedSession.duration}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-warning/10">
                    <p className="text-sm text-muted-foreground">Peak Power</p>
                    <p className="text-xl font-display font-bold">{selectedSession.peakPower} kW</p>
                  </div>
                  <div className="p-4 rounded-xl bg-destructive/10">
                    <p className="text-sm text-muted-foreground">Battery Temp</p>
                    <p className="text-xl font-display font-bold text-destructive">{selectedSession.avgTemp}°C</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Charge Range</span>
                    <span className="font-medium">{selectedSession.startSoc}% → {selectedSession.endSoc}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-background overflow-hidden">
                    <div 
                      className="h-full bg-warning rounded-full transition-all"
                      style={{ 
                        marginLeft: `${selectedSession.startSoc}%`,
                        width: `${selectedSession.endSoc - selectedSession.startSoc}%` 
                      }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <div className="flex items-center gap-2 mb-1">
                    <Lightbulb className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">Next Time</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {selectedSession.endSoc > 90 
                      ? "Stop charging at 80% to reduce stress on the battery cells."
                      : selectedSession.avgTemp > 35
                      ? "Wait for the battery to cool down before fast charging."
                      : "Avoid charging from very low levels when possible."}
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ChargingTips;