# RandomTableRoller — TTRPG workbench

A local random-table workbench with real 3D dice, built with Three.js, cannon-es, and Vite.

## Run

Use Node.js 22.12+ (or 20.19+).

```sh
npm install
npm run dev
```

Build with `npm run build`. Run checks with `npm test`.

## Tables

Choose **All tables** for the flat library, or a book category for its guided generator.
The All tables view keeps the existing independent-table workflow below.
Compact cards show each table's title, description, and required dice in a grid.
Selecting a card moves it to the top-left and fades the others. Its cup loads on
that card. Drag the cup and release to throw. **All cards** returns to browsing.

Each table has 1–12 named rolls. A roll specifies one D4, D6, D8, D10, D12, D20, or percentile D100,
plus entries such as `1-3 | Your result`. Every number must be covered exactly once;
wider ranges increase an entry's likelihood. **New table** and **Edit table** support
adding and removing independent rolls.

Before the cup is thrown, the app makes an immutable snapshot of each roll's ID,
label, die, and entries. Each physical die carries that assignment throughout the
simulation. Results resolve by ID, never by order, face value, or settling time.
This keeps two D6s assigned to different tasks distinct.

Once all dice physically settle, a result panel appears at the center of the main
area without moving or scrolling the page. Larger rolls use result pages rather
than requiring scrolling. The table library can scroll independently if needed.
The app presents one result per line. Each original
die moves beside its own text to become that line's bullet. Scroll and resize keep
the dice aligned with their result lines. **Roll again** reloads the same plan.
Results can be copied; **Edit table** reveals and edits the underlying ranges.

The three-part encounter example rolls the encounter (D6), complication (D6), and
mood (D4) together. Legacy single-roll saved tables migrate without changing their
entries. Tables save in local storage on this origin, without accounts or services.
They do not sync across browsers or devices. Clearing site data removes them.

## Custom dice

Choose **Dice picker** in the sidebar to close the table view. Select up to 12 dice
in the bottom control strip and click the compact **Load cup** button. The cup starts
in the middle of the main area. Drag and release; dice gather into a grid, each labeled only with its die type and rolled value. Space throws a loaded cup or reloads
a completed roll. Optional synthesized collision sounds are available.

## Physics

An overhead transparent renderer places the dice over the webpage. Invisible floor
and vertical boundary planes contain them. Walls have no friction, ledges, or ceiling.
Dice and colliders have narrow edge/corner bevels. Collision shells are 12% larger
than the mesh. Numbered outcomes exclude bevel faces. The D4 has four elongated numbered sides
and tapered, unnumbered ends. All numerals use one physical font scale derived from the D20. The reference
scale fits an 80% inset on every D20 face, including two-digit values, and is
applied unchanged to every other face and die.

Rolling dice are 50% larger than their base geometry, with matching enlarged
colliders and separated spawn positions. They shrink to fit their result slots.
Each new die gets a unique, randomly seeded black-and-red marble material before
it is shown. The pattern remains fixed through that roll. Warm ivory numerals
with dark outlines retain a common font scale across all dice.

Dice, floor, and walls use fixed restitution of 0.8 (80%). Floor and dice friction
is 0.3. Dice use linear damping of 0.70 and angular damping of 0.75 so throws
lose motion sooner. Spawn spacing includes the enlarged collision buffer.
Physics runs at 120 Hz, with 120 solver iterations and 1e-7 tolerance. Sleep requires
0.5 seconds below a combined movement threshold of 0.15. No nudges or orientation
corrections are applied. The initial horizontal throw has a 50% speed boost.

Sleeping dice stop participating in collisions; once all are at rest, they move to
their result lines over 1.4 seconds. Normal stacking and occasional slow rolls remain
possible. Outcomes come from physical orientation, including the D4's closest-up face.

## Verification

Tests cover collider topology, containment, mixed-dice settling, weighted lookups,
legacy migration, immutable roll snapshots, and assignment correctness when dice
settle out of order. Browser checks exercise custom and three-part table rolls.

Initial throw orientations use uniformly sampled 3D rotations. The D4 also gets
a random orientation inside the cup before the throw.

## Encounters to Inspire library

The four supplied books by Ryan Imel add 48 tables (12 per book), including
40 encounter generators, their D4 bonuses, and eight complete D100 lists.
Categories use “Knock knock!”, “Strange Growings On”, “Don't Touch That!”, and
“Likely Suspects”. Existing saved categories migrate to these shorter labels. Book tables
include source page credits and bonus notes. Newly bundled tables appear in
existing libraries without replacing saved edits or custom tables.

### Book generators

Each book opens with **Random encounter · D10**, **Choose an encounter**, and
its separately named D100 lists. The physical D10 chooses the numbered encounter,
with an explicit mapping to its PDF page pair. **Continue** opens the spread with
its dice already loaded; choose optional bonuses or throw immediately. The completed narrative
fills its blanks using stable roll IDs and highlights the inserted text. Individual
die values remain visible below it; **Roll details** shows their named results. Rerolling the encounter keeps the spread; rolling a
new encounter returns to the D10 selection stage.

Bonuses default to off. Extra dice, repeated fields, second encounters, narrative
twists, and daily rolls use separate actions. Adding or rerolling a bonus preserves
the original story. **Copy result** includes the completed prose, individual rolls,
bonuses, selection, and source pages. Results are session-only; table edits still
use the existing local-storage library.

Each of the 40 encounter pages includes all five printed examples as separate,
slightly rotated cards scattered behind the central rolling area. Card placement
is randomized on entry and stays stable during a roll. Rotated corners remain inside
the viewport; placement prefers avoiding the foreground and other cards. Cards can
overlap when space is tight. Compact cards open a paged reader for the full example.
Reference tables appear side by side in a dialog, with table/row pages on smaller screens.
Completed narratives have explicit word-wrapped lines of at most 30 characters,
including when copied. The D10 result remains large and centered above a highlighted
selected-encounter panel until the user continues; **Reroll** stays beside Continue.
The workbench fits the viewport without scrolling. A compact toolbar replaces the
large heading; bonuses, sources and references use paged dialogs. Long stories use
pages as needed while preserving the 30-character line cap. All tables and the custom dice picker retain
their existing layouts and saved data.

Ready dice use three times their former visual scale, with a wider, taller cup
that grows for the loaded dice count. The entire assembly fits down together on
small surfaces. The D10 is a trapezohedron with ten kite faces and an approximately
45:55 width-to-height profile. Rolling size and the other dice
shapes stay as before.

Book 3 includes a trading-sequence reference with links to the encounters. Book 4
includes the criminal-hierarchy roles. Its diagram reverses markers 7 and 8;
selection consistently follows the numbered encounter pages.

Two optional source interpretations remain pending: books 1–2's **2D12 page
variation**, and Book 3's undefined **ELSEWHERE** bonus. Their controls remain
disabled rather than selecting an invented rule. The D10 workflow, other bonuses,
and D100 lists work independently of these choices.

The source audit and explicit metadata live in `src/book-definitions.js`, with
200 printed examples in `src/book-examples.js`. No original PDFs are bundled.

A D100 roll loads two D10s assigned as tens and units before rolling. Face 10
counts as digit 0, and 00 means 100. The result shows the combined D100 lookup
alongside the units die. The maximum remains 12 physical dice per table.

## Coulson

With Coulson and the Docker engine running, open
http://randomtableroller.coulson.local:18080/ to start RandomTableRoller automatically.
Coulson manages the Docker Compose `web` service. The image builds the app with
Node 22 and serves the built files with nginx as a non-root user. It publishes
`127.0.0.1:3001` to container port `8080`; the browser bookmark stays unchanged.
Host port 3001 is recorded in `~/.codex/local-ports/ports.sqlite3`.
No host Node installation is required for this mode. Local `npm run dev` remains
available for development. After source changes, stop the app with Coulson, run
`docker compose build web`, then revisit the bookmark to start the updated image.
The project directory is `/Users/ryanudelhoven/development/projects/RandomTableRoller`.

```sh
ln -s /Users/ryanudelhoven/development/projects/RandomTableRoller ~/.coulson/randomtableroller
coulson scan
coulson stop randomtableroller
coulson logs randomtableroller
```

Tables persist in browser local storage for each origin. The new storage key is
`random-table-roller.tables.v1`; existing `good-fortune.tables.v1` data remains readable
on the same origin. Tables saved on localhost do not automatically transfer to the
Coulson domain. Keep the original browser data until you have copied needed tables.

To unregister, stop this app, remove only `~/.coulson/randomtableroller`, and run
`coulson scan`. This does not remove project files or browser data.
