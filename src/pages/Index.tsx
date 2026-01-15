import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { History, Battery, Lightbulb, ChevronLeft } from "lucide-react";
import ChargingHistory from "@/components/ChargingHistory";
import ChargingTips from "@/components/ChargingTips";

const Index = () => {
  const [activeTab, setActiveTab] = useState("history");
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/')}
              className="p-2 rounded-xl hover:bg-muted/50 transition-colors -ml-2"
            >
              <ChevronLeft className="w-5 h-5 text-muted-foreground" />
            </button>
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
      <main className="container py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-2 h-14 p-1 rounded-2xl bg-muted/50 mb-6">
            <TabsTrigger 
              value="history"
              className="rounded-xl h-full font-medium data-[state=active]:bg-card data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all"
            >
              <History className="w-4 h-4 mr-2" />
              History
            </TabsTrigger>
            <TabsTrigger 
              value="tips" 
              className="rounded-xl h-full font-medium data-[state=active]:bg-card data-[state=active]:shadow-lg data-[state=active]:text-primary transition-all"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Tips
            </TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="mt-0">
            <ChargingHistory />
          </TabsContent>

          <TabsContent value="tips" className="mt-0">
            <ChargingTips />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Index;
