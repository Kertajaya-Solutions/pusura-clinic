# Design system: Klinik Pusura

Idea: **giliran**, your turn. Each screen has one main object; the rest is quieter. Calm, exact, clinical.
On the website the object is the next free time. In the ERP it is the patient in front of you.

## Where values live
- `src/app/theme.css`: every colour and the font. Change `--font-body` to change the font.
- Font: Atkinson Hyperlegible Next, variable 200 to 800, approved by the owner on 2026-12-25. File and licence (SIL OFL 1.1) are in `src/app/fonts/`, from the Google Fonts repository (`ofl/atkinsonhyperlegiblenext`). Loaded in `layout.tsx` with `next/font/local`, so it is served locally. `font-display: optional`: no swap and no layout shift; a first visit on a very slow link keeps the fallback face.
- No clinic photos yet. The home page must stand without one: no stock photo, no empty photo space.
- `src/app/tokens.css`: type scale, 4 px spacing, two radii, control heights, motion.
- `src/app/base.css`: element defaults. `src/app/globals.css`: components and screens.

## Rules
- Brand blue `#004CAB` in solid areas: main action, current selection, links, website header and hero. No gradients.
- Green, amber, red mean status only. Status is one mark: icon and words, no pill.
- Website only (owner review, 2026-12-25): the four logo colours are surfaces (`.tone-blue`, `-green`, `-orange`, `-pink`). Blue carries white text, the others dark text. Never in the ERP, never on a medicine or its page, and they carry no status meaning.
- Each inner page has its own layout: Blog is a magazine, Promo three columns, Prosedur layanan an IGD band then steps across, Tentang a large year beside the picture, Toko obat a catalogue with a basket, Lowongan openings beside the form.
- Type: 14, 16, 19, 23, 28 px; website display is fluid. Tabular numerals for times, NIK, doses, amounts.
- Radius: 6 px controls, 12 px panels. No card in a card. Space and hairlines before boxes.
- Controls: 48 px on the website, 44 px in the ERP. One filled button per screen.
- Motion: press scale 0.97 (160 ms, pointer only); a tint that fades in for things arriving from another tab (240 ms). Nothing on load.

## Never
Eyebrow, tracked capitals, middle-dot strings, side stripes, icon tiles, equal card grids (except the three Promo packages, asked for by the owner), drawn buildings, invented numbers or claims.

## Staff screens and LMS (Part F, 2026-12-27)
- **One header** for ERP and LMS: white (warm in the LMS), the logo on its blue chip, the current screen on a soft blue.
- **ERP:** a calm tool. White surface, space and hairlines, one tint for the toolbar, one main figure or object per screen. No Sura, no logo-colour surfaces, no cream page.
- **LMS:** a friendly place to learn. Warm page, soft shapes, a reading column, text 16 px or more. The certificate is a printed document: square double frame, no soft corners.
- **Pendaftaran:** the bookings and the queue are the page; finding a patient, payer and "Masukkan antrean" are one tinted panel beside them.
- **Apotek:** online orders first, then the prescription in hand (tinted blue while being prepared). Low stock is named at the top and listed on red; normal stock is quiet.
- **Charts:** revenue per unit is sorted horizontal bars in one blue (compare amounts, names stay readable). Payer share is one stacked bar (parts of a whole) in three steps of blue, each with name, percent and count.

## Status
Built: shell, Beranda, Dokter (Part C), public website (Part E), Manajemen and LMS (Part F step 1), Pendaftaran, Apotek and Dokter (step 2).

## Mascot: Sura, the little shark
Chosen by the owner on 2026-12-25 (direction 1). Shapes and poses (greet, point, cheer, wait) live in `src/lib/sura.ts`; the component is `src/app/sura.tsx`. The cross on the belly is cut from the logo file, not redrawn, and is left out in one colour and at 32 px.

- **Where, at most once per screen:** beside the booking steps and on the finished booking; at the start of Prosedur layanan; empty cart, no search result, no job opening; beside the children's care picture on Beranda, with "Berani periksa."
- **Never:** IGD, allergy warnings, rejected prescriptions, medicine products or their pages, Promo, any ERP screen, LMS lessons or quiz. One exception since 2026-12-27 (Part F): once on the finished certificate screen, still, not on the printed page.
- **Voice:** short, warm, practical. No medical advice, no promise about results, no baby talk.
- **Motion:** only the celebration, once, 240 ms. With reduced motion it only fades in, without scaling. Decorative, so hidden from screen readers.
- Hallmark gate 80 (no drawn characters) is waived for Sura only, at the owner's request.

## The public website: a clinic you like coming to (Part E, chosen 2026-12-26)
This replaces "calm, exact, clinical" and "the next free time is the main object" **for the website only**. The ERP and LMS keep them. Where the rules above speak of a blue hero, blue header or logo-colour blocks, this section wins.
- **Idea:** a parent, a child or an older person feels welcome in five seconds. Booking is easy to find but is not the first thing said.
- **Surfaces:** warm off-white page, soft tints of the four logo colours, sand footer, soft wave edges between home page sections. Large radii, soft or no lines. Blue is for actions, small areas and the chip behind the white logo.
- **Text:** 16 px or more. Only the demo bar is smaller.
- **Beranda order:** welcome with Sura and the baby photo as one picture, three doors (periksa, anak, gawat darurat), a child's first visit in four steps, booking, help links, branches, reading.
- **Sura:** large on Beranda, and in the visit steps. Never two large ones on screen: the welcome one fades when the visit one scrolls in. All "Never" rules above stay.
- **IGD:** always the strong red, and no Sura.
- **Motion:** the welcome Sura floats gently. Nothing else moves by itself. None with reduced motion.
- Gate 80 is waived for Sura and the waves.
