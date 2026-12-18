import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { ScrollToTop } from "@/components/ScrollToTop";
import { AuthProvider } from "@/contexts/AuthContext";
import { RoleRoute } from "@/components/portal/RoleRoute";
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import AthletesPage from "./pages/AthletesPage";
import MovesPage from "./pages/MovesPage";
import DailyPage from "./pages/pillars/DailyPage";
import MovesDetailPage from "./pages/pillars/MovesDetailPage";
import ForwardPage from "./pages/pillars/ForwardPage";
import InfinityPage from "./pages/pillars/InfinityPage";
import TimePage from "./pages/pillars/TimePage";
import AccountPage from "./pages/AccountPage";
import PlayerPortalPage from "./pages/player-portal/PlayerPortalPage";

// Portal pages
import LoginPage from "./pages/portal/LoginPage";
import SignupPage from "./pages/portal/SignupPage";
import SetPasswordPage from "./pages/portal/SetPasswordPage";
import OnboardingPage from "./pages/portal/OnboardingPage";
import InstallTutorialPage from "./pages/portal/InstallTutorialPage";
import PortalLayout from "./pages/portal/PortalLayout";
import DashboardPage from "./pages/portal/DashboardPage";
import ProfilePage from "./pages/portal/ProfilePage";
import ResourcesPage from "./pages/portal/ResourcesPage";
import TargetsPage from "./pages/portal/TargetsPage";
import YearlyTargetsPage from "./pages/portal/YearlyTargetsPage";
import DailyTargetsPage from "./pages/portal/DailyTargetsPage";
import WeeklyTargetsPage from "./pages/portal/WeeklyTargetsPage";
import InitiativeTargetsPage from "./pages/portal/InitiativeTargetsPage";
import ProgressPage from "./pages/portal/ProgressPage";
import MessagesPage from "./pages/portal/MessagesPage";
import CalendarPage from "./pages/portal/CalendarPage";
import VideosPage from "./pages/portal/VideosPage";
import UsersPage from "./pages/portal/UsersPage";
import UserDetailPage from "./pages/portal/UserDetailPage";
import CommunityPage from "./pages/portal/CommunityPage";
import MemberProfilePage from "./pages/portal/MemberProfilePage";
import UpgradePage from "./pages/portal/UpgradePage";
import ScoutingReportPage from "./pages/portal/ScoutingReportPage";
import AdminSettingsPage from "./pages/portal/AdminSettingsPage";

import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:handle" element={<ProductDetailPage />} />
              <Route path="/athletes" element={<AthletesPage />} />
              <Route path="/moves" element={<MovesPage />} />
              <Route path="/pillars/daily" element={<DailyPage />} />
              <Route path="/pillars/moves" element={<MovesDetailPage />} />
              <Route path="/pillars/forward" element={<ForwardPage />} />
              <Route path="/pillars/infinity" element={<InfinityPage />} />
              <Route path="/pillars/time" element={<TimePage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/player-portal/*" element={<PlayerPortalPage />} />
              
{/* Portal Auth Routes */}
<Route path="/portal/login" element={<LoginPage />} />
<Route path="/portal/signup" element={<SignupPage />} />
<Route path="/portal/onboarding" element={<OnboardingPage />} />
<Route path="/portal/install-tutorial" element={<InstallTutorialPage />} />
<Route path="/portal/set-password" element={<SetPasswordPage />} />

{/* Portal Protected Routes */}
              <Route path="/portal" element={<PortalLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="community" element={<CommunityPage />} />
                <Route path="member/:handle" element={<MemberProfilePage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="upgrade" element={<UpgradePage />} />
                <Route path="scouting-report" element={<ScoutingReportPage />} />
                <Route path="resources" element={
                  <RoleRoute allowedRoles={["admin", "coach", "member", "user"]}>
                    <ResourcesPage />
                  </RoleRoute>
                } />
                <Route path="targets" element={<TargetsPage />} />
                <Route path="targets/yearly" element={<YearlyTargetsPage />} />
                <Route path="targets/daily" element={<DailyTargetsPage />} />
                <Route path="targets/weekly" element={<WeeklyTargetsPage />} />
                <Route path="targets/monthly" element={<InitiativeTargetsPage />} />
                <Route path="progress" element={<ProgressPage />} />
                <Route path="messages" element={
                  <RoleRoute allowedRoles={["admin", "coach", "member", "user"]}>
                    <MessagesPage />
                  </RoleRoute>
                } />
                <Route path="calendar" element={
                  <RoleRoute allowedRoles={["admin", "coach", "member"]}>
                    <CalendarPage />
                  </RoleRoute>
                } />
                <Route path="videos" element={
                  <RoleRoute allowedRoles={["admin", "coach", "member", "user"]}>
                    <VideosPage />
                  </RoleRoute>
                } />
                <Route path="users" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <UsersPage />
                  </RoleRoute>
                } />
                <Route path="users/:userId" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <UserDetailPage />
                  </RoleRoute>
                } />
                <Route path="settings" element={
                  <RoleRoute allowedRoles={["admin"]}>
                    <AdminSettingsPage />
                  </RoleRoute>
                } />
              </Route>
              
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
