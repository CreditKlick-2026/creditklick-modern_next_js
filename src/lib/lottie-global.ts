/**
 * Returns a Promise that resolves to the global lottie instance.
 * Checks for window.lottie, and if not present, loads the lottie player script reliably.
 */
// SVG-only "light" player (lottie-web 5.13.0): about half the size of the full build.
// Our banners use no expressions, so the light build plays them the same.
export const LOTTIE_SRC = "/js/lottie_light.min.js";

export function getLottie(): Promise<any> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(null);
      return;
    }

    if ((window as any).lottie) {
      resolve((window as any).lottie);
      return;
    }

    // If script isn't in DOM, add it
    let script = document.getElementById("lottie-global") as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = "lottie-global";
      script.src = LOTTIE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }

    let settled = false;
    const finish = (instance: any) => {
      if (settled) return;
      settled = true;
      clearInterval(checkInterval);
      clearTimeout(timeoutId);
      resolve(instance);
    };

    const checkInterval = setInterval(() => {
      if ((window as any).lottie) {
        finish((window as any).lottie);
      }
    }, 30);

    script.addEventListener("load", () => {
      if ((window as any).lottie) {
        finish((window as any).lottie);
      }
    });

    script.addEventListener("error", () => {
      finish(null);
    });

    // Timeout fallback after 10s
    const timeoutId = setTimeout(() => {
      finish((window as any).lottie || null);
    }, 10000);
  });
}
