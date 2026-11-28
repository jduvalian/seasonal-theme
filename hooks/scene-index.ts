// Every scene, by name: `<season>-<phase>`. Built once when the module loads.

import { PHASES, type Phase, type Season, SEASONS } from './calendar'
import { easterScenes } from './easter'
import { halloweenScenes } from './halloween'
import { july4Scenes } from './july4'
import { harvestScenes } from './harvest'
import { winterScenes } from './scenes'

export const sceneName = (season: Season, phase: Phase) => `${season}-${phase}`

const BUILDERS: Partial<Record<Season, () => Record<Phase, string>>> = {
  harvest: harvestScenes,
  winter: winterScenes,
  easter: easterScenes,
  july4: july4Scenes,
  halloween: halloweenScenes,
}

export const SCENES: Record<string, string> = Object.fromEntries(
  SEASONS.flatMap(season => {
    const built = BUILDERS[season]?.()
    return built ? PHASES.map(phase => [sceneName(season, phase), built[phase]]) : []
  }),
)

const ALT: Record<Season, string> = {
  harvest: 'Thanksgiving on a farm: a farmhouse window showing the holiday table, a red barn, golden wheat, a wagon of pumpkins, and maples dropping leaves',
  winter: 'A snowy valley at Christmas: the nativity in a lit stable under the star, a log cabin, a snowman and a decorated tree, with snow falling',
  easter: 'Easter: the empty garden tomb with its stone rolled away and light shining out, three crosses on a far hill, lilies in the foreground',
  july4: 'Independence Day by a lake: flags and bunting on a bandstand, a picnic, fireflies, and fireworks after dark',
  halloween: 'A moonlit pumpkin patch by a wooden fence, with jack-o-lanterns and children in sheet costumes',
}

export const altFor = (scene: string) => {
  const season = SEASONS.find(s => scene.startsWith(`${s}-`))
  return season ? ALT[season] : ALT.harvest
}
