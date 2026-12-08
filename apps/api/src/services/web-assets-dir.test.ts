import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { resolveWebAssetsDir } from "./web-assets-dir.js"

const created: string[] = []

function tempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "adt-web-assets-"))
  created.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of created.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

describe("resolveWebAssetsDir", () => {
  it("ignores a leftover ADT_RESOURCES_ZIP archive", () => {
    const root = tempDir()
    const assetsDir = path.join(root, "assets", "adt")
    fs.mkdirSync(assetsDir, { recursive: true })
    const zip = path.join(root, "assets", "adt-resources.zip")
    fs.writeFileSync(zip, "PK\u0003\u0004a stale archive")

    const resolved = resolveWebAssetsDir(root, {
      ADT_RESOURCES_ZIP: zip,
    } as NodeJS.ProcessEnv)

    expect(resolved).toBe(assetsDir)
  })

  it("still honours WEB_ASSETS_DIR", () => {
    const root = tempDir()
    const other = tempDir()

    expect(
      resolveWebAssetsDir(root, { WEB_ASSETS_DIR: other } as NodeJS.ProcessEnv),
    ).toBe(other)
  })
})
