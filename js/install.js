/* Offers to put the game on the home screen. Chromium hands us an event to ask with; iPhone and iPad
   only allow it from the Share menu, so there we explain. */

/** How the game can be installed here: 'none', 'prompt' (Chromium) or 'share' (iPhone and iPad). */
export function installWay({ standalone, hasPrompt, userAgent, platform, touchPoints }) {
  if (standalone) return 'none';
  if (hasPrompt) return 'prompt';
  // iPadOS introduces itself as a Mac with a touch screen.
  const apple = /iPhone|iPad|iPod/.test(userAgent) || (platform === 'MacIntel' && touchPoints > 1);
  return apple ? 'share' : 'none';
}

export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function createInstall(onChange) {
  let prompt = null;
  let installed = false;

  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    prompt = event;
    onChange();
  });
  addEventListener('appinstalled', () => {
    installed = true;
    prompt = null;
    onChange();
  });

  return {
    get way() {
      return installWay({
        standalone: installed || isStandalone(),
        hasPrompt: Boolean(prompt),
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        touchPoints: navigator.maxTouchPoints,
      });
    },
    // The event works only once; the browser sends a new one if the visitor may be asked again.
    async ask() {
      const event = prompt;
      prompt = null;
      await event?.prompt();
      onChange();
    },
  };
}
