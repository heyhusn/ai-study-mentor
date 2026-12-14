# Study Abroad Mentor: design handoff pack

215 screens and pop-ups exported from the design canvas as plain HTML + CSS, plus a JPG screenshot of each. No build step, no framework, and no design-tool runtime.

## What's inside

```
css/
  tokens.css       colours (light + dark), spacing, radius, fonts. Start here.
  components.css   buttons, badges, mentor card, notices, fields, tracker
  app.css          layout, shell, tables, modals, drawers, phone rules
  base.css         small reset
screens/<section>/<Screen>.html    one static page per screen or pop-up state
screenshots/<section>/<Screen>.jpg what it should look like
```

- Open any `.html` file in a browser, or with the Live Preview extension in VS Code. Links between screens work.
- **Dark mode:** in a screen's HTML, change `data-theme="light"` to `data-theme="dark"` on the first `<div>`. Every colour comes from `tokens.css`.
- **Phone:** the same CSS is responsive. Narrow the window to 390px, or open files in `screens/10-phone/`.
- **Urdu (RTL):** `screens/11-urdu-rtl/`. They use `lang="ur"` and `dir="rtl"`.
- Pop-ups and drawers are separate files. For example, `AdminLeadQueueEmail.html` is the Lead review screen with the email pop-up open.
- The pages are static snapshots. Buttons don't change state. The interaction is described by the screen names and the pop-up states.

## Using it with an AI coding extension in VS Code

1. Unzip into your project, e.g. `design/`.
2. Point the assistant at **one screen at a time**. Don't give it the whole folder. For example:

   > Build the Lead review page in React + Tailwind. Match `design/screens/16-mentor-sourcing/AdminLeadQueue.html` and the screenshot `design/screenshots/16-mentor-sourcing/AdminLeadQueue.jpg`. Use the CSS variables in `design/css/tokens.css` for every colour, spacing step and radius. Don't hard-code hex values.

3. Do `tokens.css` first (map it into your Tailwind theme or CSS variables). Then build the shared components from `components.css`, then the pages.

## Screen index

### 2 · Find & book

| Screen | HTML | Screenshot |
|---|---|---|
| Find a mentor | [`Main.html`](screens/02-find-book/Main.html) | [jpg](screenshots/02-find-book/Main.jpg) |
| Find a mentor · no results | [`MainEmpty.html`](screens/02-find-book/MainEmpty.html) | [jpg](screenshots/02-find-book/MainEmpty.jpg) |
| Find a mentor · loading | [`MainLoading.html`](screens/02-find-book/MainLoading.html) | [jpg](screenshots/02-find-book/MainLoading.jpg) |
| Find a mentor · bookings paused | [`MainPaused.html`](screens/02-find-book/MainPaused.html) | [jpg](screenshots/02-find-book/MainPaused.jpg) |
| Mentor profile & booking | [`Mentor.html`](screens/02-find-book/Mentor.html) | [jpg](screenshots/02-find-book/Mentor.jpg) |
| Mentor profile · request sent pop-up | [`MentorRequested.html`](screens/02-find-book/MentorRequested.html) | [jpg](screenshots/02-find-book/MentorRequested.jpg) |
| Ask a senior (written question) | [`AskSenior.html`](screens/02-find-book/AskSenior.html) | [jpg](screenshots/02-find-book/AskSenior.jpg) |
| Checkout | [`Checkout.html`](screens/02-find-book/Checkout.html) | [jpg](screenshots/02-find-book/Checkout.jpg) |
| Payment received | [`PaymentResult.html`](screens/02-find-book/PaymentResult.html) | [jpg](screenshots/02-find-book/PaymentResult.jpg) |
| Payment failed | [`PaymentResultFailed.html`](screens/02-find-book/PaymentResultFailed.html) | [jpg](screenshots/02-find-book/PaymentResultFailed.jpg) |
| Payment cancelled | [`PaymentResultCancelled.html`](screens/02-find-book/PaymentResultCancelled.html) | [jpg](screenshots/02-find-book/PaymentResultCancelled.jpg) |
| Payment processing | [`PaymentResultPending.html`](screens/02-find-book/PaymentResultPending.html) | [jpg](screenshots/02-find-book/PaymentResultPending.jpg) |
| Booking confirmed | [`Booked.html`](screens/02-find-book/Booked.html) | [jpg](screenshots/02-find-book/Booked.jpg) |

### 3 · Bookings & messages

| Screen | HTML | Screenshot |
|---|---|---|
| My bookings | [`Bookings.html`](screens/03-bookings-messages/Bookings.html) | [jpg](screenshots/03-bookings-messages/Bookings.jpg) |
| My bookings · notifications open | [`BookingsNotifications.html`](screens/03-bookings-messages/BookingsNotifications.html) | [jpg](screenshots/03-bookings-messages/BookingsNotifications.jpg) |
| Booking details | [`BookingDetail.html`](screens/03-bookings-messages/BookingDetail.html) | [jpg](screenshots/03-bookings-messages/BookingDetail.jpg) |
| Cancel booking pop-up | [`BookingDetailCancel.html`](screens/03-bookings-messages/BookingDetailCancel.html) | [jpg](screenshots/03-bookings-messages/BookingDetailCancel.jpg) |
| Reschedule pop-up | [`BookingDetailReschedule.html`](screens/03-bookings-messages/BookingDetailReschedule.html) | [jpg](screenshots/03-bookings-messages/BookingDetailReschedule.jpg) |
| Messages | [`Messages.html`](screens/03-bookings-messages/Messages.html) | [jpg](screenshots/03-bookings-messages/Messages.jpg) |
| Email templates | [`Emails.html`](screens/03-bookings-messages/Emails.html) | [jpg](screenshots/03-bookings-messages/Emails.jpg) |

### 4 · Live session

| Screen | HTML | Screenshot |
|---|---|---|
| Lobby & device check | [`Lobby.html`](screens/04-live-session/Lobby.html) | [jpg](screenshots/04-live-session/Lobby.jpg) |
| Live video room | [`Room.html`](screens/04-live-session/Room.html) | [jpg](screenshots/04-live-session/Room.jpg) |
| Room · waiting for mentor | [`RoomWaiting.html`](screens/04-live-session/RoomWaiting.html) | [jpg](screenshots/04-live-session/RoomWaiting.jpg) |
| Room · reconnecting | [`RoomReconnecting.html`](screens/04-live-session/RoomReconnecting.html) | [jpg](screenshots/04-live-session/RoomReconnecting.jpg) |
| Room · leave pop-up | [`RoomLeave.html`](screens/04-live-session/RoomLeave.html) | [jpg](screenshots/04-live-session/RoomLeave.jpg) |
| Room · AI notes consent | [`RoomRecording.html`](screens/04-live-session/RoomRecording.html) | [jpg](screenshots/04-live-session/RoomRecording.jpg) |
| Confirm, rate or dispute | [`AfterSession.html`](screens/04-live-session/AfterSession.html) | [jpg](screenshots/04-live-session/AfterSession.jpg) |

### 5 · AI agents

| Screen | HTML | Screenshot |
|---|---|---|
| AI assistant | [`Assistant.html`](screens/05-ai-agents/Assistant.html) | [jpg](screenshots/05-ai-agents/Assistant.jpg) |
| AI assistant · declines visa odds | [`AssistantGuardrail.html`](screens/05-ai-agents/AssistantGuardrail.html) | [jpg](screenshots/05-ai-agents/AssistantGuardrail.jpg) |
| AI assistant · daily limit | [`AssistantLimit.html`](screens/05-ai-agents/AssistantLimit.html) | [jpg](screenshots/05-ai-agents/AssistantLimit.jpg) |
| Checklist & roadmap | [`Checklist.html`](screens/05-ai-agents/Checklist.html) | [jpg](screenshots/05-ai-agents/Checklist.jpg) |
| Checklist · report wrong info | [`ChecklistReport.html`](screens/05-ai-agents/ChecklistReport.html) | [jpg](screenshots/05-ai-agents/ChecklistReport.jpg) |
| Scholarship finder | [`Scholarships.html`](screens/05-ai-agents/Scholarships.html) | [jpg](screenshots/05-ai-agents/Scholarships.jpg) |
| Professor finder | [`Professors.html`](screens/05-ai-agents/Professors.html) | [jpg](screenshots/05-ai-agents/Professors.jpg) |
| Housing agent | [`Housing.html`](screens/05-ai-agents/Housing.html) | [jpg](screenshots/05-ai-agents/Housing.jpg) |
| Housing · request a room | [`HousingRequest.html`](screens/05-ai-agents/HousingRequest.html) | [jpg](screenshots/05-ai-agents/HousingRequest.jpg) |

### 6 · Community

| Screen | HTML | Screenshot |
|---|---|---|
| Communities | [`Community.html`](screens/06-community/Community.html) | [jpg](screenshots/06-community/Community.jpg) |
| Communities · new post pop-up | [`CommunityCompose.html`](screens/06-community/CommunityCompose.html) | [jpg](screenshots/06-community/CommunityCompose.jpg) |
| Admits & rejects | [`Admits.html`](screens/06-community/Admits.html) | [jpg](screenshots/06-community/Admits.jpg) |
| Public country guide | [`Guide.html`](screens/06-community/Guide.html) | [jpg](screenshots/06-community/Guide.jpg) |

### 7 · Account

| Screen | HTML | Screenshot |
|---|---|---|
| Settings | [`Settings.html`](screens/07-account/Settings.html) | [jpg](screenshots/07-account/Settings.jpg) |
| Delete account pop-up | [`SettingsDelete.html`](screens/07-account/SettingsDelete.html) | [jpg](screenshots/07-account/SettingsDelete.jpg) |
| Parent view (under-18s) | [`ParentView.html`](screens/07-account/ParentView.html) | [jpg](screenshots/07-account/ParentView.jpg) |

### 8 · Mentor, admin & university

| Screen | HTML | Screenshot |
|---|---|---|
| Mentor dashboard | [`MentorDash.html`](screens/08-mentor-admin-university/MentorDash.html) | [jpg](screenshots/08-mentor-admin-university/MentorDash.jpg) |
| Availability & prices | [`MentorAvailability.html`](screens/08-mentor-admin-university/MentorAvailability.html) | [jpg](screenshots/08-mentor-admin-university/MentorAvailability.jpg) |
| Admin 2-step sign-in | [`AdminTwoFA.html`](screens/08-mentor-admin-university/AdminTwoFA.html) | [jpg](screenshots/08-mentor-admin-university/AdminTwoFA.jpg) |
| Admin 2-step setup | [`TwoFASetup.html`](screens/08-mentor-admin-university/TwoFASetup.html) | [jpg](screenshots/08-mentor-admin-university/TwoFASetup.jpg) |
| Admin · verification | [`Admin.html`](screens/08-mentor-admin-university/Admin.html) | [jpg](screenshots/08-mentor-admin-university/Admin.jpg) |
| Admin · moderation | [`AdminModeration.html`](screens/08-mentor-admin-university/AdminModeration.html) | [jpg](screenshots/08-mentor-admin-university/AdminModeration.jpg) |
| Admin · fact cards | [`AdminFacts.html`](screens/08-mentor-admin-university/AdminFacts.html) | [jpg](screenshots/08-mentor-admin-university/AdminFacts.jpg) |
| Admin · metrics | [`AdminMetrics.html`](screens/08-mentor-admin-university/AdminMetrics.html) | [jpg](screenshots/08-mentor-admin-university/AdminMetrics.jpg) |
| Admin · kill switches | [`AdminPlatform.html`](screens/08-mentor-admin-university/AdminPlatform.html) | [jpg](screenshots/08-mentor-admin-university/AdminPlatform.jpg) |
| Admin · confirm refund pop-up | [`AdminConfirm.html`](screens/08-mentor-admin-university/AdminConfirm.html) | [jpg](screenshots/08-mentor-admin-university/AdminConfirm.jpg) |
| University portal | [`UniPortal.html`](screens/08-mentor-admin-university/UniPortal.html) | [jpg](screenshots/08-mentor-admin-university/UniPortal.jpg) |

### 9 · System & content

| Screen | HTML | Screenshot |
|---|---|---|
| 404 page | [`NotFound.html`](screens/09-system-content/NotFound.html) | [jpg](screenshots/09-system-content/NotFound.jpg) |
| 500 error | [`NotFoundError.html`](screens/09-system-content/NotFoundError.html) | [jpg](screenshots/09-system-content/NotFoundError.jpg) |
| Status & maintenance | [`Maintenance.html`](screens/09-system-content/Maintenance.html) | [jpg](screenshots/09-system-content/Maintenance.jpg) |
| Terms & policies | [`Legal.html`](screens/09-system-content/Legal.html) | [jpg](screenshots/09-system-content/Legal.jpg) |
| Help centre | [`Help.html`](screens/09-system-content/Help.html) | [jpg](screenshots/09-system-content/Help.jpg) |

### 11 · اردو (Urdu, RTL)

| Screen | HTML | Screenshot |
|---|---|---|
| Study Abroad Mentor · ہوم (اردو) | [`UrLanding.html`](screens/11-urdu-rtl/UrLanding.html) | [jpg](screenshots/11-urdu-rtl/UrLanding.jpg) |
| سائن اِن (اردو) | [`UrSignIn.html`](screens/11-urdu-rtl/UrSignIn.html) | [jpg](screenshots/11-urdu-rtl/UrSignIn.jpg) |
| سائن اِن (اردو) · غلط پاس ورڈ | [`UrSignInError.html`](screens/11-urdu-rtl/UrSignInError.html) | [jpg](screenshots/11-urdu-rtl/UrSignInError.jpg) |
| مینٹور تلاش کریں (اردو) | [`UrMain.html`](screens/11-urdu-rtl/UrMain.html) | [jpg](screenshots/11-urdu-rtl/UrMain.jpg) |
| مینٹور تلاش کریں (اردو) · کوئی نتیجہ نہیں | [`UrMainEmpty.html`](screens/11-urdu-rtl/UrMainEmpty.html) | [jpg](screenshots/11-urdu-rtl/UrMainEmpty.jpg) |
| عائشہ م. · مینٹور پروفائل (اردو) | [`UrMentor.html`](screens/11-urdu-rtl/UrMentor.html) | [jpg](screenshots/11-urdu-rtl/UrMentor.jpg) |
| عائشہ م. · مینٹور پروفائل (اردو) · درخواست بھیج دی گئی | [`UrMentorRequested.html`](screens/11-urdu-rtl/UrMentorRequested.html) | [jpg](screenshots/11-urdu-rtl/UrMentorRequested.jpg) |
| ادائیگی (اردو) | [`UrCheckout.html`](screens/11-urdu-rtl/UrCheckout.html) | [jpg](screenshots/11-urdu-rtl/UrCheckout.jpg) |
| میری بکنگز (اردو) | [`UrBookings.html`](screens/11-urdu-rtl/UrBookings.html) | [jpg](screenshots/11-urdu-rtl/UrBookings.jpg) |
| میری بکنگز (اردو) · اطلاعات کھلی | [`UrBookingsNotifications.html`](screens/11-urdu-rtl/UrBookingsNotifications.html) | [jpg](screenshots/11-urdu-rtl/UrBookingsNotifications.jpg) |
| پیغامات (اردو) | [`UrMessages.html`](screens/11-urdu-rtl/UrMessages.html) | [jpg](screenshots/11-urdu-rtl/UrMessages.jpg) |
| Study Abroad Mentor · ہوم (phone) | [`PhoneUrLanding.html`](screens/11-urdu-rtl/PhoneUrLanding.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrLanding.jpg) |
| Study Abroad Mentor · ہوم · مینیو کھلا (phone) | [`PhoneUrLandingMenu.html`](screens/11-urdu-rtl/PhoneUrLandingMenu.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrLandingMenu.jpg) |
| سائن اِن (phone) | [`PhoneUrSignIn.html`](screens/11-urdu-rtl/PhoneUrSignIn.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrSignIn.jpg) |
| سائن اِن · غلط پاس ورڈ (phone) | [`PhoneUrSignInError.html`](screens/11-urdu-rtl/PhoneUrSignInError.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrSignInError.jpg) |
| مینٹور تلاش کریں (phone) | [`PhoneUrMain.html`](screens/11-urdu-rtl/PhoneUrMain.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrMain.jpg) |
| مینٹور تلاش کریں · فلٹر شیٹ (phone) | [`PhoneUrMainFilters.html`](screens/11-urdu-rtl/PhoneUrMainFilters.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrMainFilters.jpg) |
| عائشہ م. · مینٹور پروفائل (phone) | [`PhoneUrMentor.html`](screens/11-urdu-rtl/PhoneUrMentor.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrMentor.jpg) |
| عائشہ م. · مینٹور پروفائل · درخواست بھیج دی گئی (phone) | [`PhoneUrMentorRequested.html`](screens/11-urdu-rtl/PhoneUrMentorRequested.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrMentorRequested.jpg) |
| ادائیگی (phone) | [`PhoneUrCheckout.html`](screens/11-urdu-rtl/PhoneUrCheckout.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrCheckout.jpg) |
| میری بکنگز (phone) | [`PhoneUrBookings.html`](screens/11-urdu-rtl/PhoneUrBookings.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrBookings.jpg) |
| میری بکنگز · مینیو کھلا (phone) | [`PhoneUrBookingsMenu.html`](screens/11-urdu-rtl/PhoneUrBookingsMenu.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrBookingsMenu.jpg) |
| میری بکنگز · اطلاعات (phone) | [`PhoneUrBookingsNotifications.html`](screens/11-urdu-rtl/PhoneUrBookingsNotifications.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrBookingsNotifications.jpg) |
| پیغامات (phone) | [`PhoneUrMessages.html`](screens/11-urdu-rtl/PhoneUrMessages.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrMessages.jpg) |
| پیغامات · مینیو کھلا (phone) | [`PhoneUrMessagesMenu.html`](screens/11-urdu-rtl/PhoneUrMessagesMenu.html) | [jpg](screenshots/11-urdu-rtl/PhoneUrMessagesMenu.jpg) |

### 1 · Sign-up & onboarding

| Screen | HTML | Screenshot |
|---|---|---|
| Home + waitlist | [`Landing.html`](screens/01-sign-up-onboarding/Landing.html) | [jpg](screenshots/01-sign-up-onboarding/Landing.jpg) |
| Sign in | [`SignIn.html`](screens/01-sign-up-onboarding/SignIn.html) | [jpg](screenshots/01-sign-up-onboarding/SignIn.jpg) |
| Sign in · wrong password | [`SignInError.html`](screens/01-sign-up-onboarding/SignInError.html) | [jpg](screenshots/01-sign-up-onboarding/SignInError.jpg) |
| Create account | [`SignUp.html`](screens/01-sign-up-onboarding/SignUp.html) | [jpg](screenshots/01-sign-up-onboarding/SignUp.jpg) |
| Verify email | [`VerifyEmail.html`](screens/01-sign-up-onboarding/VerifyEmail.html) | [jpg](screenshots/01-sign-up-onboarding/VerifyEmail.jpg) |
| Forgot password | [`ForgotPassword.html`](screens/01-sign-up-onboarding/ForgotPassword.html) | [jpg](screenshots/01-sign-up-onboarding/ForgotPassword.jpg) |
| Forgot password · email sent | [`ForgotPasswordSent.html`](screens/01-sign-up-onboarding/ForgotPasswordSent.html) | [jpg](screenshots/01-sign-up-onboarding/ForgotPasswordSent.jpg) |
| Choose new password | [`ForgotPasswordReset.html`](screens/01-sign-up-onboarding/ForgotPasswordReset.html) | [jpg](screenshots/01-sign-up-onboarding/ForgotPasswordReset.jpg) |
| Password changed | [`ForgotPasswordDone.html`](screens/01-sign-up-onboarding/ForgotPasswordDone.html) | [jpg](screenshots/01-sign-up-onboarding/ForgotPasswordDone.jpg) |
| Student onboarding | [`Onboarding.html`](screens/01-sign-up-onboarding/Onboarding.html) | [jpg](screenshots/01-sign-up-onboarding/Onboarding.jpg) |
| Mentor application | [`MentorApply.html`](screens/01-sign-up-onboarding/MentorApply.html) | [jpg](screenshots/01-sign-up-onboarding/MentorApply.jpg) |
| Mentor · under review | [`MentorPending.html`](screens/01-sign-up-onboarding/MentorPending.html) | [jpg](screenshots/01-sign-up-onboarding/MentorPending.jpg) |
| Mentor · more info needed | [`MentorPendingMore.html`](screens/01-sign-up-onboarding/MentorPendingMore.html) | [jpg](screenshots/01-sign-up-onboarding/MentorPendingMore.jpg) |

### 12 · Account, money & safety

| Screen | HTML | Screenshot |
|---|---|---|
| Notifications | [`Notifications.html`](screens/12-account-money-safety/Notifications.html) | [jpg](screenshots/12-account-money-safety/Notifications.jpg) |
| Notifications · All caught up | [`NotificationsEmpty.html`](screens/12-account-money-safety/NotificationsEmpty.html) | [jpg](screenshots/12-account-money-safety/NotificationsEmpty.jpg) |
| Sign-in and security | [`Security.html`](screens/12-account-money-safety/Security.html) | [jpg](screenshots/12-account-money-safety/Security.jpg) |
| Sign-in and security · Sign out everywhere pop-up | [`SecuritySignout.html`](screens/12-account-money-safety/SecuritySignout.html) | [jpg](screenshots/12-account-money-safety/SecuritySignout.jpg) |
| Sign-in and security · Change email pop-up | [`SecurityEmail.html`](screens/12-account-money-safety/SecurityEmail.html) | [jpg](screenshots/12-account-money-safety/SecurityEmail.jpg) |
| Sign-in and security · Turn on 2-step verification | [`SecurityTwofa.html`](screens/12-account-money-safety/SecurityTwofa.html) | [jpg](screenshots/12-account-money-safety/SecurityTwofa.jpg) |
| Payments and receipts | [`Billing.html`](screens/12-account-money-safety/Billing.html) | [jpg](screenshots/12-account-money-safety/Billing.jpg) |
| Payments and receipts · Receipt pop-up | [`BillingReceipt.html`](screens/12-account-money-safety/BillingReceipt.html) | [jpg](screenshots/12-account-money-safety/BillingReceipt.jpg) |
| Payments and receipts · Refund tracker | [`BillingRefund.html`](screens/12-account-money-safety/BillingRefund.html) | [jpg](screenshots/12-account-money-safety/BillingRefund.jpg) |
| Report a problem | [`Dispute.html`](screens/12-account-money-safety/Dispute.html) | [jpg](screenshots/12-account-money-safety/Dispute.jpg) |
| Report a problem · Case opened | [`DisputeOpen.html`](screens/12-account-money-safety/DisputeOpen.html) | [jpg](screenshots/12-account-money-safety/DisputeOpen.jpg) |
| Help and support | [`Support.html`](screens/12-account-money-safety/Support.html) | [jpg](screenshots/12-account-money-safety/Support.jpg) |
| Help and support · New request pop-up | [`SupportNew.html`](screens/12-account-money-safety/SupportNew.html) | [jpg](screenshots/12-account-money-safety/SupportNew.jpg) |
| Account locked | [`AccountState.html`](screens/12-account-money-safety/AccountState.html) | [jpg](screenshots/12-account-money-safety/AccountState.jpg) |
| Account locked · Account restricted | [`AccountStateSuspended.html`](screens/12-account-money-safety/AccountStateSuspended.html) | [jpg](screenshots/12-account-money-safety/AccountStateSuspended.jpg) |
| Account locked · Signed out after inactivity | [`AccountStateExpired.html`](screens/12-account-money-safety/AccountStateExpired.html) | [jpg](screenshots/12-account-money-safety/AccountStateExpired.jpg) |
| My bookings · Welcome pop-up (first run) | [`BookingsWelcome.html`](screens/12-account-money-safety/BookingsWelcome.html) | [jpg](screenshots/12-account-money-safety/BookingsWelcome.jpg) |
| My bookings · Product tour tip | [`BookingsTour.html`](screens/12-account-money-safety/BookingsTour.html) | [jpg](screenshots/12-account-money-safety/BookingsTour.jpg) |
| My bookings · Updated terms pop-up | [`BookingsTerms.html`](screens/12-account-money-safety/BookingsTerms.html) | [jpg](screenshots/12-account-money-safety/BookingsTerms.jpg) |
| My bookings · Session timeout warning | [`BookingsTimeout.html`](screens/12-account-money-safety/BookingsTimeout.html) | [jpg](screenshots/12-account-money-safety/BookingsTimeout.jpg) |
| Messages · Report or block pop-up | [`MessagesReport.html`](screens/12-account-money-safety/MessagesReport.html) | [jpg](screenshots/12-account-money-safety/MessagesReport.jpg) |
| Study Abroad Mentor · Home · Cookie banner | [`LandingCookies.html`](screens/12-account-money-safety/LandingCookies.html) | [jpg](screenshots/12-account-money-safety/LandingCookies.jpg) |
| Study Abroad Mentor · Home · Cookie settings pop-up | [`LandingCookieprefs.html`](screens/12-account-money-safety/LandingCookieprefs.html) | [jpg](screenshots/12-account-money-safety/LandingCookieprefs.jpg) |
| Get ready to join · Camera blocked by browser | [`LobbyBlocked.html`](screens/12-account-money-safety/LobbyBlocked.html) | [jpg](screenshots/12-account-money-safety/LobbyBlocked.jpg) |
| Settings · Invite parent pop-up | [`SettingsParent.html`](screens/12-account-money-safety/SettingsParent.html) | [jpg](screenshots/12-account-money-safety/SettingsParent.jpg) |
| Settings · Data export ready | [`SettingsExport.html`](screens/12-account-money-safety/SettingsExport.html) | [jpg](screenshots/12-account-money-safety/SettingsExport.jpg) |
| Parent view · Under-18 account (after public launch) | [`ParentViewMinor.html`](screens/12-account-money-safety/ParentViewMinor.html) | [jpg](screenshots/12-account-money-safety/ParentViewMinor.jpg) |

### 13 · Mentor business

| Screen | HTML | Screenshot |
|---|---|---|
| Mentor · You're verified | [`MentorWelcome.html`](screens/13-mentor-business/MentorWelcome.html) | [jpg](screenshots/13-mentor-business/MentorWelcome.jpg) |
| Mentor · Public profile | [`MentorProfile.html`](screens/13-mentor-business/MentorProfile.html) | [jpg](screenshots/13-mentor-business/MentorProfile.jpg) |
| Mentor · Public profile · Edit service pop-up | [`MentorProfileService.html`](screens/13-mentor-business/MentorProfileService.html) | [jpg](screenshots/13-mentor-business/MentorProfileService.jpg) |
| Mentor · Public profile · Unsaved changes pop-up | [`MentorProfileUnsaved.html`](screens/13-mentor-business/MentorProfileUnsaved.html) | [jpg](screenshots/13-mentor-business/MentorProfileUnsaved.jpg) |
| Mentor · Reviews | [`Reviews.html`](screens/13-mentor-business/Reviews.html) | [jpg](screenshots/13-mentor-business/Reviews.jpg) |
| Mentor · Reviews · Report review pop-up | [`ReviewsReport.html`](screens/13-mentor-business/ReviewsReport.html) | [jpg](screenshots/13-mentor-business/ReviewsReport.jpg) |
| Mentor · Written review | [`Deliverable.html`](screens/13-mentor-business/Deliverable.html) | [jpg](screenshots/13-mentor-business/Deliverable.jpg) |
| Mentor · Written review · Feedback delivered | [`DeliverableSent.html`](screens/13-mentor-business/DeliverableSent.html) | [jpg](screenshots/13-mentor-business/DeliverableSent.jpg) |
| Mentor · Earnings and payouts | [`Payouts.html`](screens/13-mentor-business/Payouts.html) | [jpg](screenshots/13-mentor-business/Payouts.jpg) |
| Mentor · Earnings and payouts · Add payout method pop-up | [`PayoutsMethod.html`](screens/13-mentor-business/PayoutsMethod.html) | [jpg](screenshots/13-mentor-business/PayoutsMethod.jpg) |
| Mentor · Earnings and payouts · Payout statement | [`PayoutsStatement.html`](screens/13-mentor-business/PayoutsStatement.html) | [jpg](screenshots/13-mentor-business/PayoutsStatement.jpg) |

### 14 · Admin console

| Screen | HTML | Screenshot |
|---|---|---|
| Admin · Disputes tab | [`AdminDispute.html`](screens/14-admin-console/AdminDispute.html) | [jpg](screenshots/14-admin-console/AdminDispute.jpg) |
| Admin · Users | [`AdminUsers.html`](screens/14-admin-console/AdminUsers.html) | [jpg](screenshots/14-admin-console/AdminUsers.jpg) |
| Admin · Users · User details drawer | [`AdminUsersUser.html`](screens/14-admin-console/AdminUsersUser.html) | [jpg](screenshots/14-admin-console/AdminUsersUser.jpg) |
| Admin · Users · Restrict account pop-up | [`AdminUsersSuspend.html`](screens/14-admin-console/AdminUsersSuspend.html) | [jpg](screenshots/14-admin-console/AdminUsersSuspend.jpg) |
| Admin · Case CASE-1093 | [`AdminCase.html`](screens/14-admin-console/AdminCase.html) | [jpg](screenshots/14-admin-console/AdminCase.jpg) |
| Admin · Case CASE-1093 · Confirm decision pop-up | [`AdminCaseDecide.html`](screens/14-admin-console/AdminCaseDecide.html) | [jpg](screenshots/14-admin-console/AdminCaseDecide.jpg) |
| Admin · Support inbox | [`AdminSupport.html`](screens/14-admin-console/AdminSupport.html) | [jpg](screenshots/14-admin-console/AdminSupport.jpg) |
| Admin · Finance and reports | [`AdminFinance.html`](screens/14-admin-console/AdminFinance.html) | [jpg](screenshots/14-admin-console/AdminFinance.jpg) |
| Admin · Finance and reports · Run payout batch pop-up | [`AdminFinancePayout.html`](screens/14-admin-console/AdminFinancePayout.html) | [jpg](screenshots/14-admin-console/AdminFinancePayout.jpg) |
| Admin · Finance and reports · Schedule report pop-up | [`AdminFinanceExport.html`](screens/14-admin-console/AdminFinanceExport.html) | [jpg](screenshots/14-admin-console/AdminFinanceExport.jpg) |
| Admin · Audit log | [`AdminAudit.html`](screens/14-admin-console/AdminAudit.html) | [jpg](screenshots/14-admin-console/AdminAudit.jpg) |
| Admin · Audit log · Log entry details | [`AdminAuditEntry.html`](screens/14-admin-console/AdminAuditEntry.html) | [jpg](screenshots/14-admin-console/AdminAuditEntry.jpg) |
| Admin · Team and roles | [`AdminTeam.html`](screens/14-admin-console/AdminTeam.html) | [jpg](screenshots/14-admin-console/AdminTeam.jpg) |
| Admin · Team and roles · Invite admin pop-up | [`AdminTeamInvite.html`](screens/14-admin-console/AdminTeamInvite.html) | [jpg](screenshots/14-admin-console/AdminTeamInvite.jpg) |

### 15 · System states & feedback

| Screen | HTML | Screenshot |
|---|---|---|
| No access | [`Errors.html`](screens/15-system-states-feedback/Errors.html) | [jpg](screenshots/15-system-states-feedback/Errors.jpg) |
| No access · You're offline | [`ErrorsOffline.html`](screens/15-system-states-feedback/ErrorsOffline.html) | [jpg](screenshots/15-system-states-feedback/ErrorsOffline.jpg) |
| No access · Browser not supported | [`ErrorsBrowser.html`](screens/15-system-states-feedback/ErrorsBrowser.html) | [jpg](screenshots/15-system-states-feedback/ErrorsBrowser.jpg) |
| No access · Too many requests | [`ErrorsRatelimit.html`](screens/15-system-states-feedback/ErrorsRatelimit.html) | [jpg](screenshots/15-system-states-feedback/ErrorsRatelimit.jpg) |
| Alerts, toasts and empty states | [`Patterns.html`](screens/15-system-states-feedback/Patterns.html) | [jpg](screenshots/15-system-states-feedback/Patterns.jpg) |

### 16 · Mentor sourcing

| Screen | HTML | Screenshot |
|---|---|---|
| Admin · Mentor sourcing | [`AdminLeads.html`](screens/16-mentor-sourcing/AdminLeads.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeads.jpg) |
| Admin · Mentor sourcing · New search pop-up | [`AdminLeadsNew.html`](screens/16-mentor-sourcing/AdminLeadsNew.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadsNew.jpg) |
| Admin · Mentor sourcing · No searches yet | [`AdminLeadsEmpty.html`](screens/16-mentor-sourcing/AdminLeadsEmpty.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadsEmpty.jpg) |
| Admin · Sourcing run | [`AdminLeadRun.html`](screens/16-mentor-sourcing/AdminLeadRun.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadRun.jpg) |
| Admin · Sourcing run · Run finished | [`AdminLeadRunDone.html`](screens/16-mentor-sourcing/AdminLeadRunDone.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadRunDone.jpg) |
| Admin · Sourcing run · Source paused (rate limit) | [`AdminLeadRunBlocked.html`](screens/16-mentor-sourcing/AdminLeadRunBlocked.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadRunBlocked.jpg) |
| Admin · Sourcing run · Stop run pop-up | [`AdminLeadRunStop.html`](screens/16-mentor-sourcing/AdminLeadRunStop.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadRunStop.jpg) |
| Admin · Lead review | [`AdminLeadQueue.html`](screens/16-mentor-sourcing/AdminLeadQueue.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueue.jpg) |
| Admin · Lead review · Lead details drawer | [`AdminLeadQueueLead.html`](screens/16-mentor-sourcing/AdminLeadQueueLead.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueueLead.jpg) |
| Admin · Lead review · Reject lead pop-up | [`AdminLeadQueueReject.html`](screens/16-mentor-sourcing/AdminLeadQueueReject.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueueReject.jpg) |
| Admin · Lead review · Possible duplicate pop-up | [`AdminLeadQueueDuplicate.html`](screens/16-mentor-sourcing/AdminLeadQueueDuplicate.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueueDuplicate.jpg) |
| Admin · Lead review · Email lead pop-up | [`AdminLeadQueueEmail.html`](screens/16-mentor-sourcing/AdminLeadQueueEmail.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueueEmail.jpg) |
| Admin · Lead review · WhatsApp pop-up (after reply) | [`AdminLeadQueueWhatsapp.html`](screens/16-mentor-sourcing/AdminLeadQueueWhatsapp.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueueWhatsapp.jpg) |
| Admin · Lead review · Approve and email selected pop-up | [`AdminLeadQueueBulk.html`](screens/16-mentor-sourcing/AdminLeadQueueBulk.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadQueueBulk.jpg) |
| Admin · Outreach | [`AdminOutreach.html`](screens/16-mentor-sourcing/AdminOutreach.html) | [jpg](screenshots/16-mentor-sourcing/AdminOutreach.jpg) |
| Admin · Outreach · Edit template pop-up | [`AdminOutreachTemplate.html`](screens/16-mentor-sourcing/AdminOutreachTemplate.html) | [jpg](screenshots/16-mentor-sourcing/AdminOutreachTemplate.jpg) |
| Admin · Sourcing agent settings | [`AdminLeadSettings.html`](screens/16-mentor-sourcing/AdminLeadSettings.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadSettings.jpg) |
| Admin · Sourcing agent settings · Add to do-not-contact pop-up | [`AdminLeadSettingsSuppress.html`](screens/16-mentor-sourcing/AdminLeadSettingsSuppress.html) | [jpg](screenshots/16-mentor-sourcing/AdminLeadSettingsSuppress.jpg) |
| Mentor invitation | [`MentorInvite.html`](screens/16-mentor-sourcing/MentorInvite.html) | [jpg](screenshots/16-mentor-sourcing/MentorInvite.jpg) |
| Mentor invitation · Opt-out pop-up | [`MentorInviteOptout.html`](screens/16-mentor-sourcing/MentorInviteOptout.html) | [jpg](screenshots/16-mentor-sourcing/MentorInviteOptout.jpg) |
| Mentor invitation · phone | [`PhoneMentorInvite.html`](screens/16-mentor-sourcing/PhoneMentorInvite.html) | [jpg](screenshots/16-mentor-sourcing/PhoneMentorInvite.jpg) |
| Mentor invitation · phone · Opt-out pop-up | [`PhoneMentorInviteOptout.html`](screens/16-mentor-sourcing/PhoneMentorInviteOptout.html) | [jpg](screenshots/16-mentor-sourcing/PhoneMentorInviteOptout.jpg) |

### 10 · Phone

| Screen | HTML | Screenshot |
|---|---|---|
| Study Abroad Mentor · Home | [`PhoneLanding.html`](screens/10-phone/PhoneLanding.html) | [jpg](screenshots/10-phone/PhoneLanding.jpg) |
| Study Abroad Mentor · Home · Menu open | [`PhoneLandingMenu.html`](screens/10-phone/PhoneLandingMenu.html) | [jpg](screenshots/10-phone/PhoneLandingMenu.jpg) |
| Sign in | [`PhoneSignIn.html`](screens/10-phone/PhoneSignIn.html) | [jpg](screenshots/10-phone/PhoneSignIn.jpg) |
| Sign in · Wrong password | [`PhoneSignInError.html`](screens/10-phone/PhoneSignInError.html) | [jpg](screenshots/10-phone/PhoneSignInError.jpg) |
| Create account | [`PhoneSignUp.html`](screens/10-phone/PhoneSignUp.html) | [jpg](screenshots/10-phone/PhoneSignUp.jpg) |
| Get started · Your plans | [`PhoneOnboarding.html`](screens/10-phone/PhoneOnboarding.html) | [jpg](screenshots/10-phone/PhoneOnboarding.jpg) |
| Find a mentor | [`PhoneMain.html`](screens/10-phone/PhoneMain.html) | [jpg](screenshots/10-phone/PhoneMain.jpg) |
| Find a mentor · Menu open | [`PhoneMainMenu.html`](screens/10-phone/PhoneMainMenu.html) | [jpg](screenshots/10-phone/PhoneMainMenu.jpg) |
| Find a mentor · Filters sheet | [`PhoneMainFilters.html`](screens/10-phone/PhoneMainFilters.html) | [jpg](screenshots/10-phone/PhoneMainFilters.jpg) |
| Ayesha M. · Mentor profile | [`PhoneMentor.html`](screens/10-phone/PhoneMentor.html) | [jpg](screenshots/10-phone/PhoneMentor.jpg) |
| Ayesha M. · Mentor profile · Request sent pop-up | [`PhoneMentorRequested.html`](screens/10-phone/PhoneMentorRequested.html) | [jpg](screenshots/10-phone/PhoneMentorRequested.jpg) |
| Checkout | [`PhoneCheckout.html`](screens/10-phone/PhoneCheckout.html) | [jpg](screenshots/10-phone/PhoneCheckout.jpg) |
| Payment | [`PhonePaymentResult.html`](screens/10-phone/PhonePaymentResult.html) | [jpg](screenshots/10-phone/PhonePaymentResult.jpg) |
| My bookings | [`PhoneBookings.html`](screens/10-phone/PhoneBookings.html) | [jpg](screenshots/10-phone/PhoneBookings.jpg) |
| My bookings · Menu open | [`PhoneBookingsMenu.html`](screens/10-phone/PhoneBookingsMenu.html) | [jpg](screenshots/10-phone/PhoneBookingsMenu.jpg) |
| My bookings · Notifications | [`PhoneBookingsNotifications.html`](screens/10-phone/PhoneBookingsNotifications.html) | [jpg](screenshots/10-phone/PhoneBookingsNotifications.jpg) |
| My bookings · Welcome pop-up | [`PhoneBookingsWelcome.html`](screens/10-phone/PhoneBookingsWelcome.html) | [jpg](screenshots/10-phone/PhoneBookingsWelcome.jpg) |
| Booking SAM-24817 | [`PhoneBookingDetail.html`](screens/10-phone/PhoneBookingDetail.html) | [jpg](screenshots/10-phone/PhoneBookingDetail.jpg) |
| Booking SAM-24817 · Cancel pop-up | [`PhoneBookingDetailCancel.html`](screens/10-phone/PhoneBookingDetailCancel.html) | [jpg](screenshots/10-phone/PhoneBookingDetailCancel.jpg) |
| Messages | [`PhoneMessages.html`](screens/10-phone/PhoneMessages.html) | [jpg](screenshots/10-phone/PhoneMessages.jpg) |
| Messages · Menu open | [`PhoneMessagesMenu.html`](screens/10-phone/PhoneMessagesMenu.html) | [jpg](screenshots/10-phone/PhoneMessagesMenu.jpg) |
| Get ready to join | [`PhoneLobby.html`](screens/10-phone/PhoneLobby.html) | [jpg](screenshots/10-phone/PhoneLobby.jpg) |
| Live session | [`PhoneRoom.html`](screens/10-phone/PhoneRoom.html) | [jpg](screenshots/10-phone/PhoneRoom.jpg) |
| Live session · Chat open | [`PhoneRoomChat.html`](screens/10-phone/PhoneRoomChat.html) | [jpg](screenshots/10-phone/PhoneRoomChat.jpg) |
| Live session · Leave pop-up | [`PhoneRoomLeave.html`](screens/10-phone/PhoneRoomLeave.html) | [jpg](screenshots/10-phone/PhoneRoomLeave.jpg) |
| How was your session? | [`PhoneAfterSession.html`](screens/10-phone/PhoneAfterSession.html) | [jpg](screenshots/10-phone/PhoneAfterSession.jpg) |
| AI assistant | [`PhoneAssistant.html`](screens/10-phone/PhoneAssistant.html) | [jpg](screenshots/10-phone/PhoneAssistant.jpg) |
| Checklist and roadmap | [`PhoneChecklist.html`](screens/10-phone/PhoneChecklist.html) | [jpg](screenshots/10-phone/PhoneChecklist.jpg) |
| Communities | [`PhoneCommunity.html`](screens/10-phone/PhoneCommunity.html) | [jpg](screenshots/10-phone/PhoneCommunity.jpg) |
| Settings | [`PhoneSettings.html`](screens/10-phone/PhoneSettings.html) | [jpg](screenshots/10-phone/PhoneSettings.jpg) |
| Mentor dashboard | [`PhoneMentorDash.html`](screens/10-phone/PhoneMentorDash.html) | [jpg](screenshots/10-phone/PhoneMentorDash.jpg) |
| Notifications | [`PhoneNotifications.html`](screens/10-phone/PhoneNotifications.html) | [jpg](screenshots/10-phone/PhoneNotifications.jpg) |
| Sign-in and security | [`PhoneSecurity.html`](screens/10-phone/PhoneSecurity.html) | [jpg](screenshots/10-phone/PhoneSecurity.jpg) |
| Payments and receipts | [`PhoneBilling.html`](screens/10-phone/PhoneBilling.html) | [jpg](screenshots/10-phone/PhoneBilling.jpg) |
| Payments and receipts · Receipt pop-up | [`PhoneBillingReceipt.html`](screens/10-phone/PhoneBillingReceipt.html) | [jpg](screenshots/10-phone/PhoneBillingReceipt.jpg) |
| Report a problem | [`PhoneDispute.html`](screens/10-phone/PhoneDispute.html) | [jpg](screenshots/10-phone/PhoneDispute.jpg) |
| Help and support | [`PhoneSupport.html`](screens/10-phone/PhoneSupport.html) | [jpg](screenshots/10-phone/PhoneSupport.jpg) |
| Account locked | [`PhoneAccountState.html`](screens/10-phone/PhoneAccountState.html) | [jpg](screenshots/10-phone/PhoneAccountState.jpg) |
| Mentor · Earnings and payouts | [`PhonePayouts.html`](screens/10-phone/PhonePayouts.html) | [jpg](screenshots/10-phone/PhonePayouts.jpg) |
