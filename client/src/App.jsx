import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { RouteMotion } from './components/layout/RouteMotion';
import { Landing } from './pages/01-sign-up-onboarding/Landing';
import { SignIn, SignUp, Onboarding, MentorApply } from './pages/01-sign-up-onboarding/AuthPages';
import { FindMentors, MentorProfile, Checkout, Booked } from './pages/02-find-book/MarketplacePages';
import { Bookings, Messages } from './pages/03-bookings-messages/BookingsAndMessages';
import { LiveRoom, AfterSession } from './pages/04-live-session/LiveSession';
import { Assistant } from './pages/05-ai-agents/Assistant';
import { Recommender } from './pages/05-ai-agents/Recommender';
import { Checklist } from './pages/05-ai-agents/Checklist';
import { Scholarships, Professors, Housing } from './pages/05-ai-agents/ToolsPages';
import { Community, Admits, Guides } from './pages/06-community/CommunityPages';
import { Billing, Notifications, Settings } from './pages/07-account/AccountPages';
import { MentorDash, MentorPayouts, AdminConsole } from './pages/08-mentor-admin/MentorAndAdminPages';
import { MentorGigs } from './pages/08-mentor-admin/MentorGigs';
import { NotFound404, ServiceUnavailable503 } from './pages/09-system-content/ErrorPages';

function AppRoutes() {
  const { backendDown, backendError, refresh } = useApp();

  if (backendDown) {
    return <RouteMotion><ServiceUnavailable503 errorDetail={backendError} onRetry={refresh} /></RouteMotion>;
  }

  const page = (content) => <RouteMotion>{content}</RouteMotion>;

  return (
    <Routes>
      <Route path="/" element={page(<Landing />)} />
      <Route path="/signin" element={page(<SignIn />)} />
      <Route path="/signup" element={page(<SignUp />)} />
      <Route path="/onboarding" element={page(<Onboarding />)} />
      <Route path="/mentor-apply" element={page(<MentorApply />)} />
      <Route path="/503" element={page(<ServiceUnavailable503 errorDetail={backendError || 'Preview mode'} onRetry={refresh} />)} />
      <Route path="/404" element={page(<NotFound404 />)} />

      <Route path="/app" element={<AppShell />}>
        <Route index element={<Navigate to="assistant" replace />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="recommender" element={<Recommender />} />
        <Route path="checklist" element={<Checklist />} />
        <Route path="scholarships" element={<Scholarships />} />
        <Route path="professors" element={<Professors />} />
        <Route path="housing" element={<Housing />} />
        <Route path="mentors" element={<FindMentors />} />
        <Route path="mentors/:id" element={<MentorProfile />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="booked/:bookingId" element={<Booked />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="messages" element={<Messages />} />
        <Route path="room/:bookingId" element={<LiveRoom />} />
        <Route path="after-session/:bookingId" element={<AfterSession />} />
        <Route path="community" element={<Community />} />
        <Route path="admits" element={<Admits />} />
        <Route path="guides" element={<Guides />} />
        <Route path="billing" element={<Billing />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<Settings />} />
        <Route path="mentor-dashboard" element={<MentorDash />} />
        <Route path="mentor-gigs" element={<MentorGigs />} />
        <Route path="mentor-payouts" element={<MentorPayouts />} />
        <Route path="admin" element={<AdminConsole />} />
        <Route path="*" element={<NotFound404 />} />
      </Route>

      <Route path="*" element={page(<NotFound404 />)} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
