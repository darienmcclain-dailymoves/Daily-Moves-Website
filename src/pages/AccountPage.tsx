import { AppLayout } from "@/components/layout/AppLayout";
import { Headline } from "@/components/ui/Headline";
import { GlassCard } from "@/components/ui/GlassCard";
import { User, ShoppingBag, Heart, ChevronRight } from "lucide-react";

const menuItems = [
  { icon: ShoppingBag, label: "Orders", description: "View your order history" },
  { icon: Heart, label: "Wishlist", description: "Saved items" },
];

export default function AccountPage() {
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
        {/* Profile Header */}
        <div className="flex items-center gap-6 mb-12 lg:mb-16">
          <div className="w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-muted flex items-center justify-center">
            <User className="w-10 h-10 lg:w-12 lg:h-12 text-muted-foreground" />
          </div>
          <div>
            <Headline as="h1" size="md" className="text-2xl lg:text-3xl">
              Guest
            </Headline>
            <p className="text-muted-foreground text-base lg:text-lg">Sign in to save your progress</p>
          </div>
        </div>

        {/* Menu Items - Grid on desktop */}
        <div className="grid md:grid-cols-2 gap-4 lg:gap-6">
          {menuItems.map((item) => (
            <GlassCard 
              key={item.label} 
              className="flex items-center justify-between cursor-pointer hover:scale-[1.01] transition-transform"
            >
              <div className="flex items-center gap-4 lg:gap-6">
                <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-muted flex items-center justify-center">
                  <item.icon className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="font-medium text-base lg:text-lg">{item.label}</p>
                  <p className="text-sm lg:text-base text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6 text-muted-foreground" />
            </GlassCard>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
