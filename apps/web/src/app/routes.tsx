import { Navigate, Outlet, type RouteObject } from "react-router";
import { BACK_TO_KYN_PATH } from "../design-system";
import { ChatRoomScreen } from "../features/chat/ChatRoomScreen";
import { BackToKynScreen } from "../features/kyn/BackToKynScreen";
import { LOOKS_PATH, LooksScreen } from "../features/looks/LooksScreen";
import { CoinsScreen } from "../features/you/CoinsScreen";
import { STREAK_PATH, STREAK_REWARDS_PATH, StreakScreen } from "../features/streak/StreakScreen";
import { StreakRewardsScreen } from "../features/streak/StreakRewardsScreen";
import { SessionProvider } from "../features/session/SessionProvider";
import { TapFeedback } from "../lib/feedback/TapFeedback";
import { PageMotion } from "../lib/motion/PageMotion";
import { GAME_CATALOG, playPath } from "../games/catalog";
import { DuelScreen } from "../faceoff/DuelScreen";
import { FindScreen } from "../faceoff/FindScreen";
import { HostScreen } from "../faceoff/HostScreen";
import { JoinScreen } from "../faceoff/JoinScreen";
import { MatchScreen } from "../faceoff/match/MatchScreen";
import { BADGES_PATH, TAGLINE_PATH } from "../features/badges/badgesApi";
import { BadgesScreen, TaglineScreen } from "../features/badges/BadgesScreen";
import { FriendsScreen } from "../features/friends/FriendsScreen";
import { PlayerScreen } from "../features/friends/PlayerScreen";
import { DELETE_DATA_PATH, SETTINGS_PATH } from "../features/settings/settingsApi";
import { DeleteDataScreen, SettingsScreen } from "../features/settings/SettingsScreen";
import { FaceOffHistoryScreen, GameStatsScreen, MilestonesScreen } from "../features/you/YouListsScreens";
import { GUEST_PATH, GuestClaimScreen, GuestHomeScreen, GuestPlayScreen, GuestVsAppScreen, GuestWelcomeScreen, InviteJoinedScreen, InviteLandingScreen } from "../features/guest/GuestScreens";
import { HelpScreen } from "../features/help/HelpScreen";
import { DisplayNameScreen, SignInFailedScreen, SigningInScreen } from "../features/welcome/WelcomeScreens";
import { FirstVisitGate } from "../demo/FirstVisitGate";
import { DEMO_TOUR_PATH, DemoTourScreen } from "../demo/DemoTourScreen";
import { ContestResultsScreen, ContestScreen } from "../features/seasons/ContestScreens";
import { SEASON_PATH } from "../features/seasons/seasonsApi";
import { SeasonGameScreen, SeasonScreen } from "../features/seasons/SeasonScreens";
import { AppShell } from "./AppShell";
import { APP_TABS } from "./tabs";

/**
 * All app routes. Tab screens sit inside the shell with the tab bar; games are
 * full screen with their own top bar. An unknown address goes to Home safely
 * (standards 5.5), so a bad or old link never shows a broken page.
 */
export const appRoutes: RouteObject[] = [
  {
    element: (
      <SessionProvider>
        <TapFeedback />
        <PageMotion>
          <Outlet />
        </PageMotion>
      </SessionProvider>
    ),
    children: [
      {
        element: (
          <FirstVisitGate>
            <AppShell />
          </FirstVisitGate>
        ),
        children: APP_TABS.map(({ path, Screen }) => ({ path, element: <Screen /> })),
      },
      { path: LOOKS_PATH, element: <LooksScreen /> },
      { path: "/you/coins", element: <CoinsScreen /> },
      { path: STREAK_PATH, element: <StreakScreen /> },
      { path: "/face-off/host", element: <HostScreen /> },
      { path: "/face-off/join", element: <JoinScreen /> },
      { path: "/face-off/find", element: <FindScreen /> },
      { path: "/face-off/match/:matchId", element: <MatchScreen /> },
      { path: "/duel", element: <DuelScreen /> },
      { path: BADGES_PATH, element: <BadgesScreen /> },
      { path: TAGLINE_PATH, element: <TaglineScreen /> },
      { path: "/you/milestones", element: <MilestonesScreen /> },
      { path: "/you/friends", element: <FriendsScreen /> },
      { path: "/you/stats", element: <GameStatsScreen /> },
      { path: "/you/face-off-history", element: <FaceOffHistoryScreen /> },
      { path: SETTINGS_PATH, element: <SettingsScreen /> },
      { path: DELETE_DATA_PATH, element: <DeleteDataScreen /> },
      { path: "/players/:name", element: <PlayerScreen /> },
      { path: "/help", element: <HelpScreen /> },
      { path: "/welcome", element: <SigningInScreen /> },
      { path: "/welcome/error", element: <SignInFailedScreen /> },
      { path: "/welcome/name", element: <DisplayNameScreen /> },
      { path: GUEST_PATH, element: <GuestWelcomeScreen /> },
      { path: "/guest/home", element: <GuestHomeScreen /> },
      { path: "/guest/play", element: <GuestPlayScreen /> },
      { path: "/guest/app", element: <GuestVsAppScreen /> },
      { path: "/guest/claim", element: <GuestClaimScreen /> },
      { path: "/invite/:name", element: <InviteLandingScreen /> },
      { path: "/invite/:name/joined", element: <InviteJoinedScreen /> },
      { path: DEMO_TOUR_PATH, element: <DemoTourScreen /> },
      { path: SEASON_PATH, element: <SeasonScreen /> },
      { path: `${SEASON_PATH}/play/:seasonGameId`, element: <SeasonGameScreen /> },
      { path: "/contest/:contestId", element: <ContestScreen /> },
      { path: "/contest/:contestId/results", element: <ContestResultsScreen /> },
      { path: STREAK_REWARDS_PATH, element: <StreakRewardsScreen /> },
      { path: "/chat/:roomId", element: <ChatRoomScreen /> },
      { path: BACK_TO_KYN_PATH, element: <BackToKynScreen /> },
      ...GAME_CATALOG.map(({ id, Screen }) => ({ path: playPath(id), element: <Screen /> })),
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
];
