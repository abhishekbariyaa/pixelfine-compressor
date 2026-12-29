# Design system

A reusable dark interface system derived from Smallphoto. Use it for focused tools where the work itself should take visual priority. The values below describe the current interface. Adapt product-specific behavior and layout to the needs of each project.

## Principles

- Keep the canvas near black and use a small number of neutral surfaces to establish hierarchy.
- Let content, especially images and results, carry visual interest.
- Make the primary action and most useful result immediately visible.
- Prefer compact controls, filled icons, and spacing over decorative borders or shadows.
- Use color for meaning. Green communicates savings, and the quality control moves from red to green as quality increases.
- Use medium or stronger text for interface labels. Avoid delicate type and dim text that is difficult to read.

## Color tokens

| Role | Value | Usage |
| --- | --- | --- |
| Canvas | #0d0d0d | Page background |
| Subtle canvas | #131313 | Upload area |
| Surface | #161616 | Settings panels |
| Preview surface | #181818 | Image backdrop |
| Control | #1c1c1c | Secondary actions |
| Control selected | #242424 | Active segmented control |
| Control hover | #292929 | Hover feedback |
| Text | #f1f1f1 | Titles and main content |
| Secondary text | #a3a3a3 | Supporting information |
| Label | #bdbdbd | Field labels |
| Primary action | #f0f0f0 | Main button and selected format |
| On primary | #101010 | Text on light controls |
| Success | #a5dfb7 | Positive results |
| Focus | #d4d4d4 | Keyboard focus indicator |
| Divider | #292929 | Separators where necessary |
| Danger | hsl(0 65% 48%) | Destructive actions |

Use a subtle white 14% stroke around images when their edges blend into the canvas. Ordinary panels and controls have no visible border by default. Keep focus indicators visible even when borders are removed.

## Portable tokens

Copy these custom properties into a global stylesheet. The names are independent of any framework.

~~~css
:root {
  color-scheme: dark;
  --color-canvas: #0d0d0d;
  --color-canvas-subtle: #131313;
  --color-surface: #161616;
  --color-preview: #181818;
  --color-control: #1c1c1c;
  --color-selected: #242424;
  --color-hover: #292929;
  --color-text: #f1f1f1;
  --color-text-secondary: #a3a3a3;
  --color-label: #bdbdbd;
  --color-primary: #f0f0f0;
  --color-on-primary: #101010;
  --color-success: #a5dfb7;
  --color-focus: #d4d4d4;
  --color-divider: #292929;
  --color-danger: hsl(0 65% 48%);
  --image-stroke: rgb(255 255 255 / .14);
  --font-ui: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --radius-sm: 8px;
  --radius-control: 10px;
  --radius-panel: 16px;
  --radius-feature: 18px;
  --ease-out: cubic-bezier(.23, 1, .32, 1);
  --duration: 160ms;
}
~~~

## Typography

Use the system sans-serif stack for familiar, fast rendering. The interface uses slightly tight tracking. Treat the values as starting points when adapting to another font.

| Style | Size | Weight | Tracking |
| --- | --- | --- | --- |
| Page title | clamp(30px, 4vw, 42px) | 680 | -0.06em |
| Brand | 21px | 680 | -0.055em |
| Section title | 17px | 620 | -0.035em |
| Feature heading | 22px | 650 | -0.045em |
| Key result | 23px | 650 | -0.06em |
| Body | 15px | 500 | -0.015em |
| Control and label | 14px | 600–650 | inherit |
| Numeric value | 16px | 700 | tabular numerals |
| Supporting label | 12–13px | 600 | inherit |

Body line height is 1.5 and titles use approximately 1.15–1.3. Prefer weights of 500 or higher for interface text. Use a clear size or weight difference for hierarchy before reducing contrast. Variable fonts can approximate the intermediate weights with 600 and 700 fallbacks.

## Layout and spacing

The main shell is centered with a maximum width of 1200px and 32px side gutters. The header is 64px tall. Main content begins 30px below it and has 48px bottom padding. Use a compact horizontal toolbar for actions, key results and view controls.

Panels use approximately 20px inner padding and 16px corners. The workspace uses a 1.8:1 preview-to-sidebar column ratio with a 20px gap and a minimum sidebar width of 260px. Align both columns to the top. Stack them at 760px and below. Use 8–12px for related controls and 16–24px between distinct groups.

At 700px and below, use 16px side gutters, a 58px header, 18px main top padding and a single-column settings layout. Reduce panel padding to 15px and use a 10px gap. Let toolbars wrap and let segmented controls fill the available width. At 390px and below, reduce brand size to 18px if needed. Preserve readable text and avoid horizontal page overflow.

~~~css
body {
  margin: 0;
  background: var(--color-canvas);
  color: var(--color-text);
  font: 500 15px/1.5 var(--font-ui);
  letter-spacing: -.015em;
}
* { box-sizing: border-box; }
.shell {
  width: min(960px, calc(100% - 64px));
  margin-inline: auto;
}
.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  align-items: start;
  gap: 14px;
}
.panel {
  min-width: 0;
  padding: 19px;
  background: var(--color-surface);
  border-radius: var(--radius-panel);
}
@media (max-width: 700px) {
  .shell { width: calc(100% - 32px); }
  .settings-grid { grid-template-columns: 1fr; gap: 10px; }
  .panel { padding: 15px; }
}
~~~

## Components

### Header

Place a simple filled brand mark and wordmark on the left. Put task actions on the right with an 8px gap. Use a 32px mark and a 9px gap to the wordmark. Keep the header on the page canvas without a divider unless separation is needed.

### Buttons

| Variant | Appearance | Use |
| --- | --- | --- |
| Primary | Light fill, dark text, 10px radius, 32px minimum height | Main action |
| Quiet | Dark fill, light text, 9px radius, 28px minimum height | Secondary actions |
| Text | Transparent fill, muted text | Low-priority actions |
| Selected | Light fill for format choices, dark text | Persistent choice |

Primary buttons use approximately 9px horizontal padding and quiet buttons approximately 7px. Use 600 weight and an 8px icon gap. Include the output format in the download label when it matters, such as “Download WebP”. Compact visual dimensions are appropriate for the desktop reference. Increase interactive target size or add non-overlapping hit areas for touch, ideally at least 44px.

Hover feedback is subtle. Apply hover styles only on devices that support hover. A pressed primary button can scale to .97 briefly. Disabled buttons should be visibly muted and unavailable.

~~~css
button, input, select { font: inherit; }
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: var(--radius-control);
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--duration) var(--ease-out),
    color var(--duration) var(--ease-out),
    transform var(--duration) var(--ease-out);
}
.button-primary {
  min-height: 32px;
  padding: 0 9px;
  background: var(--color-primary);
  color: var(--color-on-primary);
}
.button-quiet {
  min-height: 28px;
  padding: 0 7px;
  background: var(--color-control);
  color: var(--color-text);
}
button:focus-visible, input:focus-visible,
select:focus-visible, a:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 3px;
}
button:disabled { opacity: .5; cursor: not-allowed; }
@media (hover: hover) and (pointer: fine) {
  .button-primary:hover:not(:disabled) { background: #d5d5d5; }
  .button-quiet:hover:not(:disabled) { background: var(--color-hover); }
}
.button:active:not(:disabled) { transform: scale(.97); }
~~~

### Icons

Use consistent filled SVG icons, generally 16–20px, with currentColor for the fill. Use a recognizable silhouette and avoid decorative outlines around icons. Pair icons with text for important actions. Give icon-only buttons an accessible name and expose their selected state when applicable.

### Upload area

Use a borderless surface with an 18px radius and centered content. The desktop minimum height is 340px and the mobile minimum is 280px. Place a 48px icon tile above the heading, followed by a brief instruction, a primary action and supported formats. Change the surface to #242424 during a valid drag. Always provide a file picker as an alternative to dragging.

### Preview and results

Place the comparison control and magnifier above the image in the left column. Keep settings, the savings percentage, original and compressed sizes, and the download action together in the right sidebar. Highlight positive savings with the success color. Keep original and compressed file sizes visible in the segmented comparison control. On narrow screens, move the comparison control onto its own full-width row.

Preserve the image aspect ratio and constrain its height to the available viewport. Use a dark preview backdrop, a 16px radius and a subtle 1px white stroke at 14% opacity. On mobile use a 12px radius. Place the filename below the preview, truncate long names visually and provide a remove action.

For a magnifier, use a clearly labeled toggle with a persistent active state. When enabled, show a circular lens over the image and magnify the currently selected version. Support pointer, touch and keyboard interaction, and keep the lens within the preview bounds. Provide visible keyboard focus and allow the user to turn the feature off.

### Segmented controls and format choices

Use a #151515 container with 5px padding, 12px radius and 3px gaps. Each segment has 8px by 12px padding, 9px radius and 600 weight. The active segment uses #242424 and brighter text. Secondary values use #a0a0a0. For independent format choices, use equal-width buttons with #1b1b1b backgrounds, 38px minimum height and a light selected fill. Expose selection with aria-pressed or an appropriate radio group.

### Settings panels

Use a #161616 background, 16px radius and 19px padding. Place a small filled icon beside the section title. Field labels use 14px text at weight 600. Separate groups by spacing. Use a dark select with 8px by 12px padding and no border when a dropdown is needed. Hide controls that do not apply to the current workflow.

### Quality slider

Show the numeric value beside the heading using tabular numerals. Use a 6px track, a 16px circular thumb and at least a 24px input height. The filled track and thumb change from red at low quality to green at high quality. The remaining track is #383838. Place medium-weight endpoint labels below the track.

The current quality scale runs from 10 to 100. Compute the color from the normalized value using a hue from 0 to 125 degrees with 65% saturation and 58% lightness. Use a native range input for keyboard support and expose the current value to assistive technology. Disable or hide quality adjustment for lossless formats when it has no effect.

### Lists and status

For multiple items, use compact selectable chips with 30px thumbnails and a darker selected surface. Allow horizontal scrolling within the list and keep text truncated. Use a small status surface for processing feedback and announce meaningful changes through a polite live region. Show actionable errors near the affected control.

## Interaction and motion

Use 160ms transitions with the shared ease-out curve for color and subtle press feedback. Avoid decorative movement, large scaling and animated layout shifts. Show clear focus, selected, disabled, hover and loading states. Respect reduced-motion preferences.

~~~css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}
~~~

## Accessibility and quality checks

- Verify text contrast against the actual surface, including muted labels. Increase brightness if needed.
- Use semantic buttons, labeled inputs and native controls where practical.
- Keep keyboard focus visible and preserve logical tab order.
- Never communicate selection or errors through color alone.
- Check keyboard, touch, zoom and reduced-motion behavior.
- Test narrow screens, long filenames, very tall images, empty states, errors and multiple items.
- Keep essential results and the primary action easy to find at common viewport sizes.
- Verify that displayed output format, size and download behavior agree.

## Applying the system elsewhere

Start with the tokens, typography and shell. Build a small set of buttons, panels, fields and selection controls before designing individual screens. Retain the neutral palette and reserve semantic colors for meaningful feedback. Adapt the 960px shell, breakpoints and compact control sizes to the product and input devices. The upload, compression, comparison and magnifier patterns are optional features for tools that need them.
