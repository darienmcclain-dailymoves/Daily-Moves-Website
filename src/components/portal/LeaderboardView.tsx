import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { PersonalLeaderboard } from "./PersonalLeaderboard";
import { CommunityLeaderboard } from "./CommunityLeaderboard";

interface LeaderboardViewProps {
  onBack: () => void;
}

export function LeaderboardView({ onBack }: LeaderboardViewProps) {
  const [activeTab, setActiveTab] = useState<"personal" | "community">("personal");
  const { sortedMembers, personalStats, isLoading, sortBy, setSortBy, currentUserId } = useLeaderboard();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-card border border-border rounded-2xl overflow-hidden max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-border shrink-0">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-muted transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold">Leaderboards</h2>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "personal" | "community")}
          className="flex-1 flex flex-col min-h-0"
        >
          <TabsList className="grid w-full grid-cols-2 mx-4 mt-4 mb-2" style={{ width: 'calc(100% - 32px)' }}>
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto">
            <TabsContent value="personal" className="p-4 pt-2 mt-0">
              <PersonalLeaderboard stats={personalStats} isLoading={isLoading} />
            </TabsContent>

            <TabsContent value="community" className="p-4 pt-2 mt-0">
              <CommunityLeaderboard
                members={sortedMembers}
                isLoading={isLoading}
                sortBy={sortBy}
                onSortChange={setSortBy}
                currentUserId={currentUserId}
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
