# Panorama gallery

A standalone custom element with no framework or build dependencies. Copy `panorama-gallery.js` into another site and load it with a deferred script:

```html
<script src="components/panorama-gallery.js" defer></script>
<panorama-gallery
  images='["left.jpg", "middle.jpg", "right.jpg", "far-right.jpg"]'
  aria-label="Describe your panoramic artwork"
></panorama-gallery>
```

Images are adjacent slices of one panorama, in left-to-right order. A single wide image is also supported: pass an array containing its URL. All images scale to the same height with their original aspect ratios. Their combined width must exceed the gallery width to allow panning.

The component displays the same continuous image strip behind three fixed windows. Drag or swipe to pan, use the arrow buttons, or focus the range control and use arrow keys, Home, and End. Vertical touch scrolling is preserved. Automatic panning moves at 12 pixels per second and reverses at each end; adding more images extends the journey without speeding it up. Hovering, dragging, keyboard focus, or a hidden browser tab pauses motion; leaving or releasing resumes it when no other pause applies. A pause/resume button provides a persistent pause. Reduced-motion preferences disable automatic panning and transitions. Shadow DOM isolates styles; resize observation keeps all three windows aligned. Removing the element cleans up event listeners and observers.

Customize on the element or an ancestor stylesheet:

```css
panorama-gallery {
  --gallery-gap: 12px;
  --gallery-height: clamp(230px, 45vw, 480px);
}
```

The Vaynotes demo uses five locally saved slices from DUST's “Purr-fect Alignment” post:
https://x.com/Dustfinger2077/status/2134261252553949562
The homepage credits and links to the artist. These are reference assets, not bundled with a reuse license; replace them with your own or licensed artwork for other sites.

Add the `minimal` attribute to hide the control bar (as on Vaynotes). The gallery remains draggable and focusable: Left/Right pan, Home/End jump to the ends, and Space toggles automatic panning. Focus also pauses motion.


The homepage strip contains 19 slices in four ordered groups:

1. Purr-fect Alignment — DUST (five slices), original reference above.
2. The Neverending Story — ruaidhri, shared by soli (four artwork slices; the separate review card is omitted): https://x.com/solisolsoli/status/2134506581480136765
3. Dragon Wednesday — DUST (five slices): https://x.com/Dustfinger2077/status/2135712948173910152
4. Jingle Paws — DUST (five slices): https://x.com/Dustfinger2077/status/2136076250175185171

All slices remain in original left-to-right order and scale proportionally to the shared strip height. Source links appear below the gallery. These additional reference assets have no reuse license established here.
