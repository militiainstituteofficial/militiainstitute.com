# Design System: Militia, mobile technician institute and service centre

## 1. Visual Theme & Atmosphers 
A bright, clinical workbench: clean slate-white surfaces, one confident service blue, and real lab photography doing the emotional work. It should feel like a well-lit repair lab, precise and trustworthy, not a template.
- **Density 4, "Daily App Balanced":** generous air around headlines, tighter rhythm inside cards.
- **Variance 6, "Offset Asymmetric":**
  - Left-aligned section headers with the supporting copy offset to the right.
  - A bento grid for student outcomes.
  - A featured navy testimonial that breaks the row.
- **Motion 6, "Fluid CSS":**
  - Masked headline rises, clip-path photo reveals, counters that tick up once.
  - Calm perpetual micro-loops on live elements (the admissions dot and the WhatsApp ring).
  - Nothing cinematic, nothing 3D, nothing playful.

## 2. Color Palette & Roles
- **Lab White** (#F7F9FC): section canvas and alternating bands.
- **Pure Surface** (#FFFFFF): cards, nav and popups.
- **Slate Ink** (#0F172A): headlines and primary text. Never pure black.
- **Body Slate** (#475569): paragraphs and secondary text.
- **Muted Slate** (#94A3B8): metadata, placeholders, timestamps. Use only at 14px or above, and never for essential text.
- **Whisper Border** (#E2E8F0): 1px card outlines and dividers.
- **Service Blue** (#0A7AC1, nudged from #0A7CC4 so white text on it passes 4.5:1): the single accent, for primary CTAs, links, key numbers and focus rings.
- **Service Blue Deep** (#08629C): hover and pressed states for blue, and text on blue tints.
- **Blue Mist** (#EAF4FB): icon tiles, chips, stat panels.
- **Workshop Navy** (#0B1F3A): deliberate dark moments only (the brands card, the featured testimonial, the enquiry panel, scrims). Also tints every shadow: rgba(11,31,58,.06–.16).
- **Error Red** (#B42318 on #FEF3F2): form errors, the required-field asterisk and destructive confirm buttons (Delete) only. Never decorative, never an accent. Always with an icon and words, never colour alone. Deletes always confirm in a popup (`ui/ConfirmDelete`, native `<dialog>`), never `window.confirm`.
- **Star Amber** (#F59E0B): rating stars only. It is not an accent.

Rules: one accent; one cool slate family with no warm greys; no gradients on text; no neon or outer glows.

## 3. Typography Rules
- **Display:** Outfit 700. Hero 68/72 with -2px tracking, scaling with clamp(2.5rem, 5vw + 1rem, 4.25rem). Weight and colour (blue key words) carry hierarchy, not size alone.
- **Headings:** Outfit 700, 44/50 at -1.2px (H2). Outfit 600, 20/26 (H3).
- **Body:** Outfit 400, 18/29 lead and 16/26 body, 65ch maximum, in Body Slate.
- **Labels:** Outfit 600, 13px, +1.5px tracking, uppercase. Only for badges that sit on photos and cards (Training, Placement, New batch); never for sentences. Eyebrows or kickers above headings are banned: the heading stands alone.
- **Numbers:** `font-variant-numeric: tabular-nums` on stats, counters and phone numbers.
- **Case:** sentence case on every heading and button ("Explore courses", not "Explore Courses").
- **Banned:** Inter, system-default stacks, generic serifs.

## 4. Component Stylings
- **Primary button:** Service Blue fill, white 16/600 text, 12px radius, 52px tall (minimum 44px tap target).
  - Hover: deepens to Service Blue Deep, and the arrow slides 4px.
  - Active: scale .98.
  - Focus: 2px Service Blue ring at 3px offset.
  - No glow; the shadow is a navy tint only.
- **Secondary action:** a text link with an icon, for example WhatsApp. The underline draws from the left on hover. Use one primary button per view, not a filled/ghost pair.
- **Cards:** white, 1px Whisper Border, 20px radius, navy-tinted diffuse shadow.
  - Hover: lift 4px, the shadow deepens, and the inner image scales 1.04.
  - Use cards only where elevation means "selectable".
- **Chips:** 6px radius, Blue Mist fill with Service Blue Deep text. No pills.
- **Icon tiles:** 48px, 12px radius, Blue Mist, with a 24px line icon at a 1.75 stroke in Service Blue. No emoji.
- **Avatars:** 44px rounded squares (10px radius) with initials. No circles.
- **Popup:** 880×500 split card at 20px radius, with a navy 55% backdrop. It scales from .96 to 1 and fades in over 320ms. It traps focus and closes on Esc.
- **Toast:** a 376px white card in the bottom-right, 32px from the edges. It slides in, pauses its auto-hide while hovered, and has a close ×.
- **Loading:** skeleton blocks shaped like the content, never spinners. Images fade in once decoded.

## 5. Layout Principles
- **Container:** 1200px maximum, centred, with clamp(1.5rem, 8vw, 7.5rem) side gutters.
- **Section spacing:** clamp(4rem, 9vw, 7.5rem) on top and slightly more below (optical).
- **Hero:** split-screen asymmetric (text on the left about 50%, photo collage on the right). Never centred.
  - The headline carries one inline photo chip at type height (a rounded 1.1em × 2.2em lab photo) between "Mobile" and "Technician". It is visual punctuation, never overlapping text.
  - On mobile the chip stacks below the headline.
- **Grids:** CSS Grid only.
  - Student success is a bento: a featured 1:1 photo tile with a stats panel and two 4:3 story cards.
  - Testimonials must scale to any number of entries (more than 3 are coming).
    - Layout: an asymmetric split. On the left is one featured navy card; on the right is a horizontal scroll-snap rail of light cards. On desktop the rail shows 2 cards with the 3rd peeking in.
    - Controls: previous/next buttons (44px rounded squares) and a thin progress bar. The rail also scrolls by drag, trackpad and keyboard.
    - No dots and no auto-advance.
    - Every testimonial is a plain `<li>` in one list, so adding one means copying a list item.
    - The first item marked `data-featured` renders as the navy card.
    - Under 768px the featured card stacks on top and the rail becomes a full-bleed swipe row.
- **No overlap:** nothing stacks on text. Floating chips sit only on photos.
- **Responsive:**
  - Below 768px, every grid becomes a single column.
  - Touch targets are 44px or larger.
  - There is no horizontal scroll at any width.
  - Full-height areas use min-height: 100dvh.

## 6. Motion & Interaction
- **Easing:**
  - Spring feel. Reveals use cubic-bezier(.16,1,.3,1).
  - Interactive elements use a spring-approximating `linear()` curve, with cubic-bezier(.34,1.3,.64,1) as a fallback.
  - No linear easing except marquees.
- **Choreography:**
  - Headline lines rise from masked baselines with an 80ms stagger.
  - Photos reveal through a clip-path with a 1.12→1 scale and a 120ms stagger.
  - Grid cards cascade at 70ms with a short fade and a 16px rise. Section leads and dark panels fade only. Only H2s get the line reveal; images get the clip reveal.
  - The hero intro is the one authored moment; section reveals stay quieter than it.
  - Nothing mounts all at once.
- **Perpetual micro-loops (calm):**
  - The "Admissions open" dot breathes on a 2.4s cycle.
  - The WhatsApp ring pulses once every 7s.
  - The "Training + Service" chip floats ±4px on a 6s cycle.
  - The brand marquee loops and slows on hover.
  - The primary "Apply now" button gets a soft shimmer sweep every 8s.
- **Response:** magnetic primary CTAs (6px, fine pointers only), drawn underlines, a smart-hide nav, and counters that run once.
- **Performance:** animate only transform, opacity and clip-path. Use IntersectionObserver, no scroll handlers doing layout.
- **Accessibility:** with prefers-reduced-motion, every element renders in its final state and all loops stop.

## 7. Anti-Patterns (Banned)
- **Visual:**
  - No emoji.
  - No Inter.
  - No pure black.
  - No neon glows or purple/blue AI gradients.
  - No second accent colour: amber is for stars only.
  - No pill badges.
  - No circular avatars.
  - No custom cursors.
- **Layout:**
  - No centred hero.
  - No equal three-column card rows.
  - No overlapping text.
  - No filled-plus-ghost button pairs.
  - No eyebrows or kickers above headings (craft-floor ban). Uppercase labels are for badges only.
  - No "Scroll to explore" text or bouncing chevrons.
- **Copy:**
  - No exclamation marks.
  - No "Elevate", "Seamless" or "Unleash".
  - No Title Case headings.
  - No invented facts: unknown values stay in [brackets] until the client confirms them.
- **Links:** no dead `#` links. Every link goes to a real anchor or page.
