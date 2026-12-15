export type InspirationId = "rustic" | "pale" | "clay";

export type Palette = {
  id: InspirationId;
  index: string;
  name: string;
  epithet: string;
  thesis: string;
  plaster: string;
  plasterDeep: string;
  floor: string;
  beam: string;
  stone: string;
  stoneDeep: string;
  metal: string;
  brass: string;
  fabric: string;
  leather: string;
  rug: string;
  wood: string;
  woodDeep: string;
  cabinet: string;
  ceiling: string;
  exterior: string;
  trim: string;
  roof: string;
  accent: string;
  white: string;
  swatches: { name: string; color: string }[];
  notes: string[];
  beams: boolean;
  woodCeiling: boolean;
  fireplace: "stone" | "plaster" | "tile";
  pendant: "iron" | "paper" | "ceramic";
  posts: "timber" | "steel" | "round";
  curtain: boolean;
};

export const PALETTES: Record<InspirationId, Palette> = {
  rustic: {
    id: "rustic",
    index: "01",
    name: "Rustic",
    epithet: "Hearth & oak",
    thesis:
      "A Central Coast reading of the addition: limewashed plaster, white oak, and blackened steel, gathered around a stone hearth on the porch wall. The bedroom wing rises a story above the hall; the family room and kitchen stay one story.",
    plaster: "#e4d8c4",
    plasterDeep: "#d3c4ab",
    floor: "#7b5436",
    beam: "#4a3424",
    stone: "#a89884",
    stoneDeep: "#7d7264",
    metal: "#2a2622",
    brass: "#a68445",
    fabric: "#efe3d0",
    leather: "#6d3b28",
    rug: "#c2ae90",
    wood: "#6d4a30",
    woodDeep: "#4e3422",
    cabinet: "#6a4630",
    ceiling: "#eadfcb",
    exterior: "#ddd4c6",
    trim: "#f4efe6",
    roof: "#5e564e",
    accent: "#8d3e2c",
    white: "#f7f3ec",
    swatches: [
      { name: "Limewash", color: "#e4d8c4" },
      { name: "White oak", color: "#7b5436" },
      { name: "Fieldstone", color: "#a89884" },
      { name: "Iron", color: "#2a2622" },
      { name: "Leather", color: "#6d3b28" },
    ],
    notes: [
      "Limewashed plaster, no heavy texture",
      "White oak floors and rough-sawn beams",
      "Fieldstone hearth on the porch wall",
      "Blackened steel windows, aged brass lights",
    ],
    beams: true,
    woodCeiling: true,
    fireplace: "stone",
    pendant: "iron",
    posts: "timber",
    curtain: true,
  },
  pale: {
    id: "pale",
    index: "02",
    name: "Pale",
    epithet: "Lime & steel",
    thesis:
      "The same plan, emptied of timber drama. Bone plaster, wide pale oak, and black steel, so the double-height room feels like light rather than a lodge.",
    plaster: "#f2efe8",
    plasterDeep: "#e4e0d8",
    floor: "#d9c7aa",
    beam: "#e7e1d6",
    stone: "#d5cfc6",
    stoneDeep: "#b7b1a8",
    metal: "#1c1c1c",
    brass: "#8d8a84",
    fabric: "#f6f3ee",
    leather: "#cfc4b6",
    rug: "#e7e2da",
    wood: "#cbb892",
    woodDeep: "#a89070",
    cabinet: "#e7e0d4",
    ceiling: "#f7f5f1",
    exterior: "#f3f0ea",
    trim: "#ffffff",
    roof: "#8d9190",
    accent: "#b7c2b6",
    white: "#fbfaf7",
    swatches: [
      { name: "Bone plaster", color: "#f2efe8" },
      { name: "Pale oak", color: "#d9c7aa" },
      { name: "Black steel", color: "#1c1c1c" },
      { name: "Linen", color: "#f6f3ee" },
      { name: "Sage", color: "#b7c2b6" },
    ],
    notes: [
      "Bone plaster, ceilings left clear",
      "Wide pale oak underfoot",
      "Black steel at the windows and the hearth",
      "Linen upholstery, almost no pattern",
    ],
    beams: false,
    woodCeiling: false,
    fireplace: "plaster",
    pendant: "paper",
    posts: "steel",
    curtain: true,
  },
  clay: {
    id: "clay",
    index: "03",
    name: "Clay",
    epithet: "Terra & olive",
    thesis:
      "Courtyard color pulled indoors for Arroyo Grande: terracotta underfoot, warm plaster, and olive cabinetry. Less ranch, more long summer evening.",
    plaster: "#f0e0ce",
    plasterDeep: "#e2cdb6",
    floor: "#c4653e",
    beam: "#a86848",
    stone: "#e4d0bc",
    stoneDeep: "#c9aa90",
    metal: "#3d4a3c",
    brass: "#8d5a32",
    fabric: "#f6ecdf",
    leather: "#8a4d34",
    rug: "#e6d3be",
    wood: "#a86b42",
    woodDeep: "#6e432c",
    cabinet: "#3f5344",
    ceiling: "#f6eee4",
    exterior: "#ead6c2",
    trim: "#f8f1e7",
    roof: "#8e4b38",
    accent: "#3f5344",
    white: "#fbf6ef",
    swatches: [
      { name: "Warm plaster", color: "#f0e0ce" },
      { name: "Terracotta", color: "#c4653e" },
      { name: "Olive", color: "#3f5344" },
      { name: "Clay", color: "#e4d0bc" },
      { name: "Iron", color: "#3d4a3c" },
    ],
    notes: [
      "Warm plaster walls",
      "Terracotta tile in the public rooms",
      "Olive cabinets in the kitchen",
      "Ceramic pendants, iron hardware",
    ],
    beams: false,
    woodCeiling: false,
    fireplace: "tile",
    pendant: "ceramic",
    posts: "round",
    curtain: true,
  },
};

export const ORDER: InspirationId[] = ["rustic", "pale", "clay"];

type Finish = Record<InspirationId, string>;

const COPY: Record<string, { place: string; finish: Finish }> = {
  porch: {
    place: "Covered porch on the north, in front of the entry. Posts and a low shed roof.",
    finish: {
      rustic: "Timber posts, oak decking, two chairs and nothing else.",
      pale: "Slim black steel posts and a pale oak deck. The chairs are linen.",
      clay: "Round plaster columns and a clay pot by the door.",
    },
  },
  family: {
    place:
      "Family entertainment, west of the kitchen along the porch. The hearth sits on that north wall, and the room opens south into the first hallway.",
    finish: {
      rustic:
        "Fieldstone hearth on the porch wall, oak beams, leather and linen pulled in close to the fire.",
      pale: "Plaster hearth with a black steel opening. No beams. Bone linen seating.",
      clay: "Terracotta floor, a tiled firebox, and a deeper red rug under the same seating group.",
    },
  },
  foyer: {
    place: "Stair in the first hallway, just south of the family room. The run climbs to the bedroom wing above.",
    finish: {
      rustic: "Plaster, an oak tread, and a small console. Arrival, not a gallery.",
      pale: "The stair is oak with a black steel rail. Almost nothing else.",
      clay: "Terracotta continues in from the family room. A ceramic lamp on the console.",
    },
  },
  hall: {
    place: "First hallway, running north–south between the master suite and bedroom 2, the bath, and the office.",
    finish: {
      rustic: "Same oak as the family room, so it feels like one floor, not a corridor.",
      pale: "Pale oak runner of floor, plaster walls, a single picture.",
      clay: "Terracotta pavers carried through from the kitchen.",
    },
  },
  kitchen: {
    place: "Kitchen east of the family room, on the porch wall. A work run on the east wall, and a table in the room.",
    finish: {
      rustic: "Oak island, plaster hood, stone top. Stools along the island, table at the hall side.",
      pale: "Pale oak island, white plaster hood, a thin black steel shelf.",
      clay: "Olive cabinets, terracotta floor, and a ceramic pendant over the island.",
    },
  },
  dining: {
    place:
      "Set as the dining room beside the kitchen. Rear glazing is opened in this concept for south light.",
    finish: {
      rustic: "Oak trestle, leather chairs, and an iron ring light.",
      pale: "A lighter oak table, linen chairs, and a paper pendant.",
      clay: "Same table form, stained deeper, under a clay pendant.",
    },
  },
  master: {
    place: "Master bedroom on the first floor, west of the hallway, with closets toward the stair.",
    finish: {
      rustic: "Low oak bed, linen, plaster. The suite stays on this floor, as the plan draws it.",
      pale: "Bone linen upholstery and a pale oak frame. Quiet, off the hall.",
      clay: "Oak bed, a clay-colored quilt, plaster walls.",
    },
  },
  "master-bath": {
    place: "Master bath at the south end of the suite, past the bedroom.",
    finish: {
      rustic: "Wood vanity, a tub, black fittings. Behind the bedroom.",
      pale: "A pale oak vanity and a blackened-steel mirror frame.",
      clay: "Terracotta floor, olive vanity, warm plaster.",
    },
  },
  office: {
    place: "Computer and office area east of the hallway, between the kitchen and the hall bath.",
    finish: {
      rustic: "An oak desk and a tall cabinet. A work room, not a spare bedroom.",
      pale: "Pale oak desk, plaster walls, almost nothing else.",
      clay: "Oak desk, terracotta floor, a deeper cabinet.",
    },
  },
  bedroom: {
    place: "Bedroom 2 at the southeast corner, past the hall bath.",
    finish: {
      rustic: "Low oak bed, linen, plaster. Quiet on purpose.",
      pale: "The bed is upholstered in bone linen. Black steel lamp, no heavy wood.",
      clay: "Oak bed, a clay-colored quilt, plaster walls.",
    },
  },
  bath: {
    place: "Hall bathroom between the office and bedroom 2.",
    finish: {
      rustic: "Wood vanity, black fittings, plaster. Kept small.",
      pale: "A pale oak vanity and a blackened-steel mirror frame.",
      clay: "Terracotta floor, olive vanity, warm plaster.",
    },
  },
  "rear-bedroom": {
    place: "Rear bedroom off the first hallway, on the east.",
    finish: {
      rustic: "Same oak floor as the hall, a lighter quilt, a bed under the front of the room.",
      pale: "Linen bedding and a pale oak frame. The simplest room in the house.",
      clay: "Terracotta floor and an oak bed. A ceramic lamp, nothing more.",
    },
  },
  landing: {
    place: "Upper landing at the top of the stair, over the first hallway.",
    finish: {
      rustic: "Oak floor, a wood rail, and a bench so the overlook gets used.",
      pale: "Black steel rail, pale oak floor, one bench in linen.",
      clay: "Wood rail, terracotta on the walking surface, a clay vessel on the bench.",
    },
  },
  primary: {
    place: "Upper room over the master suite. The plan’s primary suite is the first-floor master; this is the room above it.",
    finish: {
      rustic: "Low oak bed, linen drapery on the north windows, brass lights to read by.",
      pale: "Upholstered bed, sheer linen, black steel sconces.",
      clay: "Oak bed, a rust-colored cover, drapery in warm plaster tones.",
    },
  },
  "primary-bath": {
    place: "Bath above the master bath, at the south end of the upper floor.",
    finish: {
      rustic: "Wood vanity, a tub, stone-colored floor. Quiet, behind the bedroom.",
      pale: "Pale stone and a black steel frame on the mirror.",
      clay: "Terracotta floor and an olive vanity.",
    },
  },
  "upper-bedroom": {
    place: "Upper room over bedroom 2 and the office, east of the stair.",
    finish: {
      rustic: "Oak bed and a small desk at the rear window.",
      pale: "Linen bed, pale oak desk, black steel chair frame.",
      clay: "Oak bed, terracotta floor, a ceramic lamp on the desk.",
    },
  },
  "upper-bath": {
    place: "Bath on the upper floor, above the hall bath.",
    finish: {
      rustic: "Same wood vanity and black fittings as downstairs.",
      pale: "Pale and spare, matching the primary bath at a smaller scale.",
      clay: "Terracotta floor, olive vanity.",
    },
  },
  laundry: {
    place: "Laundry at the southeast corner of the upper floor.",
    finish: {
      rustic: "Oak shelves over the washer and dryer. Open, not a closet you hide.",
      pale: "White machines, a pale oak shelf, plaster walls.",
      clay: "Olive shelf, plaster walls, machines left white.",
    },
  },
};

export function roomBlurb(style: InspirationId, roomId: string): string {
  const entry = COPY[roomId];
  if (!entry) return "";
  return `${entry.place} ${entry.finish[style]}`;
}
