/**
 * A territory's top and the tree's root in both their forms, under the Summit to Apex change (20): the summit,
 * `<territory>.summit` and `cairn.summit`, read beside its new name, the apex, `<territory>.apex` and `cairn.apex`.
 * Either form is read wherever the other is, and a reference written in one resolves to a package carrying the other.
 */

/** The reserved second id segment of a territory's top, in both forms. */
export const SUMMIT_SEGMENTS: readonly string[] = ['summit', 'apex']
/** A territory's top in both forms, as checker messages name it. */
export const SUMMIT_FORMS = '<territory>.summit or <territory>.apex'
/** The root of the one work tree, the only package with no parent, in both forms. */
export const ROOT_IDS: readonly string[] = ['cairn.summit', 'cairn.apex']
/** The root in both forms, as checker messages name it. */
export const ROOT_FORMS = 'cairn.summit or cairn.apex'
/**
 * The first `summit` or `apex` segment of an id, before its end, a `+` or a `.`, the head before it and the segment
 * captured: a top, `ki.summit`, and a node named for its own summit, `personal.rig.summit`, which the move renames by
 * the same rule, `<x>.summit` to `<x>.apex`.
 */
export const TOP_FORM = /^([a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*?)\.(summit|apex)(?=$|[+.])/

/**
 * An id in its other top form, `<x>.summit` read as `<x>.apex` and back, `ki.summit+website` as `ki.apex+website` and
 * `personal.rig.summit` as `personal.rig.apex`; undefined for an id with no summit or apex segment.
 */
export const otherTopForm = (id: string): string | undefined => {
  const match = TOP_FORM.exec(id)
  if (!match) return undefined
  return `${match[1]}.${match[2] === 'summit' ? 'apex' : 'summit'}${id.slice(match[0].length)}`
}

/** Whether two ids name the same package, alike or each the other's other top form. */
export const sameWorkId = (left: string, right: string): boolean => left === right || otherTopForm(left) === right

/** Whether an id is the root, `cairn.summit` or `cairn.apex`. */
export const isRoot = (id: string): boolean => ROOT_IDS.includes(id)

/** Whether an id is a territory's top, `<territory>.summit` or `<territory>.apex`, the root aside. */
export const isSummit = (id: string): boolean => {
  const segments = id.split('.')
  return !isRoot(id) && segments.length === 2 && SUMMIT_SEGMENTS.includes(segments[1] ?? '')
}
