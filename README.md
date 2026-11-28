# Seasonal Theme

Hand-drawn seasonal scenes for Claude: Christmas with a nativity, Easter's empty tomb, a Fourth of July lakeside with
fireworks, a gentle Halloween pumpkin patch and a Thanksgiving farm. The scene follows the calendar and your clock,
darkening from day to night. In the desktop and mobile apps it fills the window behind the conversation, with message
cards that match the season and a quiet ambience you can turn on; in the terminal it is a strip of pixel art above the
prompt.

![Every scene: one row per season, one column per time of day](preview.png)

## The seasons

| Season | When | The scene |
| --- | --- | --- |
| Christmas | The day after Thanksgiving through February | A snowy valley: the nativity in a lantern-lit stable under the Star of Bethlehem, a log cabin, a snowman, a decorated tree, falling snow, and an aurora at night |
| Easter | Palm Sunday through the Sunday after Easter (computed each year) | The empty garden tomb with its stone rolled away and light shining out, three crosses on a far hill, Jerusalem on the ridge, olive trees and Easter lilies |
| Independence Day | June 28 through July 5 | A lakeside bandstand hung with bunting, the flag, a picnic, and fireworks and fireflies after dark |
| Halloween | October 15 through October 31 | A gentle, old-fashioned pumpkin patch: jack-o'-lanterns, a friendly scarecrow, children in bedsheet costumes |
| Harvest | September 1 to October 14, and November 1 through Thanksgiving | A farm at Thanksgiving: the holiday table through the farmhouse window, a red barn, golden wheat, a wagon of pumpkins, geese flying south |

On any other day the app keeps its own look.

Each scene comes in four lights, following your local clock: **day** (7am to 4pm), **golden hour** (4 to 7pm),
**dusk** (7 to 10pm, and 5 to 7am) and **night** (10pm to 5am). Day and golden hour are light; dusk and night switch
the app to dark.

## Commands

- `/season christmas`, `/season easter`, `/season july4`, `/season halloween`, `/season harvest`: show a season now.
  `/season auto` follows the date again.
- `/daylight day`, `/daylight golden`, `/daylight dusk`, `/daylight night`: show a time of day now.
  `/daylight auto` follows the clock again.

- `/seasonband on`, `/seasonband still`, `/seasonband off`: the terminal band, with falling snow in winter, without
  it, or hidden.

The status line shows what is on, such as `Winter · dusk`.

## In the terminal

The terminal draws no backdrop, so a band above the prompt shows the current scene in miniature: pixel art in colored
character cells, two pixels to a cell, sized to the terminal's width (up to 120 columns, twelve rows) and shrinking to
fit a short window. In winter a little snow falls through it. It needs a terminal with true color, which most modern
ones have, Windows Terminal included. Collapse it with its `[-]`, or turn it off with `/seasonband off`.

![The terminal band: Christmas, Easter, the Fourth of July, Halloween and harvest](terminal.png)

## Sound

Each season has a quiet ambience and short cues (a message sent, a finished turn, a question waiting), made by the
app from numbers rather than recordings: wind over snow, birdsong in a garden, crickets on a summer night, leaves in a
pumpkin patch, a fire in the hearth. Sound is off until you turn it on with the speaker in the session's title bar.

## Install

At the prompt of a terminal session:

```
/plugin install seasonal-theme --marketplace jduvalian/seasonal-theme
```

Answer `y` to add the marketplace, then pick a scope (user scope puts it in every session).

From a shell:

```
claude plugin install seasonal-theme --marketplace jduvalian/seasonal-theme
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**,
**Add marketplace** with `jduvalian/seasonal-theme`, then **Add plugin**.

The full scenes draw in the Claude desktop and mobile apps, and the pixel-art band in the terminal. An editor
session shows only the status line.

## Motion and comfort

The snow, leaves, doves, fireworks and fireflies move slowly. Fireworks brighten once every seven to nine seconds,
far below the rate that counts as flashing. If your system asks for reduced motion, every scene rests as a finished
still picture.

## Credits

The scene techniques (a deterministic hash in place of randomness, layered depths, art kept to the edges and away
from the text, few moving elements) follow Anthropic's `theme-examples` plugin (Apache-2.0). `hooks/make-colors.js`
comes from Claude Code's plugin-authoring guide. All the scenes are original vector drawings.

## License

MIT. See [LICENSE](LICENSE).
