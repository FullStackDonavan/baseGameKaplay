// src/ui/transition.js
// Reusable fade transition component for Kaboom scenes

export function createTransition(k, { type = "in", duration = 0.5, color = [0, 0, 0], onComplete } = {}) {
  // Always add opacity component at creation
  let startOpacity = type === "in" ? 1 : 0;
  let endOpacity = type === "in" ? 0 : 1;
  let fade = k.add([
    k.rect(k.width(), k.height()),
    k.color(...color),
    k.opacity(startOpacity),
    k.fixed(),
    { z: 9999 },
    "transition-fade"
  ]);

  // Manual tween fallback for opacity
  let elapsed = 0;
  let completed = false;
  fade.opacity = startOpacity;
  fade.onUpdate(() => {
    if (completed) return;
    elapsed += k.dt();
    let t = Math.min(elapsed / duration, 1);
    let v = startOpacity + (endOpacity - startOpacity) * t;
    // Set opacity using all possible APIs
    if (typeof fade.opacity === 'function') {
      fade.opacity(v);
    } else if (fade.get && typeof fade.get === 'function' && fade.get('opacity')) {
      fade.get('opacity').value = v;
    } else {
      fade.opacity = v;
    }
    console.log('[TRANSITION DEBUG] Manual tween v:', v, 'fade.opacity:', fade.opacity);
    if (t >= 1) {
      completed = true;
      if (type === "in") fade.destroy();
      if (onComplete) onComplete();
    }
  });
  return fade;
}
