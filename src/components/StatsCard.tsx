import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
}

const StatsCard = ({ label, value, icon: Icon, delay = 0 }: StatsCardProps) => {
  return (
    <Card
      className="card-academic hover-lift animate-fade-in text-center border-primary/10"
      style={{ animationDelay: `${delay}s` }}>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 rounded-full gradient-blue-purple flex items-center justify-center">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold gradient-blue-purple bg-clip-text text-transparent">
              {value}
            </div>
            <div className="text-sm text-muted-foreground font-medium">
              {label}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
