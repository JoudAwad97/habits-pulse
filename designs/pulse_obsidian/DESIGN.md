# Design System Strategy: The Elevated Ritual

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Digital Sanctuary."** 

Standard habit trackers often feel like demanding spreadsheets—cluttered, rigid, and anxiety-inducing. This system rejects that utility-first coldness in favor of an editorial, high-end experience. We treat habit tracking not as a chore, but as a premium ritual. 

To break the "template" look, we leverage **Intentional Asymmetry** and **Massive Negative Space**. White space is not "empty"—it is a premium feature that provides the user with cognitive breathing room. By utilizing dramatic type scales (Display-LG vs. Label-SM) and overlapping "glass" layers, we create a sense of depth that feels architectural rather than flat.

---

## 2. Colors & Tonal Depth
Our palette moves beyond simple hex codes to a functional hierarchy that defines "place" through light and shadow.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders to define sections. Boundaries must be created through background color shifts. 
*   Example: Use `surface-container-low` for a card sitting on a `surface` background. 
*   Why: Lines create visual noise; tonal shifts create "atmosphere."

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of fine paper. 
*   **Base:** `surface` (#fcf8ff)
*   **Secondary Content Area:** `surface-container-low` (#f5f2ff)
*   **Primary Interactive Cards:** `surface-container-lowest` (#ffffff) to provide a "pop" of clean white.
*   **Floating Elements:** Use `surface-bright` with 80% opacity and a 20px backdrop-blur to create a "Glassmorphism" effect for navigation bars or modals.

### Signature Textures
Main Call-to-Actions (CTAs) should not be flat. Use a linear gradient from `primary` (#5341cd) to `primary-container` (#6c5ce7) at a 135-degree angle. This adds a "jewel-like" quality to the interaction points.

---

## 3. Typography: Editorial Authority
We use a dual-font strategy to balance modern utility with sophisticated character.

*   **Display & Headlines (Manrope):** Use Manrope for all headers. It provides a geometric, high-end "Architectural" feel. Use `display-lg` (3.5rem) for streak numbers to make progress feel monumental.
*   **Body & Labels (Inter/System):** Use Inter for functional text. It is designed for legibility at small sizes.
*   **The Streak Rule:** All habit counts and "streak" numbers must use **Tabular Opentype features** and **Bold weight**. This ensures that as numbers grow, the layout remains stable and authoritative.

---

## 4. Elevation & Depth: The Layering Principle
We convey importance through "Tonal Layering" rather than structural lines.

*   **Ambient Shadows:** If an element must "float" (like a FAB or a high-priority modal), use a shadow with a 40px blur and only 6% opacity. The shadow color must be a tint of `primary` or `on-surface`, never pure black.
*   **The Ghost Border Fallback:** If accessibility requires a container definition in low-contrast environments, use a "Ghost Border": `outline-variant` at 15% opacity. 
*   **Motion as Depth:** Use "Spring" physics (Stiffness: 300, Damping: 20) for all transitions. When a card is pressed, it shouldn't just change color; it should physically depress into the "paper" stack.

---

## 5. Components

### Cards & Habit Items
*   **Style:** No borders. Use `xl` (1.5rem) corner radius.
*   **Layout:** Forbid divider lines between list items. Use `spacing-6` (2rem) of vertical white space to separate habits.
*   **The "Check-in" Moment:** Upon completion, the card should scale slightly (1.02x) while the `tertiary-container` (#00825c) bleeds in from the center of the touchpoint.

### Buttons (The Ritual Triggers)
*   **Primary:** Gradient fill (`primary` to `primary-container`), `full` (9999px) roundedness, and `label-md` uppercase text with 0.05em tracking.
*   **Secondary:** `surface-container-high` background with `on-surface` text. No border.

### Input Fields
*   **Style:** Minimalist. No bounding box. A simple `outline-variant` bottom-weighted line (2px) that transforms into a `primary` glow upon focus.
*   **Helper Text:** Always use `label-sm` in `on-surface-variant` to keep the UI clean.

### Progress Visualizers
*   Instead of standard bars, use thick (8px) strokes with `tertiary` (#006647) for "Success" states. Use `surface-container-highest` for the empty track to maintain a soft, integrated look.

---

## 6. Do's and Don'ts

### Do
*   **Do** use `spacing-16` or `spacing-20` for top-level page margins. Give the content room to "breathe."
*   **Do** use Manrope for large numeric data (Streaks).
*   **Do** use backdrop-blur on all sticky headers to maintain the "Glass" depth.

### Don't
*   **Don't** use `#000000` for text. Use `on-surface` (#1a1a2e) to keep the contrast sophisticated, not harsh.
*   **Don't** use 1px dividers to separate list items. Use white space.
*   **Don't** use standard "Ease-in-out" animations. Always use Spring physics for a "Not Boring" tactile feel.
*   **Don't** use sharp corners. Everything interactive must have at least `md` (0.75rem) or `xl` (1.5rem) rounding.