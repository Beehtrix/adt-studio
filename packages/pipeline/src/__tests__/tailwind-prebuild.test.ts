import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"
import { buildTailwindCss } from "../tailwind.js"

const created: string[] = []

function tempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix))
  created.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of created.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

describe("buildTailwindCss", () => {
  it("compiles per-book CSS instead of copying a leftover tailwind_output.css", async () => {
    const adtDir = tempDir("adt-book-")
    const webAssetsDir = tempDir("adt-web-assets-")
    fs.mkdirSync(path.join(adtDir, "content"), { recursive: true })
    fs.writeFileSync(
      path.join(adtDir, "content", "index.html"),
      '<p class="text-red-500">book content</p>',
    )
    fs.writeFileSync(
      path.join(webAssetsDir, "tailwind_css.css"),
      '@import "tailwindcss";',
    )
    // A file the old code copied over the per-book output and returned early.
    fs.writeFileSync(
      path.join(webAssetsDir, "tailwind_output.css"),
      "/* STALE_PREBUILT_STYLESHEET */",
    )

    await buildTailwindCss(adtDir, webAssetsDir)

    const output = fs.readFileSync(
      path.join(adtDir, "content", "tailwind_output.css"),
      "utf-8",
    )
    expect(output).not.toContain("STALE_PREBUILT_STYLESHEET")
    expect(output).toContain("text-red-500")
  }, 120_000)
})
