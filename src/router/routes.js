import {
  AccessibilityPage,
  HearingSupportPage,
  SpeechSupportPage,
  VisionSupportPage,
} from "../pages/accessibility.js";
import {
  CalendarLandingPage,
  DailyLearningPage,
  EventPage,
  GamePage,
  MonthCalendarPage,
  MonthlyExperiencePage,
  OverallExperiencePage,
  PersonalityPage,
} from "../pages/calendar.js";
import { DashboardPage } from "../pages/dashboard.js";
import {
  GameArPage,
  GameOverviewPage,
  GameVideoPage,
  MemoryPage,
  ProgressDashboardPage,
  PuzzlePage,
  QuizPage,
  RewardPage,
  VisualLearningPage,
} from "../pages/gameExperience.js";
import { LandingPage, LoginPage } from "../pages/landing.js";
import { PlaceholderPage, RolePlaceholderPage } from "../pages/placeholders.js";
import { ProfilePage } from "../pages/profile.js";
import { AddReminderPage, RemindersPage, RoutinePage } from "../pages/routine.js";
import {
  AddStudentPage,
  MessagesPage,
  ParentChildPage,
  ParentDashboardPage,
  ParentProgressPage,
  ParentRoutinePage,
  StaffDashboardPage,
  StaffReportPage,
  StaffRoutinePage,
  StaffStudentProfilePage,
  StaffStudentsPage,
} from "../pages/roleDashboards.js";
import { SettingsPage } from "../pages/settings.js";

export const routes = [
  { path: "/", render: LandingPage },
  { path: "/login", render: LoginPage },
  { path: "/messages", render: MessagesPage },
  { path: "/student", render: DashboardPage },
  { path: "/student/dashboard", render: DashboardPage },
  { path: "/student/calendar", render: CalendarLandingPage },
  { path: "/student/calendar/:month", render: MonthCalendarPage },
  { path: "/student/calendar/:month/:date", render: DailyLearningPage },
  { path: "/student/calendar/:month/:date/event/:eventId", render: EventPage },
  { path: "/student/personality/:personId", render: PersonalityPage },
  { path: "/student/activities/game/:gameId", render: GameOverviewPage },
  { path: "/student/activities/game/:gameId/video", render: GameVideoPage },
  { path: "/student/activities/game/:gameId/ar", render: GameArPage },
  { path: "/student/activities/game/:gameId/visual", render: VisualLearningPage },
  { path: "/student/activities/game/:gameId/quiz", render: QuizPage },
  { path: "/student/activities/game/:gameId/memory", render: MemoryPage },
  { path: "/student/activities/game/:gameId/puzzle", render: PuzzlePage },
  { path: "/student/rewards", render: RewardPage },
  { path: "/student/rewards/:gameId", render: RewardPage },
  { path: "/student/monthly/:month", render: MonthlyExperiencePage },
  { path: "/student/overall", render: OverallExperiencePage },
  { path: "/student/activities", render: (ctx) => PlaceholderPage(ctx, "activities", "nav.activities") },
  { path: "/student/routine", render: RoutinePage },
  { path: "/student/reminders", render: RemindersPage },
  { path: "/student/reminders/add", render: AddReminderPage },
  { path: "/student/reminders/:day", render: RemindersPage },
  { path: "/student/progress", render: ProgressDashboardPage },
  { path: "/student/profile", render: ProfilePage },
  { path: "/student/settings", render: SettingsPage },
  { path: "/student/accessibility", render: AccessibilityPage },
  { path: "/student/accessibility/vision", render: VisionSupportPage },
  { path: "/student/accessibility/hearing", render: HearingSupportPage },
  { path: "/student/accessibility/speech", render: SpeechSupportPage },
  { path: "/staff", render: StaffDashboardPage },
  { path: "/staff/dashboard", render: StaffDashboardPage },
  { path: "/staff/students", render: StaffStudentsPage },
  { path: "/staff/students/add", render: AddStudentPage },
  { path: "/staff/students/:studentId", render: StaffStudentProfilePage },
  { path: "/staff/students/:studentId/report", render: StaffReportPage },
  { path: "/staff/routine", render: StaffRoutinePage },
  { path: "/parent", render: ParentDashboardPage },
  { path: "/parent/dashboard", render: ParentDashboardPage },
  { path: "/parent/child", render: ParentChildPage },
  { path: "/parent/progress", render: ParentProgressPage },
  { path: "/parent/routine", render: ParentRoutinePage },
  { path: "/parent/reminders", render: RemindersPage },
  { path: "/parent/reminders/add", render: AddReminderPage },
  { path: "/parent/reminders/:day", render: RemindersPage },
  { path: "/caregiver", render: ParentDashboardPage },
  { path: "/caregiver/dashboard", render: ParentDashboardPage },
  { path: "/admin", render: (ctx) => RolePlaceholderPage(ctx, "admin", "entry.admin") },
  { path: "/admin/dashboard", render: (ctx) => RolePlaceholderPage(ctx, "admin", "entry.admin") },
];

export function matchRoute(pathname) {
  for (const route of routes) {
    const routeParts = route.path.split("/").filter(Boolean);
    const pathParts = pathname.split("/").filter(Boolean);
    if (routeParts.length !== pathParts.length) continue;

    const params = {};
    const matches = routeParts.every((part, index) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = decodeURIComponent(pathParts[index]);
        return true;
      }
      return part === pathParts[index];
    });

    if (matches) return { route, params };
  }

  return { route: routes[0], params: {} };
}
