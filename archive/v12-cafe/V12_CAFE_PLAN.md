# V12 CARFÉ — Website Implementation Plan & Architecture

> **Brand Motto**: *Good Coffee • Great Cars • Better People*  
> **Brand Identity**: *Legendary Flavours • Same Energy*  
> **Flagship Location**: *174 Westgate, Bradford, BD1 2RN, UK*

---

## 1. Executive Summary & Core Objectives

The primary objective of the **V12 Carfé** static website is to serve as an authoritative, high-converting digital platform designed to:
1. **Drive Franchise Sales**: Act as a flagship sales tool to attract and qualify prospective franchise partners across the UK and internationally.
2. **Showcase Bradford Supercar Culture & Supercar Sales**: Position V12 Carfé as the epicentre of Bradford's world-renowned supercar scene, featuring supercar sales information, acquisitions, and community automotive events.
3. **Power 3 Distinct Retail Verticals**:
   - **Cars & Diecast Models**: Full-scale supercar showcase/sales info + a collector-grade diecast model showroom (1:18, 1:24, 1:64 scale).
   - **Specialty Coffee & Beverages**: High-octane espresso, artisanal Karak Chai, Iced Matcha creations, thick Shakes, and Mocktails.
   - **Artisanal Desserts**: 104 menu items spanning Waffle Balls, Warm Brownies, Sundaes, Cheesecakes, the Kunafa Range, 4-Layer Matilda Cakes, and Pitstop Specials (headings only, as requested).
4. **Implement "V12 Telemetry" (Speed-to-Food Matching)**: An interactive feature mapping vehicle speeds and RPM modes directly to menu categories.
5. **Deliver Multi-Layer Parallax & Motorsport Aesthetics**: A luxury automotive aesthetic with 60fps parallax scrolling without bloat.

---

## 2. Brand Identity & Color Specification

### Official Color Tokens (From Brand Sheet)
- `--v12-teal-primary`: `#0D4E52` — **Deep Teal** (Main brand background, luxury vehicle framing, hero overlays)
- `--v12-teal-dark`: `#08363A` — Deep shadow, sticky navigation background, card bases
- `--v12-teal-border`: `#1A6468` — Card borders, subtle divider lines, spec grid outlines
- `--v12-orange-accent`: `#F26A21` — **Accent Orange** (Tachometer redline needle, primary CTA buttons like *Show an Interest*, *Franchise Enquiry*, speed badges)
- `--v12-stone-cream`: `#E7D8C8` — **Stone Cream** (Warm tactile card surfaces, Diecast showcase background, story/financial callouts)
- `--v12-charcoal-black`: `#121212` — **Charcoal Black** (Chassis frames, high-contrast typography on cream backgrounds, dark mode structure)
- `--v12-ivory-white`: `#F6F1E8` — **Soft Ivory White** (Primary text on dark surfaces, clean hero headings)
- `--v12-metal-silver`: `#B9BDC2` — **Brushed Metal Silver** (Metallic badges, gauge bezels, spec labels e.g. `1:18 SCALE`, `V12 TWIN-TURBO`)

### Logo Assets & Usage Rules (From Attached PDF)
- **Logo 1 (Page 1 of PDF)**: Full wordmark `V12 CARFE — CAFÉ & DESSERTS` with custom apex triangle in `A`. Used in main navigation header and footer.
- **Logos 2 & 3 (Pages 2 & 3 of PDF)**: `V12` Tachometer Emblem with speedometer/RPM dial tick marks and bottom apex triangle. Used as sticky navbar emblem, interactive telemetry rev counter, and section dividers.
- **Logo 4 (Page 4 of PDF)**: **EXCLUDED**. (Plain logo without dial ticks will not be used).

---

## 3. Structural Analysis: Reference Site (`cheatdazedesserts.com`) vs. V12 Carfé

| Feature | Reference Site (`cheatdazedesserts.com`) | V12 Carfé Implementation |
| :--- | :--- | :--- |
| **Tech Stack** | WordPress 6.9, LiteSpeed, jQuery, Slick Carousel | Pure Static HTML5, Modern CSS3 (Grid/Flexbox), Vanilla JS (Fast, Zero Bloat) |
| **Visual Identity** | Red/White fast-food dessert parlor | Deep Teal/Orange/Metal luxury supercar showroom & lounge |
| **Franchise Focus** | Subpage with standard narrative & forms | Core homepage pillar + dedicated section with full ROI and 10-point qualification form |
| **Bradford Focus** | Single store listing in location list | Flagship automotive culture hub (174 Westgate, BD1 2RN), supercar sales info & car meets |
| **Retail Verticals** | Desserts & shakes only | **3 Verticals**: 1) Cars & Diecast Models, 2) Coffee & Beverages, 3) Artisanal Desserts |
| **Work With Us** | External redirect to Google Forms | **"Work With Us — Show an Interest"** integrated multi-track intake system |
| **Menu Presentation** | Image slider of static PDF screens | Clean interactive category filter showing all 104 menu item headings with dual car-theme badges |
| **Visual Effects** | Flat 2D layout, standard carousel sliders | **Multi-layer scroll parallax**, revving tachometer needle, dynamic speed filter |

---

## 4. Website Section Architecture

```
[ Top Utility Bar ] -> 174 Westgate, Bradford | Direct Contact | Socials
[ Sticky Header ] -> Logo 1 + Logo 2/3 Tachometer Emblem | Nav Links | 'Show an Interest' CTA
        │
[ 1. Hero Section with Parallax ]
    - Supercar imagery with multi-layer depth scroll
    - Bold Hook: "Good Coffee • Great Cars • Better People"
    - Animated Tachometer rev counter & "Franchise / Invest" CTA
        │
[ 2. Bradford Supercar Hub & Sales Showcase ]
    - Flagship automotive culture hub in Bradford
    - Supercar inventory / acquisition & sale enquiry info
        │
[ 3. Interactive "V12 Telemetry" (Speed-to-Food Matcher) ]
    - Interactive Speedometer slider:
      • 0-60 MPH (Touring Mode): Specialty Coffee, Karak Chai, Iced Matcha, Mocktails
      • 60-140 MPH (Track Mode): Waffle Balls, Shakes, Sundaes, Cheesecakes
      • 140-220+ MPH (Hypercar Redline): Kunafa Range, 4-Layer Matilda Cakes, Freak Brownie
        │
[ 4. The 3 Core Verticals ]
    • Vertical A: Cars & Collector Diecast Models (1:18, 1:24, 1:64 scale showcase)
    • Vertical B: Specialty Coffee, Karak Chai & Drinks
    • Vertical C: Full 11-Category Dessert Menu (All 104 item headings from Claude artifact)
        │
[ 5. Franchise Sale Engine (The Core Business Goal) ]
    - "Why V12 Carfé?": High-margin hybrid model (Coffee + Desserts + Supercars + Diecast)
    - Full Support: Store design & fit-out, training, supply chain, brand audits
    - Financial Transparency: Franchise entry fee, management fee, marketing levy
    - Interactive Franchise Application Form (10-point qualification)
        │
[ 6. "Work With Us -> Show an Interest" ]
    - Quick intake form for:
      1) Franchise / Investor, 2) Supercar Consignment/Display, 3) Diecast Collector, 4) Pit Crew Career
        │
[ Footer ] -> Logo, Bradford location map, opening hours, legal, socials
```

---

## 5. Complete Menu Taxonomy (Headings Only)

Extracted from the Claude artifact (`GbCf4rWU37x5V8tsnoUbRq`):

```
01. WAFFLE BALLS (17 Items)
    • Ferrari Triple Choc (Choc Lover)
    • AMG Snap (Oh Snap!)
    • Audi RS Oreo (Oreo Crumble)
    • Range Rover Mallow (Mallow Mountain)
    • Bugatti Biscoff (Biscoff Blast)
    • Bentley Berry (Berry Heaven)
    • Porsche Pistachio (Pista La Vista)
    • Dodge Dodgy (The Dodgy One)
    • Ford Flake (Take A Flake)
    • Mini Mint (Minted)
    • Koenigsegg Kinder (Kinder Surprise)
    • Citroen Cinnamon (Sweet Cinnamon)
    • Rolls-Royce Roch-Star (Nutty Roch-Star)
    • Aston All Sorts (All Sorts)
    • Mini Egg Cooper (Mini Egg'd)
    • Two-Seater GT (Sharing Tray)
    • Custom Build GT (Create Your Own Waffle)

02. BROWNIES (11 Items)
    • Ferrari V12 Brownie (Triple Chocolate Brownie)
    • Mercedes Milk Choc (Milk Chocolate Brownie)
    • Rolls-Royce White (White Choc Brownie)
    • Lambo Nutella (Nutella Chocolate Brownie)
    • Bugatti Biscoff Brownie (Biscoff Brownie)
    • Bentley Berry Brownie (Berry Heaven Brownie)
    • Audi RS Oreo Brownie (Oreo Brownie)
    • Koenigsegg Kinder Brownie (Kinder Brownie)
    • Tesla GF Brownie (Gluten Free Brownie)
    • Lamborghini SVJ Freak (Freak Brownie)
    • Custom Tune Brownie (Create Your Own Brownie)

03. SHAKES (19 Items)
    • Cookies N' Creme
    • Bueno Blitz
    • Terry's Treasure
    • Kinderella
    • Lotus Biscoff
    • O-D
    • The Smartest
    • Minted
    • Ferrero Fusion
    • Snickertocker
    • Oh My Daze!
    • Berry Special
    • Honey ILY
    • Traffic Jam
    • Finding Momo
    • You Teasin' Me
    • Mango Shake
    • Pistachio Dream
    • Create Your Own Milkshake

04. SUNDAES (12 Items)
    • Flaked Sundae
    • Bisc-Off Sundae
    • Roch-Star Sundae
    • Fizzy Bottle Sundae
    • Kinder X Kinder Sundae
    • Smartest Sundae
    • Oreo Sundae
    • Strawberry Crush Sundae
    • Honeycomb Sundae
    • Mallow Mallow Sundae
    • Crack Brownie Sundae
    • Create Your Own Sundae

05. CHEESECAKES (9 Items)
    • The OG
    • Oreo & White
    • Biscoff Cheesecake
    • Pistachio Cheesecake
    • Oh Snap!
    • Kinder Heaven
    • The Dodgy One
    • Choc Lover
    • Create Your Own Cheesecake

06. KUNAFA RANGE (6 Items)
    • Kunafa Strawberries
    • Kunafa Brownie
    • Kunafa San Sebastian
    • Kunafa Sundae
    • Kunafa Matilda Cake
    • Create Your Own Kunafa

07. MATILDA AND CRUNCH CAKES (7 Items)
    • Classic Matilda
    • Kinder Matilda
    • Mini Egg Crunch
    • All Sorts Of Crunch
    • Crunch(ie)
    • Kinder Krunch
    • Create Your Own Cake

08. MATCHA (6 Items)
    • Iced White Choc Matcha
    • Iced Blueberry Matcha
    • Iced Strawberry Matcha
    • Iced Banana Bread Matcha
    • Iced Mango Coconut Matcha
    • Iced Kinder Matcha

09. MOCKTAILS (8 Items)
    • Strawberry Mocktail
    • Passion Mocktail
    • Tropical Mocktail
    • Lychee Mocktail
    • Cherry Mocktail
    • Blueberry Mocktail
    • Summer Bliss Mocktail
    • Berry Burst Mocktail

10. OTHER DESSERTS (2 Items)
    • Chocolate Strawberries
    • Create Your Own Dessert

11. PITSTOP SPECIALS (7 Items)
    • McFlurrys
    • Mocha
    • Create Your Own Waffle
    • Chocolate Cake & Custard
    • Gulab Jamun
    • Cookie Dough
    • Karak Chai
```

---

## 6. Implementation Roadmap

### Phase 1: Structure & Styles Foundation
- Set up root folder `c:\Users\admin\Desktop\Abhilash\Onine\V12 Cafe`.
- Implement semantic HTML5 markup (`index.html`).
- Configure `assets/css/style.css` with CSS variables for the 6 brand colors, typography (`Archivo`, `Manrope`), and grid systems.
- Embed Vector SVGs of **Logo 1 (Wordmark)** and **Logo 2/3 (Tachometer Emblem with Dial Ticks)**.

### Phase 2: Parallax Engine & Hero Section
- Build the multi-layer parallax hero section with smooth scroll listener.
- Implement the animated tachometer RPM rev effect.
- Construct the Bradford Supercar showcase & car sales information module.

### Phase 3: Interactive V12 Telemetry & 3-Vertical Showcase
- Build the speed slider (Touring / Track / Hypercar Redline) with real-time food filtering.
- Implement the Diecast Model collector gallery with scale tags (1:18, 1:24, 1:64).
- Render all 11 dessert categories with 104 item headings and category filter chips.

### Phase 4: Franchise Sales & "Show an Interest" Funnels
- Build the Franchise Opportunity section with support timeline and financial breakdown cards.
- Implement the 10-point Franchise Application Form.
- Implement the interactive **Work With Us $\rightarrow$ Show an Interest** multi-channel selector.

### Phase 5: Testing & Review
- Test responsive breakpoints (mobile, tablet, desktop).
- Verify 60fps parallax scrolling and interactive form behaviors.
