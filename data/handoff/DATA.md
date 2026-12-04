# Public show data

Only past events belong here. Exclude plans, purchasing details, companions,
personal notes, raw evidence and research history from every file and revision.
The empty tickets object is retained for template compatibility.

Use `concert_id` for joins. Names and rooms can change independently of IDs.
`concerts.public.json` holds the shows. `profile.json` counts attended events.
Count each artist once per attended show when a lineup act has `seen` set
to true. Group names through `artists.aliases.json` and count music and
comedy separately. Unknown attendance contributes nothing to seen totals.

A site festival is one event with days. A circuit festival uses separate
venue nights linked by `festival_ref`. A setlist can be attached to the event
or to an individual act.

`artists.links.json` provides artist links. `concerts.posters.json` indexes
the artwork and credits in `posters/`. The map uses `us-states.geojson`.
