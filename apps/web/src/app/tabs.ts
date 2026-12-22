import type { ComponentType } from "react";
import { FaceOffScreen } from "../faceoff/FaceOffScreen";
import { ChatScreen } from "../features/chat/ChatScreen";
import { HomeScreen } from "../features/home/HomeScreen";
import { RankScreen } from "../features/rank/RankScreen";
import { YouScreen } from "../features/you/YouScreen";
import { ChatIcon, FaceOffIcon, HomeIcon, RankIcon, YouIcon, type TabBarItem } from "../design-system";

export interface AppTab extends TabBarItem {
  readonly Screen: ComponentType;
}

/**
 * The five tabs, in bar order (Jan, 10 Dec 2026). This list is the single source
 * for both the tab bar and the routes: add or reorder a tab here only.
 */
export const APP_TABS: readonly AppTab[] = [
  { path: "/", label: "Home", Icon: HomeIcon, Screen: HomeScreen },
  { path: "/face-off", label: "Face-Off", Icon: FaceOffIcon, Screen: FaceOffScreen },
  { path: "/rank", label: "Rank", Icon: RankIcon, Screen: RankScreen },
  { path: "/chat", label: "Chat", Icon: ChatIcon, Screen: ChatScreen },
  { path: "/you", label: "You", Icon: YouIcon, Screen: YouScreen },
];
