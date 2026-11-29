export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Suppress Node.js DEP0169 url.parse deprecation warning caused by next-auth v4 in Node 22+
    const originalEmitWarning = process.emitWarning;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    process.emitWarning = (warning: any, ...args: any[]) => {
      if (typeof warning === "string" && warning.includes("url.parse()")) return;
      if (
        typeof warning === "object" &&
        (warning?.name === "DeprecationWarning" || warning?.code === "DEP0169") &&
        warning?.message?.includes("url.parse()")
      ) {
        return;
      }
      return Reflect.apply(originalEmitWarning, process, [warning, ...args]);
    };

    try {
      const clientPromise = (await import("@/lib/db/mongodb-client")).default;
      await clientPromise;
      const dbConnect = (await import("@/lib/db/dbConnect")).default;
      await dbConnect();
      console.log("\x1b[32m%s\x1b[0m", "==================================================");
      console.log("\x1b[32m%s\x1b[0m", "✓ [MongoDB] All connections established and ready!");
      console.log("\x1b[32m%s\x1b[0m", "==================================================");
    } catch (error) {
      console.error("\x1b[31m%s\x1b[0m", "✗ [MongoDB] Initialization error:", error);
    }
  }
}
