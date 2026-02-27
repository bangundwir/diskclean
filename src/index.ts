import { serve } from "bun";
import index from "./index.html";
import { exec } from "child_process";
import { promisify } from "util";
import { readdir, stat } from "fs/promises";
import * as path from "path";

const execAsync = promisify(exec);

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes so React Router works if added.
    "/*": index,

    "/api/disk": async () => {
      try {
        const { stdout } = await execAsync("df -h /c");
        const lines = stdout.trim().split('\n');
        if (lines.length > 1) {
          const parts = lines[1].trim().split(/\s+/);
          return Response.json({
            filesystem: parts[0],
            size: parts[1],
            used: parts[2],
            avail: parts[3],
            usePercent: parts[4],
            mounted: parts[5]
          });
        }
        return Response.json({ error: "Could not parse df" }, { status: 500 });
      } catch (e: any) {
        return Response.json({ error: e.message }, { status: 500 });
      }
    },

    "/api/list": async (req) => {
      const url = new URL(req.url);
      const targetPath = url.searchParams.get("path") || "C:/";
      try {
        const items = await readdir(targetPath, { withFileTypes: true });
        const result = [];
        for (const item of items) {
          const itemPath = path.join(targetPath, item.name);
          try {
            const stats = await stat(itemPath);
            result.push({
              name: item.name,
              isDirectory: item.isDirectory(),
              size: stats.size,
              path: itemPath.replace(/\\/g, '/')
            });
          } catch(_e) {
            // Ignore items we can't stat (permissions etc)
            result.push({
              name: item.name,
              isDirectory: item.isDirectory(),
              size: 0,
              path: itemPath.replace(/\\/g, '/'),
              error: true
            });
          }
        }
        // sort by directory first, then name
        result.sort((a, b) => {
           if (a.isDirectory === b.isDirectory) {
               return a.name.localeCompare(b.name);
           }
           return a.isDirectory ? -1 : 1;
        });
        return Response.json({ path: targetPath, items: result });
      } catch (e: any) {
        return Response.json({ error: e.message }, { status: 500 });
      }
    },

    "/api/size": async (req) => {
      const url = new URL(req.url);
      const targetPath = url.searchParams.get("path");
      if (!targetPath) return Response.json({ error: "No path provided" }, { status: 400 });

      try {
        // use du to get size of directory (Mingw64 / bash is available)
        // Convert C:/Users/name to /c/Users/name for bash
        const minGwPath = targetPath.replace(/^([A-Za-z]):/i, (match, p1) => `/${p1.toLowerCase()}`);

        // Use 2>/dev/null to hide permission denied errors
        const { stdout } = await execAsync(`du -sh "${minGwPath}" 2>/dev/null || true`);
        const sizeStr = stdout.split(/\s+/)[0];
        if (!sizeStr) throw new Error("Could not calculate size (Permission denied or empty)");

        return Response.json({ path: targetPath, size: sizeStr });
      } catch (e: any) {
        return Response.json({ error: e.message }, { status: 500 });
      }
    }
  },

  port: process.env.PORT || 3000,
  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,
    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);