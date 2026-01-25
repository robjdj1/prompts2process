# Raccoon Rocket Lab - Asset Inventory

## Generated Assets

All assets generated using **nano banana pro** (Gemini 3 Pro Image) with character consistency maintained across raccoon sprites.

### Raccoon Character Sprites

**Location:** `apps/client/public/assets/raccoon/`

**Art Style:** Point-and-click adventure game (Pajama Sam/Putt-Putt aesthetic)

**Character:** Raccoon engineer in blue uniform with headset at mission control console

| File | State | Usage | Description |
|------|-------|-------|-------------|
| `idle.jpeg` | Idle | Default state, no flight in progress | Raccoon checking instruments, professional at work |
| `anticipation.jpeg` | Anticipating | Countdown in progress | Leaning forward excitedly, ready for launch |
| `celebration.jpeg` | Celebrating | Successful launch/landing | Arms raised in celebration, happy expression |
| `concern.jpeg` | Concerned | Failed launch/crash | Hand to face, worried expression, screen shows "LAUNCH FAILED" |
| `error.jpeg` | Error | System error/unexpected state | Deadpan/unimpressed expression, blank screens |

**Dimensions:** ~700x400px per sprite (includes console background)

**Format:** JPEG (converted from original PNG generation)

**Character Consistency:** ✅ Excellent - same design, uniform, headset, and console across all sprites

### Background Assets

**Location:** `apps/client/public/assets/backgrounds/`

| File | Usage | Description |
|------|-------|-------------|
| `mission-control.jpeg` | Mission control environment background | Full room view with observation window, control console, props (bulletin board, fire extinguisher, clock, coffee mug, swivel chair) |

**Dimensions:** ~700x400px

**Format:** JPEG

**Key Features:**
- Large observation window showing sky, clouds, distant launch pad
- Control console with monitors showing "STANDBY" and "00:00"
- Whimsical adventure game aesthetic
- Warm, inviting lighting

## File Format Notes

**Current:** JPEG format (compression artifacts, no transparency)

**Recommended for future:** Convert to PNG for:
- Better quality (lossless compression)
- Transparency support (alpha channel)
- Smaller file size for sprite sheets

**Conversion command (if needed):**
```bash
for file in *.jpeg; do
  convert "$file" "${file%.jpeg}.png"
done
```

## Usage in Code

Assets are loaded from public folder using relative paths:

```tsx
// Raccoon sprites
const raccoonSprites = {
  idle: '/assets/raccoon/idle.jpeg',
  anticipation: '/assets/raccoon/anticipation.jpeg',
  celebration: '/assets/raccoon/celebration.jpeg',
  concern: '/assets/raccoon/concern.jpeg',
  error: '/assets/raccoon/error.jpeg',
};

// Background
const background = '/assets/backgrounds/mission-control.jpeg';
```

## Attribution

All images generated using Google DeepMind's Gemini 3 Pro Image model (nano banana pro) with SynthID watermarking for AI-generated content identification.

**Generation Date:** 2026-01-25

**Prompt Engineering:** Hyper-specific JSON-structured prompts for consistent character design and aesthetic matching.
