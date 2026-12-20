// Directory data for src/shows-posters/** ("Version C: The Poster Wall").
// This section renders fully self-contained HTML documents -- no shared
// site layout -- so there's no `layout:` here; every template writes its
// own <!doctype>/<head>. What's shared is the poster template/palette
// assignment and small formatting helpers, exposed as callable globals the
// way src/shows/shows.11tydata.js exposes dateFmt/moneyFmt.
import {
  templateFor,
  paletteFor,
  flourishFor,
  pinCornerFor,
} from "./lib/poster-assign.js";
import {
  formatLongDate,
  formatShortDate,
  formatTime,
  formatMoney,
  dateParts,
  decadeLabel,
} from "./lib/dates.js";
import { humanize, pluralize, billingLine, stampLabel } from "./lib/text.js";
import { buildItinerary } from "./lib/itinerary.js";
import { festivalDayActs, festivalDayBill } from "./lib/festival.js";
import { starPath } from "./lib/star.js";

export default {
  posterTemplate: templateFor,
  posterPalette: paletteFor,
  posterFlourish: flourishFor,
  posterPinCorner: pinCornerFor,
  dateFmt: formatLongDate,
  dateFmtShort: formatShortDate,
  timeFmt: formatTime,
  moneyFmt: formatMoney,
  dateParts: dateParts,
  decadeLabel: decadeLabel,
  humanize: humanize,
  pluralize: pluralize,
  billingLine: billingLine,
  stampLabel: stampLabel,
  festivalDayActs: festivalDayActs,
  festivalDayBill: festivalDayBill,
  starPath: starPath,
  eleventyComputed: {
    itinerary: data => buildItinerary(data.shows.venues),
    posterStats: data => {
      const total = data.shows.concerts.length;
      const real = data.shows.concerts.filter(c => c.poster).length;
      return { total, real, generated: total - real };
    },
  },
};
