/* Every screen component, keyed by its original file name. */
import C0 from './screens/01-sign-up-onboarding/ForgotPassword.jsx';
import C1 from './screens/01-sign-up-onboarding/ForgotPasswordDone.jsx';
import C2 from './screens/01-sign-up-onboarding/ForgotPasswordReset.jsx';
import C3 from './screens/01-sign-up-onboarding/ForgotPasswordSent.jsx';
import C4 from './screens/01-sign-up-onboarding/Landing.jsx';
import C5 from './screens/01-sign-up-onboarding/MentorApply.jsx';
import C6 from './screens/01-sign-up-onboarding/MentorPending.jsx';
import C7 from './screens/01-sign-up-onboarding/MentorPendingMore.jsx';
import C8 from './screens/01-sign-up-onboarding/Onboarding.jsx';
import C9 from './screens/01-sign-up-onboarding/SignIn.jsx';
import C10 from './screens/01-sign-up-onboarding/SignInError.jsx';
import C11 from './screens/01-sign-up-onboarding/SignUp.jsx';
import C12 from './screens/01-sign-up-onboarding/VerifyEmail.jsx';
import C13 from './screens/02-find-book/AskSenior.jsx';
import C14 from './screens/02-find-book/Booked.jsx';
import C15 from './screens/02-find-book/Checkout.jsx';
import C16 from './screens/02-find-book/Main.jsx';
import C17 from './screens/02-find-book/MainEmpty.jsx';
import C18 from './screens/02-find-book/MainLoading.jsx';
import C19 from './screens/02-find-book/MainPaused.jsx';
import C20 from './screens/02-find-book/Mentor.jsx';
import C21 from './screens/02-find-book/MentorRequested.jsx';
import C22 from './screens/02-find-book/PaymentResult.jsx';
import C23 from './screens/02-find-book/PaymentResultCancelled.jsx';
import C24 from './screens/02-find-book/PaymentResultFailed.jsx';
import C25 from './screens/02-find-book/PaymentResultPending.jsx';
import C26 from './screens/03-bookings-messages/BookingDetail.jsx';
import C27 from './screens/03-bookings-messages/BookingDetailCancel.jsx';
import C28 from './screens/03-bookings-messages/BookingDetailReschedule.jsx';
import C29 from './screens/03-bookings-messages/Bookings.jsx';
import C30 from './screens/03-bookings-messages/BookingsNotifications.jsx';
import C31 from './screens/03-bookings-messages/Emails.jsx';
import C32 from './screens/03-bookings-messages/Messages.jsx';
import C33 from './screens/04-live-session/AfterSession.jsx';
import C34 from './screens/04-live-session/Lobby.jsx';
import C35 from './screens/04-live-session/Room.jsx';
import C36 from './screens/04-live-session/RoomLeave.jsx';
import C37 from './screens/04-live-session/RoomReconnecting.jsx';
import C38 from './screens/04-live-session/RoomRecording.jsx';
import C39 from './screens/04-live-session/RoomWaiting.jsx';
import C40 from './screens/05-ai-agents/Assistant.jsx';
import C41 from './screens/05-ai-agents/AssistantGuardrail.jsx';
import C42 from './screens/05-ai-agents/AssistantLimit.jsx';
import C43 from './screens/05-ai-agents/Checklist.jsx';
import C44 from './screens/05-ai-agents/ChecklistReport.jsx';
import C45 from './screens/05-ai-agents/Housing.jsx';
import C46 from './screens/05-ai-agents/HousingRequest.jsx';
import C47 from './screens/05-ai-agents/Professors.jsx';
import C48 from './screens/05-ai-agents/Scholarships.jsx';
import C49 from './screens/06-community/Admits.jsx';
import C50 from './screens/06-community/Community.jsx';
import C51 from './screens/06-community/CommunityCompose.jsx';
import C52 from './screens/06-community/Guide.jsx';
import C53 from './screens/07-account/ParentView.jsx';
import C54 from './screens/07-account/Settings.jsx';
import C55 from './screens/07-account/SettingsDelete.jsx';
import C56 from './screens/08-mentor-admin-university/Admin.jsx';
import C57 from './screens/08-mentor-admin-university/AdminConfirm.jsx';
import C58 from './screens/08-mentor-admin-university/AdminFacts.jsx';
import C59 from './screens/08-mentor-admin-university/AdminMetrics.jsx';
import C60 from './screens/08-mentor-admin-university/AdminModeration.jsx';
import C61 from './screens/08-mentor-admin-university/AdminPlatform.jsx';
import C62 from './screens/08-mentor-admin-university/AdminTwoFA.jsx';
import C63 from './screens/08-mentor-admin-university/MentorAvailability.jsx';
import C64 from './screens/08-mentor-admin-university/MentorDash.jsx';
import C65 from './screens/08-mentor-admin-university/TwoFASetup.jsx';
import C66 from './screens/08-mentor-admin-university/UniPortal.jsx';
import C67 from './screens/09-system-content/Help.jsx';
import C68 from './screens/09-system-content/Legal.jsx';
import C69 from './screens/09-system-content/Maintenance.jsx';
import C70 from './screens/09-system-content/NotFound.jsx';
import C71 from './screens/09-system-content/NotFoundError.jsx';
import C72 from './screens/10-phone/PhoneAccountState.jsx';
import C73 from './screens/10-phone/PhoneAfterSession.jsx';
import C74 from './screens/10-phone/PhoneAssistant.jsx';
import C75 from './screens/10-phone/PhoneBilling.jsx';
import C76 from './screens/10-phone/PhoneBillingReceipt.jsx';
import C77 from './screens/10-phone/PhoneBookingDetail.jsx';
import C78 from './screens/10-phone/PhoneBookingDetailCancel.jsx';
import C79 from './screens/10-phone/PhoneBookings.jsx';
import C80 from './screens/10-phone/PhoneBookingsMenu.jsx';
import C81 from './screens/10-phone/PhoneBookingsNotifications.jsx';
import C82 from './screens/10-phone/PhoneBookingsWelcome.jsx';
import C83 from './screens/10-phone/PhoneChecklist.jsx';
import C84 from './screens/10-phone/PhoneCheckout.jsx';
import C85 from './screens/10-phone/PhoneCommunity.jsx';
import C86 from './screens/10-phone/PhoneDispute.jsx';
import C87 from './screens/10-phone/PhoneLanding.jsx';
import C88 from './screens/10-phone/PhoneLandingMenu.jsx';
import C89 from './screens/10-phone/PhoneLobby.jsx';
import C90 from './screens/10-phone/PhoneMain.jsx';
import C91 from './screens/10-phone/PhoneMainFilters.jsx';
import C92 from './screens/10-phone/PhoneMainMenu.jsx';
import C93 from './screens/10-phone/PhoneMentor.jsx';
import C94 from './screens/10-phone/PhoneMentorDash.jsx';
import C95 from './screens/10-phone/PhoneMentorRequested.jsx';
import C96 from './screens/10-phone/PhoneMessages.jsx';
import C97 from './screens/10-phone/PhoneMessagesMenu.jsx';
import C98 from './screens/10-phone/PhoneNotifications.jsx';
import C99 from './screens/10-phone/PhoneOnboarding.jsx';
import C100 from './screens/10-phone/PhonePaymentResult.jsx';
import C101 from './screens/10-phone/PhonePayouts.jsx';
import C102 from './screens/10-phone/PhoneRoom.jsx';
import C103 from './screens/10-phone/PhoneRoomChat.jsx';
import C104 from './screens/10-phone/PhoneRoomLeave.jsx';
import C105 from './screens/10-phone/PhoneSecurity.jsx';
import C106 from './screens/10-phone/PhoneSettings.jsx';
import C107 from './screens/10-phone/PhoneSignIn.jsx';
import C108 from './screens/10-phone/PhoneSignInError.jsx';
import C109 from './screens/10-phone/PhoneSignUp.jsx';
import C110 from './screens/10-phone/PhoneSupport.jsx';
import C111 from './screens/11-urdu-rtl/PhoneUrBookings.jsx';
import C112 from './screens/11-urdu-rtl/PhoneUrBookingsMenu.jsx';
import C113 from './screens/11-urdu-rtl/PhoneUrBookingsNotifications.jsx';
import C114 from './screens/11-urdu-rtl/PhoneUrCheckout.jsx';
import C115 from './screens/11-urdu-rtl/PhoneUrLanding.jsx';
import C116 from './screens/11-urdu-rtl/PhoneUrLandingMenu.jsx';
import C117 from './screens/11-urdu-rtl/PhoneUrMain.jsx';
import C118 from './screens/11-urdu-rtl/PhoneUrMainFilters.jsx';
import C119 from './screens/11-urdu-rtl/PhoneUrMentor.jsx';
import C120 from './screens/11-urdu-rtl/PhoneUrMentorRequested.jsx';
import C121 from './screens/11-urdu-rtl/PhoneUrMessages.jsx';
import C122 from './screens/11-urdu-rtl/PhoneUrMessagesMenu.jsx';
import C123 from './screens/11-urdu-rtl/PhoneUrSignIn.jsx';
import C124 from './screens/11-urdu-rtl/PhoneUrSignInError.jsx';
import C125 from './screens/11-urdu-rtl/UrBookings.jsx';
import C126 from './screens/11-urdu-rtl/UrBookingsNotifications.jsx';
import C127 from './screens/11-urdu-rtl/UrCheckout.jsx';
import C128 from './screens/11-urdu-rtl/UrLanding.jsx';
import C129 from './screens/11-urdu-rtl/UrMain.jsx';
import C130 from './screens/11-urdu-rtl/UrMainEmpty.jsx';
import C131 from './screens/11-urdu-rtl/UrMentor.jsx';
import C132 from './screens/11-urdu-rtl/UrMentorRequested.jsx';
import C133 from './screens/11-urdu-rtl/UrMessages.jsx';
import C134 from './screens/11-urdu-rtl/UrSignIn.jsx';
import C135 from './screens/11-urdu-rtl/UrSignInError.jsx';
import C136 from './screens/12-account-money-safety/AccountState.jsx';
import C137 from './screens/12-account-money-safety/AccountStateExpired.jsx';
import C138 from './screens/12-account-money-safety/AccountStateSuspended.jsx';
import C139 from './screens/12-account-money-safety/Billing.jsx';
import C140 from './screens/12-account-money-safety/BillingReceipt.jsx';
import C141 from './screens/12-account-money-safety/BillingRefund.jsx';
import C142 from './screens/12-account-money-safety/BookingsTerms.jsx';
import C143 from './screens/12-account-money-safety/BookingsTimeout.jsx';
import C144 from './screens/12-account-money-safety/BookingsTour.jsx';
import C145 from './screens/12-account-money-safety/BookingsWelcome.jsx';
import C146 from './screens/12-account-money-safety/Dispute.jsx';
import C147 from './screens/12-account-money-safety/DisputeOpen.jsx';
import C148 from './screens/12-account-money-safety/LandingCookieprefs.jsx';
import C149 from './screens/12-account-money-safety/LandingCookies.jsx';
import C150 from './screens/12-account-money-safety/LobbyBlocked.jsx';
import C151 from './screens/12-account-money-safety/MessagesReport.jsx';
import C152 from './screens/12-account-money-safety/Notifications.jsx';
import C153 from './screens/12-account-money-safety/NotificationsEmpty.jsx';
import C154 from './screens/12-account-money-safety/ParentViewMinor.jsx';
import C155 from './screens/12-account-money-safety/Security.jsx';
import C156 from './screens/12-account-money-safety/SecurityEmail.jsx';
import C157 from './screens/12-account-money-safety/SecuritySignout.jsx';
import C158 from './screens/12-account-money-safety/SecurityTwofa.jsx';
import C159 from './screens/12-account-money-safety/SettingsExport.jsx';
import C160 from './screens/12-account-money-safety/SettingsParent.jsx';
import C161 from './screens/12-account-money-safety/Support.jsx';
import C162 from './screens/12-account-money-safety/SupportNew.jsx';
import C163 from './screens/13-mentor-business/Deliverable.jsx';
import C164 from './screens/13-mentor-business/DeliverableSent.jsx';
import C165 from './screens/13-mentor-business/MentorProfile.jsx';
import C166 from './screens/13-mentor-business/MentorProfileService.jsx';
import C167 from './screens/13-mentor-business/MentorProfileUnsaved.jsx';
import C168 from './screens/13-mentor-business/MentorWelcome.jsx';
import C169 from './screens/13-mentor-business/Payouts.jsx';
import C170 from './screens/13-mentor-business/PayoutsMethod.jsx';
import C171 from './screens/13-mentor-business/PayoutsStatement.jsx';
import C172 from './screens/13-mentor-business/Reviews.jsx';
import C173 from './screens/13-mentor-business/ReviewsReport.jsx';
import C174 from './screens/14-admin-console/AdminAudit.jsx';
import C175 from './screens/14-admin-console/AdminAuditEntry.jsx';
import C176 from './screens/14-admin-console/AdminCase.jsx';
import C177 from './screens/14-admin-console/AdminCaseDecide.jsx';
import C178 from './screens/14-admin-console/AdminDispute.jsx';
import C179 from './screens/14-admin-console/AdminFinance.jsx';
import C180 from './screens/14-admin-console/AdminFinanceExport.jsx';
import C181 from './screens/14-admin-console/AdminFinancePayout.jsx';
import C182 from './screens/14-admin-console/AdminSupport.jsx';
import C183 from './screens/14-admin-console/AdminTeam.jsx';
import C184 from './screens/14-admin-console/AdminTeamInvite.jsx';
import C185 from './screens/14-admin-console/AdminUsers.jsx';
import C186 from './screens/14-admin-console/AdminUsersSuspend.jsx';
import C187 from './screens/14-admin-console/AdminUsersUser.jsx';
import C188 from './screens/15-system-states-feedback/Errors.jsx';
import C189 from './screens/15-system-states-feedback/ErrorsBrowser.jsx';
import C190 from './screens/15-system-states-feedback/ErrorsOffline.jsx';
import C191 from './screens/15-system-states-feedback/ErrorsRatelimit.jsx';
import C192 from './screens/15-system-states-feedback/Patterns.jsx';
import C193 from './screens/16-mentor-sourcing/AdminLeadQueue.jsx';
import C194 from './screens/16-mentor-sourcing/AdminLeadQueueBulk.jsx';
import C195 from './screens/16-mentor-sourcing/AdminLeadQueueDuplicate.jsx';
import C196 from './screens/16-mentor-sourcing/AdminLeadQueueEmail.jsx';
import C197 from './screens/16-mentor-sourcing/AdminLeadQueueLead.jsx';
import C198 from './screens/16-mentor-sourcing/AdminLeadQueueReject.jsx';
import C199 from './screens/16-mentor-sourcing/AdminLeadQueueWhatsapp.jsx';
import C200 from './screens/16-mentor-sourcing/AdminLeadRun.jsx';
import C201 from './screens/16-mentor-sourcing/AdminLeadRunBlocked.jsx';
import C202 from './screens/16-mentor-sourcing/AdminLeadRunDone.jsx';
import C203 from './screens/16-mentor-sourcing/AdminLeadRunStop.jsx';
import C204 from './screens/16-mentor-sourcing/AdminLeadSettings.jsx';
import C205 from './screens/16-mentor-sourcing/AdminLeadSettingsSuppress.jsx';
import C206 from './screens/16-mentor-sourcing/AdminLeads.jsx';
import C207 from './screens/16-mentor-sourcing/AdminLeadsEmpty.jsx';
import C208 from './screens/16-mentor-sourcing/AdminLeadsNew.jsx';
import C209 from './screens/16-mentor-sourcing/AdminOutreach.jsx';
import C210 from './screens/16-mentor-sourcing/AdminOutreachTemplate.jsx';
import C211 from './screens/16-mentor-sourcing/MentorInvite.jsx';
import C212 from './screens/16-mentor-sourcing/MentorInviteOptout.jsx';
import C213 from './screens/16-mentor-sourcing/PhoneMentorInvite.jsx';
import C214 from './screens/16-mentor-sourcing/PhoneMentorInviteOptout.jsx';

export const SCREENS = {
  'ForgotPassword.html': { component: C0, module: '01-sign-up-onboarding', title: "6 · Forgot password" },
  'ForgotPasswordDone.html': { component: C1, module: '01-sign-up-onboarding', title: "9 · Password changed" },
  'ForgotPasswordReset.html': { component: C2, module: '01-sign-up-onboarding', title: "8 · Choose new password" },
  'ForgotPasswordSent.html': { component: C3, module: '01-sign-up-onboarding', title: "7 · Forgot password · email sent" },
  'Landing.html': { component: C4, module: '01-sign-up-onboarding', title: "1 · Home + waitlist" },
  'MentorApply.html': { component: C5, module: '01-sign-up-onboarding', title: "11 · Mentor application" },
  'MentorPending.html': { component: C6, module: '01-sign-up-onboarding', title: "12 · Mentor · under review" },
  'MentorPendingMore.html': { component: C7, module: '01-sign-up-onboarding', title: "13 · Mentor · more info needed" },
  'Onboarding.html': { component: C8, module: '01-sign-up-onboarding', title: "10 · Student onboarding" },
  'SignIn.html': { component: C9, module: '01-sign-up-onboarding', title: "2 · Sign in" },
  'SignInError.html': { component: C10, module: '01-sign-up-onboarding', title: "3 · Sign in · wrong password" },
  'SignUp.html': { component: C11, module: '01-sign-up-onboarding', title: "4 · Create account" },
  'VerifyEmail.html': { component: C12, module: '01-sign-up-onboarding', title: "5 · Verify email" },
  'AskSenior.html': { component: C13, module: '02-find-book', title: "7 · Ask a senior (written question)" },
  'Booked.html': { component: C14, module: '02-find-book', title: "13 · Booking confirmed" },
  'Checkout.html': { component: C15, module: '02-find-book', title: "8 · Checkout" },
  'Main.html': { component: C16, module: '02-find-book', title: "1 · Find a mentor" },
  'MainEmpty.html': { component: C17, module: '02-find-book', title: "2 · Find a mentor · no results" },
  'MainLoading.html': { component: C18, module: '02-find-book', title: "3 · Find a mentor · loading" },
  'MainPaused.html': { component: C19, module: '02-find-book', title: "4 · Find a mentor · bookings paused" },
  'Mentor.html': { component: C20, module: '02-find-book', title: "5 · Mentor profile & booking" },
  'MentorRequested.html': { component: C21, module: '02-find-book', title: "6 · Mentor profile · request sent pop-up" },
  'PaymentResult.html': { component: C22, module: '02-find-book', title: "9 · Payment received" },
  'PaymentResultCancelled.html': { component: C23, module: '02-find-book', title: "11 · Payment cancelled" },
  'PaymentResultFailed.html': { component: C24, module: '02-find-book', title: "10 · Payment failed" },
  'PaymentResultPending.html': { component: C25, module: '02-find-book', title: "12 · Payment processing" },
  'BookingDetail.html': { component: C26, module: '03-bookings-messages', title: "3 · Booking details" },
  'BookingDetailCancel.html': { component: C27, module: '03-bookings-messages', title: "4 · Cancel booking pop-up" },
  'BookingDetailReschedule.html': { component: C28, module: '03-bookings-messages', title: "5 · Reschedule pop-up" },
  'Bookings.html': { component: C29, module: '03-bookings-messages', title: "1 · My bookings" },
  'BookingsNotifications.html': { component: C30, module: '03-bookings-messages', title: "2 · My bookings · notifications open" },
  'Emails.html': { component: C31, module: '03-bookings-messages', title: "7 · Email templates" },
  'Messages.html': { component: C32, module: '03-bookings-messages', title: "6 · Messages" },
  'AfterSession.html': { component: C33, module: '04-live-session', title: "7 · Confirm, rate or dispute" },
  'Lobby.html': { component: C34, module: '04-live-session', title: "1 · Lobby & device check" },
  'Room.html': { component: C35, module: '04-live-session', title: "2 · Live video room" },
  'RoomLeave.html': { component: C36, module: '04-live-session', title: "5 · Room · leave pop-up" },
  'RoomReconnecting.html': { component: C37, module: '04-live-session', title: "4 · Room · reconnecting" },
  'RoomRecording.html': { component: C38, module: '04-live-session', title: "6 · Room · AI notes consent" },
  'RoomWaiting.html': { component: C39, module: '04-live-session', title: "3 · Room · waiting for mentor" },
  'Assistant.html': { component: C40, module: '05-ai-agents', title: "1 · AI assistant" },
  'AssistantGuardrail.html': { component: C41, module: '05-ai-agents', title: "2 · AI assistant · declines visa odds" },
  'AssistantLimit.html': { component: C42, module: '05-ai-agents', title: "3 · AI assistant · daily limit" },
  'Checklist.html': { component: C43, module: '05-ai-agents', title: "4 · Checklist & roadmap" },
  'ChecklistReport.html': { component: C44, module: '05-ai-agents', title: "5 · Checklist · report wrong info" },
  'Housing.html': { component: C45, module: '05-ai-agents', title: "8 · Housing agent" },
  'HousingRequest.html': { component: C46, module: '05-ai-agents', title: "9 · Housing · request a room" },
  'Professors.html': { component: C47, module: '05-ai-agents', title: "7 · Professor finder" },
  'Scholarships.html': { component: C48, module: '05-ai-agents', title: "6 · Scholarship finder" },
  'Admits.html': { component: C49, module: '06-community', title: "3 · Admits & rejects" },
  'Community.html': { component: C50, module: '06-community', title: "1 · Communities" },
  'CommunityCompose.html': { component: C51, module: '06-community', title: "2 · Communities · new post pop-up" },
  'Guide.html': { component: C52, module: '06-community', title: "4 · Public country guide" },
  'ParentView.html': { component: C53, module: '07-account', title: "3 · Parent view (under-18s)" },
  'Settings.html': { component: C54, module: '07-account', title: "1 · Settings" },
  'SettingsDelete.html': { component: C55, module: '07-account', title: "2 · Delete account pop-up" },
  'Admin.html': { component: C56, module: '08-mentor-admin-university', title: "5 · Admin · verification" },
  'AdminConfirm.html': { component: C57, module: '08-mentor-admin-university', title: "10 · Admin · confirm refund pop-up" },
  'AdminFacts.html': { component: C58, module: '08-mentor-admin-university', title: "7 · Admin · fact cards" },
  'AdminMetrics.html': { component: C59, module: '08-mentor-admin-university', title: "8 · Admin · metrics" },
  'AdminModeration.html': { component: C60, module: '08-mentor-admin-university', title: "6 · Admin · moderation" },
  'AdminPlatform.html': { component: C61, module: '08-mentor-admin-university', title: "9 · Admin · kill switches" },
  'AdminTwoFA.html': { component: C62, module: '08-mentor-admin-university', title: "3 · Admin 2-step sign-in" },
  'MentorAvailability.html': { component: C63, module: '08-mentor-admin-university', title: "2 · Availability & prices" },
  'MentorDash.html': { component: C64, module: '08-mentor-admin-university', title: "1 · Mentor dashboard" },
  'TwoFASetup.html': { component: C65, module: '08-mentor-admin-university', title: "4 · Admin 2-step setup" },
  'UniPortal.html': { component: C66, module: '08-mentor-admin-university', title: "11 · University portal" },
  'Help.html': { component: C67, module: '09-system-content', title: "5 · Help centre" },
  'Legal.html': { component: C68, module: '09-system-content', title: "4 · Terms & policies" },
  'Maintenance.html': { component: C69, module: '09-system-content', title: "3 · Status & maintenance" },
  'NotFound.html': { component: C70, module: '09-system-content', title: "1 · 404 page" },
  'NotFoundError.html': { component: C71, module: '09-system-content', title: "2 · 500 error" },
  'PhoneAccountState.html': { component: C72, module: '10-phone', title: "38 · Account locked" },
  'PhoneAfterSession.html': { component: C73, module: '10-phone', title: "26 · How was your session?" },
  'PhoneAssistant.html': { component: C74, module: '10-phone', title: "27 · AI assistant" },
  'PhoneBilling.html': { component: C75, module: '10-phone', title: "34 · Payments and receipts" },
  'PhoneBillingReceipt.html': { component: C76, module: '10-phone', title: "35 · Payments and receipts · Receipt pop-up" },
  'PhoneBookingDetail.html': { component: C77, module: '10-phone', title: "18 · Booking SAM-24817" },
  'PhoneBookingDetailCancel.html': { component: C78, module: '10-phone', title: "19 · Booking SAM-24817 · Cancel pop-up" },
  'PhoneBookings.html': { component: C79, module: '10-phone', title: "14 · My bookings" },
  'PhoneBookingsMenu.html': { component: C80, module: '10-phone', title: "15 · My bookings · Menu open" },
  'PhoneBookingsNotifications.html': { component: C81, module: '10-phone', title: "16 · My bookings · Notifications" },
  'PhoneBookingsWelcome.html': { component: C82, module: '10-phone', title: "17 · My bookings · Welcome pop-up" },
  'PhoneChecklist.html': { component: C83, module: '10-phone', title: "28 · Checklist and roadmap" },
  'PhoneCheckout.html': { component: C84, module: '10-phone', title: "12 · Checkout" },
  'PhoneCommunity.html': { component: C85, module: '10-phone', title: "29 · Communities" },
  'PhoneDispute.html': { component: C86, module: '10-phone', title: "36 · Report a problem" },
  'PhoneLanding.html': { component: C87, module: '10-phone', title: "1 · Study Abroad Mentor · Home" },
  'PhoneLandingMenu.html': { component: C88, module: '10-phone', title: "2 · Study Abroad Mentor · Home · Menu open" },
  'PhoneLobby.html': { component: C89, module: '10-phone', title: "22 · Get ready to join" },
  'PhoneMain.html': { component: C90, module: '10-phone', title: "7 · Find a mentor" },
  'PhoneMainFilters.html': { component: C91, module: '10-phone', title: "9 · Find a mentor · Filters sheet" },
  'PhoneMainMenu.html': { component: C92, module: '10-phone', title: "8 · Find a mentor · Menu open" },
  'PhoneMentor.html': { component: C93, module: '10-phone', title: "10 · Ayesha M. · Mentor profile" },
  'PhoneMentorDash.html': { component: C94, module: '10-phone', title: "31 · Mentor dashboard" },
  'PhoneMentorRequested.html': { component: C95, module: '10-phone', title: "11 · Ayesha M. · Mentor profile · Request sent pop-up" },
  'PhoneMessages.html': { component: C96, module: '10-phone', title: "20 · Messages" },
  'PhoneMessagesMenu.html': { component: C97, module: '10-phone', title: "21 · Messages · Menu open" },
  'PhoneNotifications.html': { component: C98, module: '10-phone', title: "32 · Notifications" },
  'PhoneOnboarding.html': { component: C99, module: '10-phone', title: "6 · Get started · Your plans" },
  'PhonePaymentResult.html': { component: C100, module: '10-phone', title: "13 · Payment" },
  'PhonePayouts.html': { component: C101, module: '10-phone', title: "39 · Mentor · Earnings and payouts" },
  'PhoneRoom.html': { component: C102, module: '10-phone', title: "23 · Live session" },
  'PhoneRoomChat.html': { component: C103, module: '10-phone', title: "24 · Live session · Chat open" },
  'PhoneRoomLeave.html': { component: C104, module: '10-phone', title: "25 · Live session · Leave pop-up" },
  'PhoneSecurity.html': { component: C105, module: '10-phone', title: "33 · Sign-in and security" },
  'PhoneSettings.html': { component: C106, module: '10-phone', title: "30 · Settings" },
  'PhoneSignIn.html': { component: C107, module: '10-phone', title: "3 · Sign in" },
  'PhoneSignInError.html': { component: C108, module: '10-phone', title: "4 · Sign in · Wrong password" },
  'PhoneSignUp.html': { component: C109, module: '10-phone', title: "5 · Create account" },
  'PhoneSupport.html': { component: C110, module: '10-phone', title: "37 · Help and support" },
  'PhoneUrBookings.html': { component: C111, module: '11-urdu-rtl', title: "10 · میری بکنگز (phone)" },
  'PhoneUrBookingsMenu.html': { component: C112, module: '11-urdu-rtl', title: "11 · میری بکنگز · مینیو کھلا (phone)" },
  'PhoneUrBookingsNotifications.html': { component: C113, module: '11-urdu-rtl', title: "12 · میری بکنگز · اطلاعات (phone)" },
  'PhoneUrCheckout.html': { component: C114, module: '11-urdu-rtl', title: "9 · ادائیگی (phone)" },
  'PhoneUrLanding.html': { component: C115, module: '11-urdu-rtl', title: "1 · Study Abroad Mentor · ہوم (phone)" },
  'PhoneUrLandingMenu.html': { component: C116, module: '11-urdu-rtl', title: "2 · Study Abroad Mentor · ہوم · مینیو کھلا (phone)" },
  'PhoneUrMain.html': { component: C117, module: '11-urdu-rtl', title: "5 · مینٹور تلاش کریں (phone)" },
  'PhoneUrMainFilters.html': { component: C118, module: '11-urdu-rtl', title: "6 · مینٹور تلاش کریں · فلٹر شیٹ (phone)" },
  'PhoneUrMentor.html': { component: C119, module: '11-urdu-rtl', title: "7 · عائشہ م. · مینٹور پروفائل (phone)" },
  'PhoneUrMentorRequested.html': { component: C120, module: '11-urdu-rtl', title: "8 · عائشہ م. · مینٹور پروفائل · درخواست بھیج دی گئی (phone)" },
  'PhoneUrMessages.html': { component: C121, module: '11-urdu-rtl', title: "13 · پیغامات (phone)" },
  'PhoneUrMessagesMenu.html': { component: C122, module: '11-urdu-rtl', title: "14 · پیغامات · مینیو کھلا (phone)" },
  'PhoneUrSignIn.html': { component: C123, module: '11-urdu-rtl', title: "3 · سائن اِن (phone)" },
  'PhoneUrSignInError.html': { component: C124, module: '11-urdu-rtl', title: "4 · سائن اِن · غلط پاس ورڈ (phone)" },
  'UrBookings.html': { component: C125, module: '11-urdu-rtl', title: "9 · میری بکنگز (اردو)" },
  'UrBookingsNotifications.html': { component: C126, module: '11-urdu-rtl', title: "10 · میری بکنگز (اردو) · اطلاعات کھلی" },
  'UrCheckout.html': { component: C127, module: '11-urdu-rtl', title: "8 · ادائیگی (اردو)" },
  'UrLanding.html': { component: C128, module: '11-urdu-rtl', title: "1 · Study Abroad Mentor · ہوم (اردو)" },
  'UrMain.html': { component: C129, module: '11-urdu-rtl', title: "4 · مینٹور تلاش کریں (اردو)" },
  'UrMainEmpty.html': { component: C130, module: '11-urdu-rtl', title: "5 · مینٹور تلاش کریں (اردو) · کوئی نتیجہ نہیں" },
  'UrMentor.html': { component: C131, module: '11-urdu-rtl', title: "6 · عائشہ م. · مینٹور پروفائل (اردو)" },
  'UrMentorRequested.html': { component: C132, module: '11-urdu-rtl', title: "7 · عائشہ م. · مینٹور پروفائل (اردو) · درخواست بھیج دی گئی" },
  'UrMessages.html': { component: C133, module: '11-urdu-rtl', title: "11 · پیغامات (اردو)" },
  'UrSignIn.html': { component: C134, module: '11-urdu-rtl', title: "2 · سائن اِن (اردو)" },
  'UrSignInError.html': { component: C135, module: '11-urdu-rtl', title: "3 · سائن اِن (اردو) · غلط پاس ورڈ" },
  'AccountState.html': { component: C136, module: '12-account-money-safety', title: "14 · Account locked" },
  'AccountStateExpired.html': { component: C137, module: '12-account-money-safety', title: "16 · Account locked · Signed out after inactivity" },
  'AccountStateSuspended.html': { component: C138, module: '12-account-money-safety', title: "15 · Account locked · Account restricted" },
  'Billing.html': { component: C139, module: '12-account-money-safety', title: "7 · Payments and receipts" },
  'BillingReceipt.html': { component: C140, module: '12-account-money-safety', title: "8 · Payments and receipts · Receipt pop-up" },
  'BillingRefund.html': { component: C141, module: '12-account-money-safety', title: "9 · Payments and receipts · Refund tracker" },
  'BookingsTerms.html': { component: C142, module: '12-account-money-safety', title: "19 · My bookings · Updated terms pop-up" },
  'BookingsTimeout.html': { component: C143, module: '12-account-money-safety', title: "20 · My bookings · Session timeout warning" },
  'BookingsTour.html': { component: C144, module: '12-account-money-safety', title: "18 · My bookings · Product tour tip" },
  'BookingsWelcome.html': { component: C145, module: '12-account-money-safety', title: "17 · My bookings · Welcome pop-up (first run)" },
  'Dispute.html': { component: C146, module: '12-account-money-safety', title: "10 · Report a problem" },
  'DisputeOpen.html': { component: C147, module: '12-account-money-safety', title: "11 · Report a problem · Case opened" },
  'LandingCookieprefs.html': { component: C148, module: '12-account-money-safety', title: "23 · Study Abroad Mentor · Home · Cookie settings pop-up" },
  'LandingCookies.html': { component: C149, module: '12-account-money-safety', title: "22 · Study Abroad Mentor · Home · Cookie banner" },
  'LobbyBlocked.html': { component: C150, module: '12-account-money-safety', title: "24 · Get ready to join · Camera blocked by browser" },
  'MessagesReport.html': { component: C151, module: '12-account-money-safety', title: "21 · Messages · Report or block pop-up" },
  'Notifications.html': { component: C152, module: '12-account-money-safety', title: "1 · Notifications" },
  'NotificationsEmpty.html': { component: C153, module: '12-account-money-safety', title: "2 · Notifications · All caught up" },
  'ParentViewMinor.html': { component: C154, module: '12-account-money-safety', title: "27 · Parent view · Under-18 account (after public launch)" },
  'Security.html': { component: C155, module: '12-account-money-safety', title: "3 · Sign-in and security" },
  'SecurityEmail.html': { component: C156, module: '12-account-money-safety', title: "5 · Sign-in and security · Change email pop-up" },
  'SecuritySignout.html': { component: C157, module: '12-account-money-safety', title: "4 · Sign-in and security · Sign out everywhere pop-up" },
  'SecurityTwofa.html': { component: C158, module: '12-account-money-safety', title: "6 · Sign-in and security · Turn on 2-step verification" },
  'SettingsExport.html': { component: C159, module: '12-account-money-safety', title: "26 · Settings · Data export ready" },
  'SettingsParent.html': { component: C160, module: '12-account-money-safety', title: "25 · Settings · Invite parent pop-up" },
  'Support.html': { component: C161, module: '12-account-money-safety', title: "12 · Help and support" },
  'SupportNew.html': { component: C162, module: '12-account-money-safety', title: "13 · Help and support · New request pop-up" },
  'Deliverable.html': { component: C163, module: '13-mentor-business', title: "7 · Mentor · Written review" },
  'DeliverableSent.html': { component: C164, module: '13-mentor-business', title: "8 · Mentor · Written review · Feedback delivered" },
  'MentorProfile.html': { component: C165, module: '13-mentor-business', title: "2 · Mentor · Public profile" },
  'MentorProfileService.html': { component: C166, module: '13-mentor-business', title: "3 · Mentor · Public profile · Edit service pop-up" },
  'MentorProfileUnsaved.html': { component: C167, module: '13-mentor-business', title: "4 · Mentor · Public profile · Unsaved changes pop-up" },
  'MentorWelcome.html': { component: C168, module: '13-mentor-business', title: "1 · Mentor · You're verified" },
  'Payouts.html': { component: C169, module: '13-mentor-business', title: "9 · Mentor · Earnings and payouts" },
  'PayoutsMethod.html': { component: C170, module: '13-mentor-business', title: "10 · Mentor · Earnings and payouts · Add payout method pop-up" },
  'PayoutsStatement.html': { component: C171, module: '13-mentor-business', title: "11 · Mentor · Earnings and payouts · Payout statement" },
  'Reviews.html': { component: C172, module: '13-mentor-business', title: "5 · Mentor · Reviews" },
  'ReviewsReport.html': { component: C173, module: '13-mentor-business', title: "6 · Mentor · Reviews · Report review pop-up" },
  'AdminAudit.html': { component: C174, module: '14-admin-console', title: "11 · Admin · Audit log" },
  'AdminAuditEntry.html': { component: C175, module: '14-admin-console', title: "12 · Admin · Audit log · Log entry details" },
  'AdminCase.html': { component: C176, module: '14-admin-console', title: "5 · Admin · Case CASE-1093" },
  'AdminCaseDecide.html': { component: C177, module: '14-admin-console', title: "6 · Admin · Case CASE-1093 · Confirm decision pop-up" },
  'AdminDispute.html': { component: C178, module: '14-admin-console', title: "1 · Admin · Disputes tab" },
  'AdminFinance.html': { component: C179, module: '14-admin-console', title: "8 · Admin · Finance and reports" },
  'AdminFinanceExport.html': { component: C180, module: '14-admin-console', title: "10 · Admin · Finance and reports · Schedule report pop-up" },
  'AdminFinancePayout.html': { component: C181, module: '14-admin-console', title: "9 · Admin · Finance and reports · Run payout batch pop-up" },
  'AdminSupport.html': { component: C182, module: '14-admin-console', title: "7 · Admin · Support inbox" },
  'AdminTeam.html': { component: C183, module: '14-admin-console', title: "13 · Admin · Team and roles" },
  'AdminTeamInvite.html': { component: C184, module: '14-admin-console', title: "14 · Admin · Team and roles · Invite admin pop-up" },
  'AdminUsers.html': { component: C185, module: '14-admin-console', title: "2 · Admin · Users" },
  'AdminUsersSuspend.html': { component: C186, module: '14-admin-console', title: "4 · Admin · Users · Restrict account pop-up" },
  'AdminUsersUser.html': { component: C187, module: '14-admin-console', title: "3 · Admin · Users · User details drawer" },
  'Errors.html': { component: C188, module: '15-system-states-feedback', title: "1 · No access" },
  'ErrorsBrowser.html': { component: C189, module: '15-system-states-feedback', title: "3 · No access · Browser not supported" },
  'ErrorsOffline.html': { component: C190, module: '15-system-states-feedback', title: "2 · No access · You're offline" },
  'ErrorsRatelimit.html': { component: C191, module: '15-system-states-feedback', title: "4 · No access · Too many requests" },
  'Patterns.html': { component: C192, module: '15-system-states-feedback', title: "5 · Alerts, toasts and empty states" },
  'AdminLeadQueue.html': { component: C193, module: '16-mentor-sourcing', title: "8 · Admin · Lead review" },
  'AdminLeadQueueBulk.html': { component: C194, module: '16-mentor-sourcing', title: "14 · Admin · Lead review · Approve and email selected pop-up" },
  'AdminLeadQueueDuplicate.html': { component: C195, module: '16-mentor-sourcing', title: "11 · Admin · Lead review · Possible duplicate pop-up" },
  'AdminLeadQueueEmail.html': { component: C196, module: '16-mentor-sourcing', title: "12 · Admin · Lead review · Email lead pop-up" },
  'AdminLeadQueueLead.html': { component: C197, module: '16-mentor-sourcing', title: "9 · Admin · Lead review · Lead details drawer" },
  'AdminLeadQueueReject.html': { component: C198, module: '16-mentor-sourcing', title: "10 · Admin · Lead review · Reject lead pop-up" },
  'AdminLeadQueueWhatsapp.html': { component: C199, module: '16-mentor-sourcing', title: "13 · Admin · Lead review · WhatsApp pop-up (after reply)" },
  'AdminLeadRun.html': { component: C200, module: '16-mentor-sourcing', title: "4 · Admin · Sourcing run" },
  'AdminLeadRunBlocked.html': { component: C201, module: '16-mentor-sourcing', title: "6 · Admin · Sourcing run · Source paused (rate limit)" },
  'AdminLeadRunDone.html': { component: C202, module: '16-mentor-sourcing', title: "5 · Admin · Sourcing run · Run finished" },
  'AdminLeadRunStop.html': { component: C203, module: '16-mentor-sourcing', title: "7 · Admin · Sourcing run · Stop run pop-up" },
  'AdminLeadSettings.html': { component: C204, module: '16-mentor-sourcing', title: "17 · Admin · Sourcing agent settings" },
  'AdminLeadSettingsSuppress.html': { component: C205, module: '16-mentor-sourcing', title: "18 · Admin · Sourcing agent settings · Add to do-not-contact pop-up" },
  'AdminLeads.html': { component: C206, module: '16-mentor-sourcing', title: "1 · Admin · Mentor sourcing" },
  'AdminLeadsEmpty.html': { component: C207, module: '16-mentor-sourcing', title: "3 · Admin · Mentor sourcing · No searches yet" },
  'AdminLeadsNew.html': { component: C208, module: '16-mentor-sourcing', title: "2 · Admin · Mentor sourcing · New search pop-up" },
  'AdminOutreach.html': { component: C209, module: '16-mentor-sourcing', title: "15 · Admin · Outreach" },
  'AdminOutreachTemplate.html': { component: C210, module: '16-mentor-sourcing', title: "16 · Admin · Outreach · Edit template pop-up" },
  'MentorInvite.html': { component: C211, module: '16-mentor-sourcing', title: "19 · Mentor invitation" },
  'MentorInviteOptout.html': { component: C212, module: '16-mentor-sourcing', title: "20 · Mentor invitation · Opt-out pop-up" },
  'PhoneMentorInvite.html': { component: C213, module: '16-mentor-sourcing', title: "Mentor invitation · phone" },
  'PhoneMentorInviteOptout.html': { component: C214, module: '16-mentor-sourcing', title: "Mentor invitation · phone · Opt-out pop-up" },
};
export const DEFAULT_SCREEN = 'Landing.html';
