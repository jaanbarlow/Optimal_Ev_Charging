import { Battery, Zap, Clock, MapPin, ChevronRight, Leaf, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const LatestCharge = () => {
  const navigate = useNavigate();

  // Most recent charging event data
  const latestEvent = {
    id: 1,
    date: "Dec 20, 2025",
    time: "14:32",
    station: "EcoCharge Plaza",
    location: "123 Main Street",
    energyAdded: 45.2,
    duration: "52 min",
    cost: 12.80,
    startSoc: 22,
    endSoc: 85,
    avgPower: 112,
    avgTemp: 26,
  };

  // High stress = above 80% OR avg power > 130kW
  const isHighStress = latestEvent.endSoc > 80 || latestEvent.avgPower > 130;
  const isOptimal = !isHighStress;

  // Generate feedback based on the session
  const getFeedback = () => {
    const issues: string[] = [];
    const positives: string[] = [];

    if (latestEvent.endSoc > 80) {
      issues.push("Charged above 80%");
    } else {
      positives.push("Stayed within optimal charge range");
    }

    if (latestEvent.avgPower > 130) {
      issues.push("High average charging power");
    } else {
      positives.push("Moderate charging speed");
    }

    if (latestEvent.startSoc >= 20) {
      positives.push("Started charging above 20%");
    } else {
      issues.push("Battery was very low before charging");
    }

    return { issues, positives };
  };

  const feedback = getFeedback();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 glow-primary">
              <Battery className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold">EV Charging</h1>
              <p className="text-xs text-muted-foreground">Porsche Taycan • 84% Health</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6 space-y-6 animate-fade-in">
        {/* Latest Session Hero */}
        <Card className="glass p-6 rounded-3xl overflow-hidden relative">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display font-semibold">Latest Charging Session</h2>
            <span className="text-sm text-muted-foreground">{latestEvent.date}</span>
          </div>

          {/* Station Info */}
          <div className="flex items-center gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isOptimal ? 'bg-success/10' : 'bg-warning/10'}`}>
              <Zap className={`w-8 h-8 ${isOptimal ? 'text-success' : 'text-warning'}`} />
            </div>
            <div>
              <p className="text-xl font-display font-bold">{latestEvent.station}</p>
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <MapPin className="w-3 h-3" />
                <span>{latestEvent.location}</span>
              </div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-4 rounded-xl border border-border bg-card/50 text-center">
              <p className="text-2xl font-display font-bold text-primary">+{latestEvent.energyAdded}</p>
              <p className="text-xs text-muted-foreground">kWh Added</p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card/50 text-center">
              <p className="text-2xl font-display font-bold">{latestEvent.duration}</p>
              <p className="text-xs text-muted-foreground">Duration</p>
            </div>
            <div className="p-4 rounded-xl border border-border bg-card/50 text-center">
              <p className="text-2xl font-display font-bold">€{latestEvent.cost.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">Cost</p>
            </div>
          </div>

          {/* Charge Range Visual */}
          <div className="p-4 rounded-xl bg-muted/50 mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">Charge Range</span>
              <span className="font-medium">{latestEvent.startSoc}% → {latestEvent.endSoc}%</span>
            </div>
            <div className="h-3 rounded-full bg-secondary overflow-hidden relative">
              <div 
                className="absolute h-full bg-primary/30 rounded-full"
                style={{ 
                  left: `${latestEvent.startSoc}%`,
                  width: `${latestEvent.endSoc - latestEvent.startSoc}%` 
                }}
              />
              <div 
                className="absolute h-full bg-primary rounded-full transition-all"
                style={{ 
                  left: `${latestEvent.startSoc}%`,
                  width: `${latestEvent.endSoc - latestEvent.startSoc}%` 
                }}
              />
              {/* 80% marker */}
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-warning"
                style={{ left: '80%' }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>0%</span>
              <span className="text-warning">80%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Session Rating */}
          <div className={`p-5 rounded-2xl ${isOptimal ? 'bg-success/10 border border-success/20' : 'bg-warning/10 border border-warning/20'}`}>
            <div className="flex items-center gap-3 mb-3">
              {isOptimal ? (
                <div className="p-2 rounded-full bg-success/20">
                  <Leaf className="w-6 h-6 text-success" />
                </div>
              ) : (
                <div className="p-2 rounded-full bg-warning/20">
                  <AlertTriangle className="w-6 h-6 text-warning" />
                </div>
              )}
              <div>
                <p className={`font-display font-bold text-lg ${isOptimal ? 'text-success' : 'text-warning'}`}>
                  {isOptimal ? 'Optimal Session' : 'Non-Optimal Session'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isOptimal 
                    ? 'Great job! This session followed best practices.'
                    : 'This session may have increased battery wear.'}
                </p>
              </div>
            </div>

            {/* Feedback Details */}
            <div className="space-y-2 mt-4">
              {feedback.positives.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-success" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
              {feedback.issues.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-warning" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="glass p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Session Time</span>
            </div>
            <p className="text-lg font-display font-bold">{latestEvent.time}</p>
          </Card>
          <Card className="glass p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Avg Power</span>
            </div>
            <p className="text-lg font-display font-bold">{latestEvent.avgPower} kW</p>
          </Card>
        </div>

        {/* Navigate to History */}
        <Button 
          onClick={() => navigate('/history')}
          className="w-full h-14 rounded-2xl text-base font-medium"
          variant="outline"
        >
          <span>View All History & Battery Health</span>
          <ChevronRight className="w-5 h-5 ml-2" />
        </Button>
      </main>
    </div>
  );
};

export default LatestCharge;
