/** Icon registry: seed data refers to Phosphor icons by name (categories, starter-30). */
import {
  ArmchairIcon, BabyIcon, BarbellIcon, BedIcon, BookOpenIcon, BooksIcon, ChairIcon, ConfettiIcon,
  CookingPotIcon, CrosshairIcon, DropIcon, FanIcon, LadderIcon, LightbulbIcon, MoonIcon, MountainsIcon,
  NeedleIcon, PackageIcon, PersonSimpleTaiChiIcon, PlugIcon, ProjectorScreenIcon, PuzzlePieceIcon,
  RacquetIcon, RulerIcon, SnowflakeIcon, SpeakerHifiIcon, SuitcaseIcon, TShirtIcon, TentIcon, ToolboxIcon,
  WrenchIcon, BowlFoodIcon,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

const registry: Record<string, Icon> = {
  Armchair: ArmchairIcon, Baby: BabyIcon, Barbell: BarbellIcon, Bed: BedIcon, BookOpen: BookOpenIcon, Books: BooksIcon,
  Chair: ChairIcon, Confetti: ConfettiIcon, CookingPot: CookingPotIcon, Crosshair: CrosshairIcon, Drop: DropIcon,
  Fan: FanIcon, Ladder: LadderIcon, Lightbulb: LightbulbIcon, Moon: MoonIcon, Mountains: MountainsIcon, Needle: NeedleIcon,
  PersonSimpleTaiChi: PersonSimpleTaiChiIcon, Plug: PlugIcon, ProjectorScreen: ProjectorScreenIcon, PuzzlePiece: PuzzlePieceIcon,
  Racquet: RacquetIcon, Ruler: RulerIcon, Snowflake: SnowflakeIcon, SpeakerHifi: SpeakerHifiIcon, Suitcase: SuitcaseIcon,
  TShirt: TShirtIcon, Tent: TentIcon, Toolbox: ToolboxIcon, Wrench: WrenchIcon, Blender: BowlFoodIcon,
}

/** Look up a Phosphor icon by its seed-data name; falls back to a parcel box. */
export const iconByName = (name: string): Icon => registry[name] ?? PackageIcon
