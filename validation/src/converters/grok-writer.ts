import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { ClaudePlugin, ConversionResult, ConversionWarning } from "./types";
import { pruneStaleSkills, toDisplayName } from "./utils";

/**
 * Build Grok Build plugin.json manifest from Claude plugin.
 * Grok Build discovers `skills/` and `.mcp.json` at the plugin root, so the
 * manifest only carries metadata.
 */
function buildGrokManifest(plugin: ClaudePlugin): Record<string, unknown> {
  const manifest: Record<string, unknown> = {
    name: plugin.manifest.name,
    displayName: toDisplayName(plugin.manifest.name),
  };
  if (plugin.manifest.version) manifest.version = plugin.manifest.version;
  if (plugin.manifest.description) manifest.description = plugin.manifest.description;
  if (plugin.manifest.author) manifest.author = plugin.manifest.author;
  if (plugin.manifest.homepage) manifest.homepage = plugin.manifest.homepage;
  if (plugin.manifest.repository) manifest.repository = plugin.manifest.repository;
  if (plugin.manifest.license) manifest.license = plugin.manifest.license;
  if (plugin.manifest.keywords) manifest.keywords = plugin.manifest.keywords;

  return manifest;
}

/**
 * Build Grok Build .mcp.json: same shape as Claude Code, X-AI-Source rewritten.
 */
function buildGrokMcp(plugin: ClaudePlugin): Record<string, unknown> | null {
  if (!plugin.mcp) return null;

  const mcpServers: Record<string, unknown> = {};
  for (const [name, server] of Object.entries(plugin.mcp)) {
    const grokServer: Record<string, unknown> = {};
    if (server.type) grokServer.type = server.type;
    if (server.url) grokServer.url = server.url;
    if (server.httpUrl) grokServer.url = server.httpUrl;
    if (server.headers) {
      const headers = { ...server.headers };
      if (headers["X-AI-Source"]) {
        headers["X-AI-Source"] = "grok-plugin";
      }
      grokServer.headers = headers;
    }
    mcpServers[name] = grokServer;
  }

  if (Object.keys(mcpServers).length === 0) return null;
  return { mcpServers };
}

/**
 * Generate a Grok Build plugin from a Claude plugin.
 */
export async function writeGrokPlugin(
  plugin: ClaudePlugin,
  outputDir: string,
  dryRun: boolean
): Promise<ConversionResult> {
  const warnings: ConversionWarning[] = [];
  const errors: string[] = [];
  const filesWritten: string[] = [];
  const pluginDir = path.join(outputDir, plugin.dirName);

  async function writeOut(relPath: string, content: string) {
    const fullPath = path.join(pluginDir, relPath);
    filesWritten.push(path.relative(outputDir, fullPath));
    if (!dryRun) {
      await mkdir(path.dirname(fullPath), { recursive: true });
      await writeFile(fullPath, content, "utf-8");
    }
  }

  try {
    const manifest = buildGrokManifest(plugin);
    await writeOut(
      ".grok-plugin/plugin.json",
      JSON.stringify(manifest, null, 2) + "\n"
    );

    const mcpConfig = buildGrokMcp(plugin);
    if (mcpConfig) {
      await writeOut(".mcp.json", JSON.stringify(mcpConfig, null, 2) + "\n");
    }

    for (const skill of plugin.skills) {
      const raw = await readFile(
        path.join(plugin.absPath, skill.relPath),
        "utf-8"
      );
      await writeOut(skill.relPath, raw);
      for (const ref of skill.references) {
        const refContent = await readFile(
          path.join(plugin.absPath, ref),
          "utf-8"
        );
        await writeOut(ref, refContent);
      }
    }

    await pruneStaleSkills(
      path.join(pluginDir, "skills"),
      plugin.skills.map((s) => s.name),
      dryRun
    );

    try {
      const readme = await readFile(
        path.join(plugin.absPath, "README.md"),
        "utf-8"
      );
      await writeOut("README.md", readme);
    } catch {
      // No README in source — skip
    }
  } catch (e) {
    errors.push(`Failed to write grok plugin: ${(e as Error).message}`);
  }

  return {
    plugin: plugin.dirName,
    target: "grok",
    success: errors.length === 0,
    filesWritten,
    warnings,
    errors,
  };
}
