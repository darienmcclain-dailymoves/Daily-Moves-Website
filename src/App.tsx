import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { ScrollToTop } from "@/components/ScrollToTop";
import { SiteTheme } from "@/components/site/SiteTheme";
import { AuthProvider } from "@/contexts/AuthContext";
import { RoleRoute } from "@/components/portal/RoleRoute";
import HomePage from "./pages/HomePage";
import LinksPage from "./pages/LinksPage";

// Loaded only when someone opens them, so the home and link pages stay light on a phone.
const ShopPage = lazy(() => import("./pages/ShopPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const MoversPage = lazy(() => import("./pages/MoversPage"));
const DailyPage = lazy(() => import("./pages/pillars/DailyPage"));
const MovesDetailPage = lazy(() => import("./pages/pillars/MovesDetailPage"));
const ForwardPage = lazy(() => import("./pages/pillars/ForwardPage"));
const InfinityPage = lazy(() => import("./pages/pillars/InfinityPage"));
const TimePage = lazy(() => import("./pages/pillars/TimePage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const PlayerPortalPage = lazy(() => import("./pages/player-portal/PlayerPortalPage"));
const LoginPage = lazy(() => import("./pages/portal/LoginPage"));
const SignupPage = lazy(() => import("./pages/portal/SignupPage"));
const SetPasswordPage = lazy(() => import("./pages/portal/SetPasswordPage"));
const OnboardingPage = lazy(() => import("./pages/portal/OnboardingPage"));
const InstallTutorialPage = lazy(() => import("./pages/portal/InstallTutorialPage"));
const PortalLayout = lazy(() => import("./pages/portal/PortalLayout"));
const DashboardPage = lazy(() => import("./pages/portal/DashboardPage"));
const ProfilePage = lazy(() => import("./pages/portal/ProfilePage"));
const ResourcesPage = lazy(() => import("./pages/portal/ResourcesPage"));
const TargetsPage = lazy(() => import("./pages/portal/TargetsPage"));
const YearlyTargetsPage = lazy(() => import("./pages/portal/YearlyTargetsPage"));
const DailyTargetsPage = lazy(() => import("./pages/portal/DailyTargetsPage"));
const WeeklyTargetsPage = lazy(() => import("./pages/portal/WeeklyTargetsPage"));
const InitiativeTargetsPage = lazy(() => import("./pages/portal/InitiativeTargetsPage"));
const ProgressPage = lazy(() => import("./pages/portal/ProgressPage"));
const MessagesPage = lazy(() => import("./pages/portal/MessagesPage"));
const CalendarPage = lazy(() => import("./pages/portal/CalendarPage"));
const VideosPage = lazy(() => import("./pages/portal/VideosPage"));
const UsersPage = lazy(() => import("./pages/portal/UsersPage"));
const UserDetailPage = lazy(() => import("./pages/portal/UserDetailPage"));
const CommunityPage = lazy(() => import("./pages/portal/CommunityPage"));
const MemberProfilePage = lazy(() => import("./pages/portal/MemberProfilePage"));
const UpgradePage = lazy(() => import("./pages/portal/UpgradePage"));
const ScoutingReportPage = lazy(() => import("./pages/portal/ScoutingReportPage"));
const AdminSettingsPage = lazy(() => import("./pages/portal/AdminSettingsPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <SiteTheme />
            <ScrollToTop />
            <Suspense fallback={<div className="min-h-screen bg-background" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/product/:handle" element={<ProductDetailPage />} />
              <Route path="/links" element={<LinksPage />} />
              <Route path="/movers" element={<MoversPage />} />
              {/* Old addresses */}
              <Route path="/athletes" element={<Navigate to="/movers" replace />} />
              <Route path="/moves" element={<Navigate to="/#mindset" replace />} />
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
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
