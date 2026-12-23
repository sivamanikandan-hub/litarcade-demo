import { Link } from "react-router";
import { BACK_TO_KYN_PATH, CalendarIcon, LineIcon } from "../../design-system";
import { dayOfMonth, monthShort, weekdayShort } from "../../lib/dates";
import type { KynEvent } from "./homeApi";

const TONES = { blue: "bg-event-blue", brown: "bg-event-brown", violet: "bg-event-violet" } as const;

/**
 * "Events on KYN" as a still shelf (prototype HK2, option B): cards sit still and the player
 * swipes for more (Jan, 14 Dec: two always-moving strips were too much). Only events Jan
 * picks in the admin panel show. A tap opens the event in KYN.
 */
export function KynEventShelf({ events }: { events: readonly KynEvent[] }) {
  if (events.length === 0) return null;
  return (
    <section aria-labelledby="kyn-events" className="flex flex-none flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <span className="flex text-kyn-red">
          <CalendarIcon />
        </span>
        <h2 id="kyn-events" className="m-0 text-sm font-bold">
          Events on KYN
        </h2>
        <span className="ml-auto text-mini font-semibold text-soft">Swipe for more</span>
      </div>
      <ul className="-mx-4 my-0 flex snap-x list-none gap-2.5 overflow-x-auto px-4 pt-0.5 pb-2">
        {events.map((event) => (
          <li key={event.id} className="flex-none snap-start">
            <Link
              to={`${BACK_TO_KYN_PATH}?event=${encodeURIComponent(event.id)}`}
              className={`relative box-border flex h-27 w-62.5 gap-3 overflow-hidden rounded-card p-3 text-card no-underline shadow-event ${TONES[event.tone]}`}
            >
              <span aria-hidden="true" className="absolute -right-8.5 -bottom-11 h-30 w-30 rounded-full bg-card/12" />
              <span aria-hidden="true" className="absolute -top-10 -left-7.5 h-22.5 w-22.5 rounded-full bg-card/8" />
              <span className="relative flex h-14 w-12 flex-none flex-col items-center justify-center rounded-r14 bg-card leading-none text-ink">
                <span className="text-size-9-5 font-extrabold tracking-t08em text-kyn-red uppercase">{weekdayShort(event.date)}</span>
                <b className="mt-0.75 text-size-21">{dayOfMonth(event.date)}</b>
                <span className="mt-0.5 text-size-9 font-bold text-soft uppercase">{monthShort(event.date)}</span>
              </span>
              <span className="relative flex min-w-0 flex-1 flex-col gap-0.75">
                <span className="flex items-center justify-between">
                  <span className="rounded-r5 bg-kyn-red px-1.25 py-0.25 text-size-9 leading-x1-35 font-extrabold text-card">KYN</span>
                  <span aria-hidden="true" className="flex opacity-90">
                    <LineIcon size={15}>
                      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
                    </LineIcon>
                  </span>
                </span>
                <b className="text-size-15-5 leading-x1-2 whitespace-nowrap">{event.title}</b>
                <span className="text-size-11-5 whitespace-nowrap opacity-85">{event.place}</span>
                <span className="mt-auto flex gap-1.25">
                  <span className="rounded-full bg-card/22 px-2 py-0.5 text-size-10-5 font-bold">{event.time}</span>
                  <span className="rounded-full bg-amber px-2 py-0.5 text-size-10-5 font-bold whitespace-nowrap text-ink">{event.note}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
