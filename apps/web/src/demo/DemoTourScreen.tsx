import { Link } from "react-router";
import { ArrowIcon, SubScreen } from "../design-system";

/**
 * DEMO BUILD ONLY. A list of the screens a reviewer can't reach by just playing: first
 * visit, sign-in errors, guests in a browser, invites, and KYN hand-offs.
 */
const GROUPS = [
  {
    title: "First visit from the KYN GAME tab",
    links: [
      ["Signing in, then choosing a display name", "/welcome"],
      ["Couldn't sign you in", "/welcome/error"],
    ],
  },
  {
    title: "Guest in a browser",
    links: [
      ["Guest welcome", "/guest"],
      ["Guest Home", "/guest/home"],
      ["Guest vs the KYN app", "/guest/app"],
      ["Claim code for the app", "/guest/claim"],
    ],
  },
  {
    title: "A friend's invite link",
    links: [
      ["Invite from ArunK", "/invite/ArunK"],
      ["Joined through the link", "/invite/ArunK/joined"],
    ],
  },
  {
    title: "Season and contest",
    links: [
      ["Winter Fest season", "/season"],
      ["New Year Riddle Contest", "/contest/new_year_riddles"],
      ["Contest results: you won", "/contest/new_year_riddles/results?preview=won"],
      ["Contest results: not this time", "/contest/new_year_riddles/results?preview=lost"],
    ],
  },
  {
    title: "Leaving to KYN",
    links: [
      ["KYN opens an event", "/back-to-kyn?event=ev_quiz"],
      ["Back in the KYN app", "/back-to-kyn"],
    ],
  },
] as const;

export const DEMO_TOUR_PATH = "/demo";

export function DemoTourScreen() {
  return (
    <SubScreen title="Every screen">
      <p className="m-0 rounded-card bg-cream px-3 py-2.5 text-sm">Demo build for design review. Screens here use sample data and make no KYN calls.</p>
      {GROUPS.map((group) => (
        <section key={group.title} className="flex flex-col gap-1.5">
          <h2 className="m-0 mt-1 text-sm font-extrabold">{group.title}</h2>
          {group.links.map(([label, to]) => (
            <Link key={to} to={to} className="flex items-center gap-2 rounded-tab bg-card px-3 py-2.5 text-sm font-semibold text-ink no-underline shadow-icon-button">
              <span className="flex-1">{label}</span>
              <ArrowIcon size={16} />
            </Link>
          ))}
        </section>
      ))}
    </SubScreen>
  );
}
