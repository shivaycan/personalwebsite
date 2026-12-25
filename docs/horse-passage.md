# Surya paper-cut horse passage

An approximately twelve-second introduction with six held drawings per second. The black Marwari-inspired horse has an engraved monochrome Surya design across its flank and belly and remains 58% of the gallery height. It uses all fourteen gallop drawings: the existing eight plus six new frames showing hindleg drive, extended suspension, spine flexion, collected suspension, unfolding reach, and forehoof loading. The new frames also vary head/neck position and mane/tail follow-through.

Timeline:
- 0.2–3 seconds: a measured leftward approach from the rightmost window to the middle window.
- 3–5.67 seconds: the eight existing turning views play in the middle window, each held for two six-fps beats (one third of a second). The horse looks toward the viewer, circles around with swirling dust, then returns to its leftward gallop. The circular path stays within the middle window.
- 5.67–8.67 seconds: continue through the leftmost window, out onto the page, and off the browser's left edge. Panel and page layers retain identical drawing positions for a seamless border crossing.
- 9–11.5 seconds: a slower run along the header line from right to center.
- 11.5–12.17 seconds: settle into a majestic suspended gallop, with every hoof raised, and hold completely still in the center of the header. The gallery returns; the horse stays in the header. Click it to replay.

The middle-window turn and pacing reuse the existing animation frames. The final resting frame was subsequently reworked into an airborne pose.

Assets (all generated with built-in imagegen):
- `assets/black-horse-surya-engraved-sprites.png`: original eight gallop drawings, 4 × 2 grid.
- `assets/black-horse-airborne-six-clean.png`: six new detailed gallop drawings, 3 × 2 grid. Prompt: `assets/black-horse-airborne-prompt.txt`; transparency refinement: `assets/black-horse-airborne-cleanup-prompt.txt`. Initial output preserved as `black-horse-airborne-six.png`.
- `assets/black-horse-turn-eight.png`: eight turning views, 4 × 2 grid. Prompt: `assets/black-horse-turn-prompt.txt`.
- `assets/black-horse-majestic-airborne.png`: final suspended-gallop header pose, centered with space above the header line. Prompt: `assets/black-horse-majestic-airborne-prompt.txt`. The previous rearing pose is preserved as `assets/black-horse-surya-engraved-victory.png`.

Reduced-motion preferences skip to the final pose. Starting a note ends the passage, and hidden tabs pause elapsed time. Resize observation keeps the canvas layers aligned. Removal cleans up events, observers, frames, and overlay. `data-phase` and `data-turn-frame` expose the current visible stage for optional integrations and visual checks. This is a frame-based website animation; the screen exit is the browser viewport boundary.

While the horse sequence plays, the empty title prompt reads “अश्वमेध” in red. Completion, reduced-motion skip, loading failure, or removal restores the original note-title prompt; typed draft titles are never replaced.
