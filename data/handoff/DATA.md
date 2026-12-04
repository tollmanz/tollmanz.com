# The public data contract

This is the document for whoever builds the site. Everything needed to
render the archive is in the public artifacts described here; the private
repo is not required and is never shipped.

## Artifacts

The package is a single directory produced by the source repo's
`tools/publish.py`; every text file in it passes the leak scan before it
ships.

| File | What it is |
|---|---|
| `concerts.public.json` | The dataset. One object: `meta` plus `concerts[]` |
| `profile.json` | Precomputed aggregates. The authority for headline statistics; see Counting rules |
| `us-states.geojson` | Base geometry for the map view |
| `concerts.posters.json` | Poster index keyed by `concert_id`, with image paths (relative to the package root), dimensions and credits |
| `artists.links.json` | Official links per artist, deduped, with the shows each artist maps to |
| `artists.aliases.json` | The alias rollup map; see Counting rules |
| `posters/` | The poster images themselves, plus `ATTRIBUTION.md` |
| `README.md` | Version and hash of this export |

## Versioning

`meta.dataset_version` is a semver string bumped by hand when the published
dataset changes meaningfully; each bump gets a row in the changelog at the
bottom of this file. `meta.content_hash` is the first 12 hex chars of the
SHA-256 of the `concerts` array and changes whenever any published byte of
the records changes, so a consumer can detect updates without diffing.

Within a major version, changes are additive: fields may appear, no field
changes meaning or type, and `concert_id` values stay stable. The
projection is allowlist-based on the private side, so new upstream fields
never leak into the public file by accident.

## Field presence

Optional fields are ABSENT, not null. Code like `c.festival.days` must
check for `festival` first. Every record always has `concert_id`,
`event_date`, `event_type`, `status`, `lineup`, `venue`, `evidence` and
`tickets`.

## Record fields

| Field | Type | Notes |
|---|---|---|
| `concert_id` | string | Primary key, `headliner-YYYY-MM-DD-venuetoken`. Stable across releases |
| `event_date` | string | `YYYY-MM-DD`, the show date, never the purchase date |
| `event_time` | string | Optional. 24-hour `HH:MM`, venue-local |
| `event_type` | string | `concert` or `festival`; see The two festival kinds |
| `status` | string | `attended`, `missed`, `cancelled`, `upcoming`; `unknown` is possible in principle but no record currently carries it. `missed` means bought and not attended |
| `headliner` | string | Name as billed. Rollups go through the alias map; see Counting rules |
| `openers` | string[] | Derived from `lineup` roles `opener` and `support`, in lineup order |
| `lineup` | act[] | The authoritative act list; see Act fields |
| `venue` | object | See Venue fields |
| `festival` | object | Site festivals only: `name`, `edition`, `days[]` with `day`, `date`, `status` |
| `festival_ref` | string | Circuit festivals only: this ordinary concert was one venue-night of the named festival |
| `setlist` | string[] | Song titles in order, when recovered. 128 shows have one, 2,301 songs |
| `setlistfm_url` | string | Kept even when the setlist is empty, so a negative is auditable |
| `setlist_found` | bool | Distinguishes "no setlist exists" from "none looked for" |
| `blurb` | string | Short public description, optional |
| `date_source` | string | `email_body`, `pdf_ticket`, `web`, `calendar`, `setlistfm`, `memory`, `told_assistant` |
| `date_confidence` | string | `high` or `medium` |
| `jrt_attended` | bool | Anonymized flag: the owner's daughter was at this show |
| `jrt_first_show` | bool | Her first show |
| `evidence` | object | See Evidence fields |
| `research` | object | Optional: `sources[]` (public URLs consulted), `openers_researched`, `openers_status`, `setlist_researched`, `setlist_found`, `enrich_confidence` |
| `tickets` | object | `num_tickets`, `currency`, `vendors[]`, `total_cost`. Order numbers never appear |

### Act fields (`lineup[]`)

| Field | Type | Notes |
|---|---|---|
| `artist` | string | Name as billed on this show |
| `role` | string | `headliner`, `co-headliner`, `opener`, `support`, `performer` (festival bill), `guest` |
| `seen` | bool or `"unknown"` | Whether this act was actually watched. See Counting rules |
| `act_type` | string | `music`, `comedy`, `other`. Keeps comedy out of music tallies |
| `day` | int | Festival records only; keys into `festival.days` |
| `set_time`, `stage` | string | Festival scheduling detail when known |
| `set_status` | string | `shortened` or `cancelled`. A cancelled set has `seen: false` because nobody saw it |
| `set_note` | string | Why, e.g. the storm evacuation |
| `performing` | string | What the act performed when it is itself a billing, e.g. a tribute act's subject |
| `provenance` | string | `research` means the act came from the published lineup, not the purchase email; `user` means the owner added it |

### Venue fields

`name`, `room`, `setting`, `city`, `state`, `country`, `latitude`,
`longitude`, `capacity`, `geocode_confidence` (`high` or `medium`).
Coordinates are present on every venue; `capacity` on most.

`room` and `setting` appear only on venues that have more than one space,
and identify which one a show was in: `The Salt Shed` carries
`room: "The Shed", setting: "indoor"` or `room: "The Fairgrounds",
setting: "outdoor"`. The venue is one venue, with one name and one
location, and the room is metadata on top of it, so counting distinct
`name` values still counts places. An absent `room` at a venue that
defines rooms means the room was never established, not that the venue
has one space; those records carry the `venue_room_unknown` review flag
and are listed in `_unresolved_rooms` in `data/venues.canonical.json`.

A venue name maps to exactly one location across the dataset, so grouping
or pinning by `name` is safe. `country` is always `USA` or `Canada`.
`data/venues.canonical.json` holds the merges and the verified
coordinates; `tools/validate.py` fails the build if one name acquires two
locations or a merged spelling comes back.

`capacity` is weaker and does not carry the same guarantee. Where `room`
is set the capacity is the room's, which is solid. Everywhere else it is
the estimate the record was created with, and one venue still carries a
spread: `The Rave / Eagles Club` holds 1,500 and 3,500 across two shows
whose rooms were never established. Treat capacity as indicative.

Two more caveats. A coordinate pair can map to several venue names, since
rooms modeled as separate venues still share an address: FitzGerald's
nightclub and lot, the Rave's ballroom and hall. And `concert_id` carries
whatever venue token the record was created with, so an id may name an
older spelling or even the wrong room. One does:
`ratboys-2026-12-19-the-salt-shed-the-fairgrounds` was an indoor show.
Ids are the join key for verdicts and posters and are never regenerated,
so read the fields, not the id.

### Evidence fields

| Field | Values |
|---|---|
| `source` | `email_purchase` (a receipt), `email_attendance` (mail proving attendance but not a purchase), `calendar` (a calendar entry; proves scheduling, not attendance), `memory_web` (remembered, then verified against a page), `memory` (remembered, uncorroborated), `told_assistant` (reserved for shows added conversationally going forward) |
| `confidence` | `high`, `medium`, `low` |
| `asserted_by`, `verified_against` | Optional provenance detail |

Evidence grades the record's origin. `status` is the human verdict and
outranks it: an `attended` with `source: memory` was confirmed by the
person who was there.

## Counting rules

These are the rules `profile.json` implements. A site computing its own
numbers must follow them or the figures will not match.

- Money runs over everything purchased: `attended` plus `missed` plus
  `upcoming`. Cancelled shows are excluded on the assumption they were
  refunded; `spend_on_cancelled_usd` makes that assumption visible
- Shows, artists, venues, cities and sets seen run over `attended` only
- An act counts as seen only when `seen` is exactly `true`. `"unknown"` is
  excluded from every seen-based figure, so those numbers are floors
- An artist's tally counts records, not performances, after alias rollup:
  a festival set you caught counts the same as a club headline
- Headline "distinct artists" filters to `act_type: music`; comedy tallies
  separately
- Artist names in records are as billed ("Tweedy" is not rewritten to
  "Jeff Tweedy"). Rollup happens at counting time via the alias map baked
  into `profile.json`'s tallies. Sites doing their own artist math must
  use the shipped `artists.aliases.json`: canonical name to variant list;
  count any variant under its canonical

## The two festival kinds

Site festivals (Pitchfork, Intonation, Evanston Folk) are one record per
edition: `event_type: festival`, a `festival.days` array, and a flat
`lineup` whose acts carry `day` integers. Circuit festivals (MusicfestNW)
are ordinary `concert` records, one per venue-night attended, tied
together by `festival_ref`. Do not render a `festival_ref` show as a
festival; it is a concert that happened to be under a wristband.

## profile.json

| Field | Meaning |
|---|---|
| `count` | Attended shows |
| `record_count` | All records, every status |
| `missed_count`, `upcoming_count`, `cancelled_count` | Per-status counts |
| `date_range` | First and last attended show dates |
| `total_spend_usd` | Over purchased (attended + missed + upcoming) |
| `spend_on_missed_usd`, `spend_on_upcoming_usd`, `spend_on_cancelled_usd` | Breakouts |
| `total_tickets` | Tickets bought, over purchased |
| `sets_seen` | Lineup acts with `seen: true` across attended records, all act types |
| `distinct_artists` | Music artists seen, alias-rolled |
| `distinct_comedy_acts` | Comedy tally, kept separate |
| `distinct_venues`, `distinct_cities` | Over attended |
| `top_artists`, `top_venues`, `top_cities` | `[name, count]` pairs, top 12, alias-rolled |
| `evidence_breakdown`, `status_breakdown`, `event_type_breakdown` | Record counts by category |
| `unresolved.acts_seen_unknown` | How many sets remain `seen: "unknown"`; the floor caveat in numbers form |

## Privacy invariants

The public file is produced by an allowlisted projection with a leak check
that refuses to write on a hit, and a validator re-checks the shipped
bytes. No order numbers, no local paths, no research prose, no private
notes, and no name for the person behind the `jrt_*` flags, ever. Those
flags are published deliberately, anonymized, so a separate archive for
her stays possible.

## Changelog

| Version | Date | Notes |
|---|---|---|
| 1.0.0 | 2026-08-07 | Initial freeze. 215 records, 2000-07-23 to 2026-07-23. Last `unknown` status settled as `missed` |
| 1.1.0 | 2026-08-07 | 217 records. Two Sigur Rós shows recovered from Sandbag fan-club receipts in the mail archive: Riverside Theater, Milwaukee 2006-05-10 with amiina, and Benaroya Hall, Seattle 2008-10-05 with Parachutes. Both attended, both with full setlists. Poster hunted and missed for both |
| 1.2.0 | 2026-08-07 | 222 records. A sweep of the mail archive for the ten most-seen artists recovered five more shows: Wilco at Arlene Schnitzer 2012-02-08, The National at Edgefield 2013-09-21, Portugal. The Man at Doug Fir 2013-12-03, Josh Ritter at Oregon Zoo 2014-08-01, and The Decemberists at the Berkeley Greek 2015-05-01. The same sweep corrected `josh-ritter-2014-07-30-woodlandparkzoo` from `attended` to `missed`: both tickets were sold on the afternoon of the show |
| 1.3.0 | 2026-08-07 | 224 records. A second sweep, over the artists ranked 11 to 20, added Fleet Foxes at McMenamins Edgefield 2011-07-24 (surfaced only because Josh Tillman drummed for them) and Jeff Tweedy at the Overture Center, Madison 2018-09-20, the latter recorded as `missed`. Posters found for four of the five shows added in 1.2.0, taking coverage to 30.2 percent |
| 1.3.1 | 2026-08-07 | Poster-only release, no record changes. Hunted the four shows that had never been hunted and found three: Wilco at The Vic 2005-05-04 (Voltage Design Lab, the four-night residency print), Fleet Foxes at Edgefield 2011-07-24, and Jeff Tweedy at the Capitol Theater 2018-09-20 (Dave Caron, 2400x3600). Coverage 70 of 224, 31.2 percent. Bright Eyes at The Vic 2004-02-21 is a documented miss |
| 1.4.0 | 2026-08-07 | 226 records, and the venue layer rebuilt. Two Moda Center shows added from memory, Nine Inch Nails 2013-11-18 and Pearl Jam 2013-11-29, both with posters, taking coverage to 72 of 226. Venues are now canonicalized through `data/venues.canonical.json`: eighteen spellings collapsed into eight venues, `distinct_venues` fell 91 to 80 without a single show being lost, and every venue name resolves to exactly one location. Coordinates were verified against each venue's address rather than chosen by record count, which moved Doug Fir Lounge 733 m and corrected its capacity, moved the Rave complex to a location neither stored value had, and fixed Alpine Valley's capacity. `country` is now always `USA` or `Canada`. New `venue.room` and `venue.setting` fields identify which space a show was in at a multi-room venue, currently the Salt Shed's indoor Shed and outdoor Fairgrounds |
| 1.5.0 | 2026-08-09 | 228 records. Two shows recovered from memory, both Portland-area and both in the 2011 to 2014 window Zack could only narrow by feel. Ms. Lauryn Hill at the Crystal Ballroom 2014-07-06 was pinned by a craigslist ticket hunt the day before, with no receipt, and carries an exact_show Emek screen print whose artwork names the date and venue. Norah Jones at McMenamins Edgefield 2012-08-17 came with a full Etix receipt (2 tickets, $100.38) that had been invisible to every prior sweep because it was addressed to Laura and only reached the archive as her forward, making it the fourth show lost to the forwarded-mail gap and the first where the buyer was a different person entirely. Poster hunted and missed for it: ExpressoBeans holds eleven McMenamins Edgefield posters for the 2012 season and none is Norah Jones. Coverage 73 of 228, 32.0 percent |
| 1.6.0 | 2026-08-09 | 229 records. Temple of the Dog at Bill Graham Civic Auditorium, San Francisco, added from memory with Fantastic Negrito supporting and the full 25-song setlist. The band played that venue on two consecutive nights and no ticket survives, so the night is inferred rather than receipted: a 7:30 pm table for two on the 11th, still seated at 9:25, rules that night out, while a midnight return from Millbrae station on the 12th fits the BART line out of Civic Center. Flagged for confirmation. Its Matt Leunig screen print is recorded at multi_date_tour_including_show, since the art names both nights. The Norah Jones show from 1.5.0 now has a poster too, a Tribune Showprint letterpress card reading AUG 17 EDGEFIELD TROUTDALE OR, supplied by Zack after the automated hunt failed to reach the eBay listing that held it. Coverage 75 of 229, 32.8 percent |
| 1.7.0 | 2026-08-14 | 230 records. Jeff Tweedy at FitzGerald's Outdoors, Berwyn on 2026-09-23 with Max Subar, captured from the Family calendar. It is the first of a three-night solo/acoustic stand and was the last of the three to go on sale, which is why the earlier calendar import held only the 24th and 25th. Date, venue, 6:15 pm show time, opener and $89 GA price were verified against TicketWeb independently of the calendar entry. Tickets are recorded as bought, 2 for $178.00, on Zack's word rather than a receipt: no confirmation email exists for this purchase, so no order number is stored and the figure is face price only. The Thursday night, 2026-09-24, now carries jrt_attended, the anonymized flag marking that his daughter is going; it is set on that night alone, matching the 3-ticket count on the calendar against 2 for the other two nights, and her first-show flag stays on the 2021 Tweedy date. Nine records now carry the flag. Poster hunt deliberately skipped for an unplayed show |
| 1.8.0 | 2026-08-16 | 231 records. Kacey Musgraves at the United Center, Chicago on 2026-08-21 with Midland, opening night of the Middle of Nowhere Tour and on her birthday, replacing an August 20 date at the same venue that was cancelled and fully refunded. Three tickets, $550.86, and the record carries jrt_attended. The Evanston Folk Festival record for 2026-09-12 now carries jrt_attended too. Eleven records now carry that anonymized flag. Note the festival still records the 2 two-day passes actually bought rather than a count inflated to match the party, which is normal where young children enter free. Total spend $16,539.24, of which $1,083.99 is on upcoming shows. No poster work this release |
| 1.9.0 | 2026-08-22 | 235 records. Four MusicfestNW 2012 wristband shows recovered, the first records ever pulled from the festival worksheet: The Men at Star Theater 2012-09-06, The Pains of Being Pure at Heart at Star Theater 2012-09-07, Trust at Holocene 2012-09-08, and Silversun Pickups at Pioneer Courthouse Square 2012-09-09. All four came from a friend's contemporaneous blog post listing the sets he caught, with the bill and set times taken from the official sched.com grid; the wristband means there is no per-show purchase record, so attendance is asserted rather than receipted and 10 of the 15 sets on those bills are marked seen. Star Theater and Holocene enter the venue layer. `The Pains Of Being Pure At Heart` is aliased to the band's own lowercasing. Separately, the Kacey Musgraves show of 2026-08-21 is now settled as attended with Midland's opening set caught and the full 23-song setlist from setlist.fm, so the archive holds no past show without a verdict. Poster hunted and missed for that night, which is expected fourteen hours after the show: PosterDrops has no United Center entry later than 2025 and ExpressoBeans no Kacey entry later than 2019. Coverage 75 of 235, 31.9 percent |
| 1.10.0 | 2026-08-25 | 236 records. Iron & Wine at House of Blues Chicago on 2005-04-20 with Band of Horses and Fruit Bats, recovered from memory given only as the two bands, the venue and a 2004 to 2010 guess. The pairing dates it on its own: Band of Horses opened for Iron & Wine through spring 2005, a year before their debut, and Iron & Wine played the venue exactly once in that era. setlist.fm holds entries for both acts at that venue and date, each naming the other, inside a continuous run from Grand Rapids 04-18 to Lawrence 04-23. Neither source had the full bill alone, since Concert Archives lists the night as Iron & Wine / Fruit Bats and omits Band of Horses while setlist.fm omits Fruit Bats; the third slot is confirmed on Zack's word, and all three sets are marked seen. Both setlist.fm pages are empty so the show ships with `setlist_found: false` rather than a setlist reconstructed from a PopMatters review that names songs but gives no order. House of Blues Chicago is the 83rd venue and is new to the archive. Poster hunted and missed: ExpressoBeans holds 120 Iron & Wine prints and 79 for the venue with an empty intersection for April 2005, and PosterDrops has no Chicago 2005 entry, though Methane Studios printed the Atlanta date of the same run and is the standing lead. Coverage 75 of 236, 31.8 percent |
| 1.11.0 | 2026-09-17 | 237 records. Sufjan Stevens at Metro, Chicago on 2005-09-16 with Laura Veirs, recovered from a memory pinned only to "Friday, September 16 or Saturday, September 17". Mail could not decide it and is the reason why: the whole 2005-09-01 to 2005-10-15 window holds 23 messages, none concert-related, which is the documented pre-2006 blind spot rather than a thin search, since Google Talk was switched on two days before the show. He played Metro on both nights so elimination failed too, and the openers are what settled it: Laura Veirs on the Friday, Liz Janes on the Saturday. Jason Munn's Small Stakes print for the run then confirmed it a third time by printing its own itinerary, `METRO * SEPTEMBER 16 W/ LAURA VEIRS * SEPTEMBER 17 W/ LIZ JANES`, and is filed at multi_date_tour_including_show; it is kept at 450x600, below the usual bar, because ExpressoBeans holds the only surviving copy. Metro is the 84th venue and Jason Munn is new to the artist credits. Neither setlist.fm page has songs, so the show ships with `setlist_found: false`. Also settling two shows whose dates had passed: Danny Elfman at the Aragon on 2026-09-07, the Fall Tour opener with no support, with a 21-song setlist; and Evanston Folk Festival on 2026-09-12, both days attended, where five sets of 37 are seen on Zack's word and the rest are explicitly false rather than unknown. Its Ryan Duggan festival poster is recorded at multi_day_festival_poster_including_this_date. Coverage 77 of 237, 32.5 percent |
