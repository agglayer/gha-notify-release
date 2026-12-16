export interface ParsedTag {
  /** Component name for `<component>/vX.Y.Z[-pre]` tags, undefined for plain tags */
  component?: string
  /** Version part of the tag (including the leading `v` when present) */
  version: string
}

const COMPONENT_TAG =
  /^([A-Za-z0-9][A-Za-z0-9_.-]*)\/(v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/

/**
 * Parses a release tag. `<component>/vX.Y.Z[-pre]` yields a component and a
 * version; anything else (including plain `vX.Y.Z`) is returned unchanged.
 */
export function parseReleaseTag(tag: string): ParsedTag {
  const match = COMPONENT_TAG.exec(tag.trim())
  if (match) {
    return { component: match[1], version: match[2] }
  }
  return { version: tag }
}

/**
 * Finds an image location in the release body, on a line such as
 * `Image: europe-docker.pkg.dev/project/repo/aggkit:v0.13.0`.
 */
export function findImageInBody(body?: string): string | undefined {
  if (!body) return undefined
  const match =
    /^[\s>*_-]*(?:docker\s+)?image(?:\s+location)?\s*:\s*`?([^\s`]+)`?\s*$/im.exec(
      body
    )
  return match?.[1]
}
