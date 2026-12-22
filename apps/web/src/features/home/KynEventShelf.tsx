import { Link } from "react-router";
import { BACK_TO_KYN_PATH, CalendarIcon } from "../../design-system";
import { dayOfMonth, monthShort, weekdayShort } from "../../lib/dates";
import type { KynEvent } from "./homeApi";

const TONES = { blue: "bg-event-blue", brown: "bg-event-brown", navy: "bg-event-navy" } as const;

/**
 * "Events on KYN" as a still shelf (prototype HK2, option B): cards sit still and the player
 * swipes for more (Jan, 14 Dec: two always-moving strips were too much). Only events Jan
 * picks in the admin panel show. A tap opens the event in KYN.
 */
export function KynEventShelf({ events }: { events: readonly KynEvent[] }) {
  if (events.length === 0) return null;
  return (
    <section aria-labelledby="kyn-events" className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h2 id="kyn-events" className="m-0 flex items-center gap-1.5 text-lead font-extrabold">
          <span className="text-kyn-red">
            <CalendarIcon />
          </span>
          Events on KYN
        </h2>
        <span className="text-xs text-muted">Swipe for more</span>
      </div>
      <ul className="-mx-4 m-0 flex snap-x list-none gap-2.5 overflow-x-auto px-4 pb-1">
        {events.map((event) => (
          <li key={event.id} className="w-64 flex-none snap-start">
            <Link to={`${BACK_TO_KYN_PATH}?event=${encodeURIComponent(event.id)}`} className={`flex gap-3 rounded-card p-3 text-card no-underline shadow-card ${TONES[event.tone]}`}>
              <span className="flex w-11 flex-none flex-col items-center rounded-tab bg-card py-1.5 text-ink">
                <span className="text-tiny font-bold text-kyn-red">{weekdayShort(event.date)}</span>
                <b className="text-xl leading-none">{dayOfMonth(event.date)}</b>
                <span className="text-tiny font-bold">{monthShort(event.date)}</span>
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="w-fit -rotate-3 rounded-tag bg-kyn-red px-1.5 text-tiny font-extrabold">KYN</span>
                <b className="text-lead leading-tight">{event.title}</b>
                <span className="text-xs">{event.place}</span>
                <span className="flex gap-1.5">
                  <span className="rounded-full bg-card/25 px-2 py-0.5 text-mini font-bold">{event.time}</span>
                  <span className="rounded-full bg-amber px-2 py-0.5 text-mini font-bold text-ink">{event.note}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
