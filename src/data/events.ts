export interface EventSession {
  // Local Central time with no offset, e.g. "2026-11-20T17:00". The correct
  // CST/CDT offset is added automatically (see normalizeEvent). An explicit
  // offset is also accepted and left untouched; never use "Z".
  startDate: string;
  // Same format as startDate.
  endDate: string;
}

export interface AugustJonesEvent {
  id: string;
  marketName: string;
  sessions: [EventSession, ...EventSession[]];
  venueName: string;
  address: { street: string; city: string; state: string; zip: string };
  mapsUrl: string;
  eventWebsiteUrl: string;
  description?: string;
  discount?: { code: string; label: string };
}

export const EVENT_TIMEZONE = "America/Chicago";

const LOCAL_DATETIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

const offsetFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: EVENT_TIMEZONE,
  timeZoneName: "longOffset",
});

// "GMT-05:00" -> "-05:00" for the given instant, in EVENT_TIMEZONE.
function offsetAt(ms: number): string {
  const name = offsetFormat
    .formatToParts(new Date(ms))
    .find((part) => part.type === "timeZoneName")?.value;
  return name?.replace("GMT", "") || "+00:00";
}

function offsetToMs(offset: string): number {
  const [h, m] = offset.slice(1).split(":").map(Number);
  return (offset[0] === "-" ? -1 : 1) * (h * 60 + m) * 60_000;
}

// Turns a local Central time ("2026-11-20T17:00") into an ISO string with the
// right CST/CDT offset for that date. Strings that already carry an offset
// pass through unchanged.
export function withEventOffset(value: string): string {
  const match = LOCAL_DATETIME.exec(value);
  if (!match) return value;
  const [y, mo, d, h, mi, sec] = match.slice(1).map((n) => Number(n ?? 0));
  const asUtc = Date.UTC(y, mo - 1, d, h, mi, sec);
  // Resolve the offset at the actual instant (re-check once for DST edges).
  const guess = offsetAt(asUtc - offsetToMs(offsetAt(asUtc)));
  return `${value}${guess}`;
}

function normalizeEvent(event: AugustJonesEvent): AugustJonesEvent {
  return {
    ...event,
    sessions: event.sessions.map((session) => ({
      startDate: withEventOffset(session.startDate),
      endDate: withEventOffset(session.endDate),
    })) as AugustJonesEvent["sessions"],
  };
}

const rawEvents: AugustJonesEvent[] = [
  {
    id: "sauced-chicago-oct-2026",
    marketName: "Sauced Chicago",
    sessions: [
      {
        startDate: "2026-10-02T17:00",
        endDate: "2026-10-02T22:00",
      },
      {
        startDate: "2026-10-03T17:00",
        endDate: "2026-10-03T22:00",
      },
    ],
    venueName: "HOSTE",
    address: {
      street: "1857 W 16th St",
      city: "Chicago",
      state: "IL",
      zip: "60608",
    },
    mapsUrl: "https://mapq.st/4xQOueg",
    eventWebsiteUrl: "https://www.saucedmarket.com/chicago",
  },
  {
    id: "milwaukee-night-market-2026-10-07",
    address: {
      street: "Booth 55 - West Wisconsin Ave - Between 2nd St & North MLK Dr",
      city: "Milwaukee",
      state: "WI",
      zip: "53203",
    },
    mapsUrl: "https://maps.app.goo.gl/Ehex1BRUnZQdmrn56",
    eventWebsiteUrl: "https://www.mkenightmarket.com/",
    marketName: "Milwaukee Night Market",
    sessions: [
      {
        startDate: "2026-10-07T17:00:00",
        endDate: "2026-10-07T21:00:00",
      },
    ],
    venueName:
      "Booth 55 - West Wisconsin Avenue between 2nd Street & North MLK Dr",
    description:
      "Come find August Jones at Milwaukee Night Market! Browse one-of-a-kind upcycled sports fashion — hoodies, jackets, and streetwear handmade from pro sports jerseys and fan gear. Follow my instagram for updates on exactly where my tent will be!",
  },
  {
    id: "chicago-artisan-market-2026-10-18",
    marketName: "Chicago Artisan Market – Fulton Market",
    description:
      "Come find August Jones at Chicago Artisan Market! Click the event name above to visit the organizer's site and use the code below for free admission",
    sessions: [
      {
        startDate: "2026-10-18T11:00",
        endDate: "2026-10-18T17:00",
      },
    ],
    venueName: "Morgan MFG",
    address: {
      street: "401 N Morgan St",
      city: "Chicago",
      state: "IL",
      zip: "60642",
    },
    discount: {
      code: "augustjones",
      label:
        "Use coupon code for free admission if you buy tickets in advance!",
    },
    mapsUrl: "https://maps.google.com/?q=401+N+Morgan+St,+Chicago,+IL+60642",
    eventWebsiteUrl: "https://chicagoartisanmarket.com/tickets-fulton-market/",
  },
  {
    id: "rusty-bee-2026-10-22",
    address: {
      street: "5134 E Cheryl Pkwy",
      city: "Fitchburg",
      state: "WI",
      zip: "53711",
    },
    eventWebsiteUrl: "https://www.instagram.com/therustybeelounge/",
    mapsUrl: "https://maps.app.goo.gl/hMBNM21yQBxh2adA7",
    marketName: "Rusty Bee Night Market",
    sessions: [
      {
        startDate: "2026-10-22T17:00:00",
        endDate: "2026-10-22T21:00:00",
      },
    ],
    venueName: "The Rusty Bee Lounge",
  },
  {
    id: "sauced-madison-2026-11-20",
    marketName: "Sauced Night Market - Madison",
    eventWebsiteUrl: "https://www.saucedmarket.com/",
    venueName: "Garver Feed Mill",
    address: {
      street: "3241 Garver Green",
      city: "Madison",
      state: "WI",
      zip: "53704",
    },
    sessions: [
      {
        startDate: "2026-11-20T17:00:00",
        endDate: "2026-11-20T22:00:00",
      },
      {
        startDate: "2026-11-21T17:00:00",
        endDate: "2026-11-21T22:00:00",
      },
    ],
    mapsUrl: "https://maps.app.goo.gl/T19WpVe5bwx5AMCs7",
  },
  {
    id: "sauced-milwaukee-2026-12-04",
    marketName: "Sauced Night Market - Milwaukee",
    eventWebsiteUrl: "https://www.saucedmarket.com/",
    venueName: "Pilot Project Brewing MKE",
    address: {
      street: "1128 N 9th St",
      city: "Milwaukee",
      state: "WI",
      zip: "53233",
    },
    sessions: [
      {
        startDate: "2026-12-04T17:00",
        endDate: "2026-12-04T22:00",
      },
      {
        startDate: "2026-12-05T17:00",
        endDate: "2026-12-05T22:00",
      },
    ],
    mapsUrl: "https://maps.app.goo.gl/RZ2wySz5evhFLQLe8",
  },
  {
    id: "middleton-hills-christmas-market-2026",
    marketName: "Middleton Hills Christmas Market",
    eventWebsiteUrl:
      "https://visitmiddleton.com/event/middleton-hills-christmas-market/",
    venueName: "Miggy's Bakes & Prarie Cafe",
    address: {
      street: "3109 Pheasant Branch Rd",
      city: "Middleton",
      state: "WI",
      zip: "53562",
    },
    sessions: [
      {
        startDate: "2026-12-21T16:00",
        endDate: "2026-12-21T20:00",
      },
    ],
    mapsUrl: "https://maps.app.goo.gl/5oGPdEFzvukg8t7r8",
  },
];

export const allEvents: AugustJonesEvent[] = rawEvents.map(normalizeEvent);

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function getEventDescription(event: AugustJonesEvent): string {
  return (
    event.description ??
    `Come find August Jones at ${event.marketName}! Browse one-of-a-kind upcycled sports fashion — hoodies, jackets, and streetwear handmade from pro sports jerseys and fan gear.`
  );
}

export function formatEventDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: EVENT_TIMEZONE,
  });
}

export function formatEventTime(date: Date): string {
  const minutes = new Intl.DateTimeFormat("en-US", {
    minute: "numeric",
    timeZone: EVENT_TIMEZONE,
  }).format(date);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: minutes === "0" ? undefined : "2-digit",
    hour12: true,
    timeZone: EVENT_TIMEZONE,
  });
}

export function formatEventDateRange(event: AugustJonesEvent): string {
  const first = new Date(event.sessions[0].startDate);
  const last = new Date(event.sessions[event.sessions.length - 1].startDate);

  if (event.sessions.length === 1) {
    return formatEventDate(first);
  }

  const firstMonth = first.toLocaleDateString("en-US", {
    month: "long",
    timeZone: EVENT_TIMEZONE,
  });
  const lastMonth = last.toLocaleDateString("en-US", {
    month: "long",
    timeZone: EVENT_TIMEZONE,
  });
  const firstDay = first.toLocaleDateString("en-US", {
    day: "numeric",
    timeZone: EVENT_TIMEZONE,
  });
  const lastDay = last.toLocaleDateString("en-US", {
    day: "numeric",
    timeZone: EVENT_TIMEZONE,
  });
  const year = last.toLocaleDateString("en-US", {
    year: "numeric",
    timeZone: EVENT_TIMEZONE,
  });

  if (firstMonth === lastMonth) {
    return `${firstMonth} ${firstDay}–${lastDay}, ${year}`;
  }
  return `${firstMonth} ${firstDay} – ${lastMonth} ${lastDay}, ${year}`;
}

export function getEventUrgencyLabel(
  event: AugustJonesEvent,
  now = new Date(),
): "TODAY" | "TOMORROW" | null {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", {
      timeZone: EVENT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  const todayStr = fmt(now);
  // Adding raw ms fails on DST transition days (23h or 25h). Instead, parse
  // today's Chicago calendar date and construct 18:00 UTC on day+1, which is
  // noon CST / 1 PM CDT — always tomorrow in Chicago regardless of DST.
  const [mm, dd, yyyy] = todayStr.split("/").map(Number);
  const tomorrowStr = fmt(new Date(Date.UTC(yyyy, mm - 1, dd + 1, 18, 0, 0)));

  for (const session of event.sessions) {
    const sessionStr = fmt(new Date(session.startDate));
    if (sessionStr === todayStr) return "TODAY";
    if (sessionStr === tomorrowStr) return "TOMORROW";
  }
  return null;
}

export function isEventPast(
  event: AugustJonesEvent,
  now = new Date(),
): boolean {
  const lastSession = event.sessions[event.sessions.length - 1];
  return new Date(lastSession.endDate).getTime() < now.getTime();
}

export function getUpcomingEvents(
  source: AugustJonesEvent[] = allEvents,
  now = new Date(),
): AugustJonesEvent[] {
  return source.filter((e) => {
    const lastSession = e.sessions[e.sessions.length - 1];
    const endTime = new Date(lastSession.endDate).getTime();
    return endTime + ONE_WEEK_MS > now.getTime();
  });
}

// Events are authored in whatever order is convenient, so callers must sort before
// rendering — the list pages and the homepage teaser's "next 2" slice both depend on
// chronological order. Sorted by first session so multi-day events sit at their start.
export function sortEventsByDate(
  source: AugustJonesEvent[],
): AugustJonesEvent[] {
  return [...source].sort(
    (a, b) =>
      new Date(a.sessions[0].startDate).getTime() -
      new Date(b.sessions[0].startDate).getTime(),
  );
}
