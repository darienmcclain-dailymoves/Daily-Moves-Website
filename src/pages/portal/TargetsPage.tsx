import { Link } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { 
  Target, 
  Calendar, 
  CalendarDays, 
  Clock,
  ChevronRight
} from "lucide-react";

const targetCategories = [
  { 
    id: "daily", 
    name: "Daily", 
    icon: Clock, 
    color: "text-primary",
    bgColor: "bg-primary/10",
    description: "Small, short projects completed in a single session",
    timeCue: "Usually completed in a day"
  },
  { 
    id: "weekly", 
    name: "Weekly", 
    icon: Target, 
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
    description: "Medium-sized projects requiring multiple days of effort",
    timeCue: "Usually completed within a week"
  },
  { 
    id: "monthly", 
    name: "Monthly", 
    icon: CalendarDays, 
    color: "text-green-500",
    bgColor: "bg-green-500/10",
    description: "Larger projects with multiple phases or milestones",
    timeCue: "Usually completed within a month"
  },
  { 
    id: "yearly", 
    name: "Yearly", 
    icon: Calendar, 
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    description: "Long-term aspirational goals that guide your direction",
    timeCue: "Months to a year"
  },
];

export default function TargetsPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Headline as="h1" size="xl">
        Season Goals
      </Headline>
      <p className="text-muted-foreground">
        Track your game plan by execution scope—from single-session plays to long-term championship goals.
      </p>

      {/* Target Category Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {targetCategories.map((category) => (
          <Link key={category.id} to={`/portal/targets/${category.id}`}>
            <GlassCard 
              padding="lg" 
              className="h-full hover:bg-muted/50 transition-colors cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 ${category.bgColor} rounded-full flex items-center justify-center mb-4`}>
                  <category.icon className={`w-6 h-6 ${category.color}`} />
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <h3 className="text-lg font-semibold mb-1">{category.name}</h3>
              <p className="text-sm text-muted-foreground">{category.description}</p>
              <p className="text-xs text-muted-foreground/70 mt-1 italic">{category.timeCue}</p>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
