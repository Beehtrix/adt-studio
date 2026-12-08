import path from "node:path"

/**
 * Directory the API serves the reader runtime and stylesheets from.
 *
 * It is selected only by `WEB_ASSETS_DIR`, defaulting to `assets/adt` in the
 * checkout. A leftover `assets/adt-resources.zip` used to be unpacked to a
 * temp directory that took over this path, which let a stale archive silently
 * replace current build output without ever showing in `git status`. Nothing
 * generates that archive any more, so the override is gone.
 */
export function resolveWebAssetsDir(
  projectRoot: string,
  env: NodeJS.ProcessEnv = process.env,
): string {
  return path.resolve(env.WEB_ASSETS_DIR ?? path.join(projectRoot, "assets", "adt"))
}
