import Vapi from "@vapi-ai/web";

let vapiInstance: Vapi | null = null;

export const getVapiClient = (): Vapi => {
  if (typeof window === "undefined") {
    // Return dummy or null during SSR
    return {} as Vapi;
  }
  
  if (!vapiInstance) {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "";
    vapiInstance = new Vapi(apiKey);
  }
  
  return vapiInstance;
};

export const vapi = typeof window !== "undefined" 
  ? (vapiInstance || (vapiInstance = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "")))
  : ({} as Vapi);