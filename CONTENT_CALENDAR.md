# The Hidden Ledger — Master Content Calendar (10 Long-Form + 20 Standalone Shorts)

All 30 new videos use the **100% free v2 Cinema Documentary engine** (`Playfair Display`, `Inter`, `JetBrains Mono`, procedural D-minor BGM with sidechain ducking, frame-accurate transition SFX, `-14 LUFS` mastering, `faster-whisper` word-synced captions, automated QA report).

---

## Long-Form Documentaries (16:9 `1920x1080`)

| # | Folder | Title | Cloud Render Command |
|---|---|---|---|
| **EP02** | `episodes/ep02-asml-chip-monopoly/longform` | How One Tiny Dutch Company Controls the Entire Microchip Industry | `gh workflow run render-longform.yml -f episode_path=episodes/ep02-asml-chip-monopoly/longform` |
| **EP03** | `episodes/ep03-airport-money-trap/longform` | Why Every Airport Is Designed to Make You Spend Money | `gh workflow run render-longform.yml -f episode_path=episodes/ep03-airport-money-trap/longform` |
| **EP04** | `episodes/ep04-saas-ai-collapse/longform` | The Quiet Collapse of $100/Month Software | `gh workflow run render-longform.yml -f episode_path=episodes/ep04-saas-ai-collapse/longform` |
| **EP05** | `episodes/ep05-diamond-scarcity-illusion/longform` | How One Company Convinced the World Diamonds Are Rare | `gh workflow run render-longform.yml -f episode_path=episodes/ep05-diamond-scarcity-illusion/longform` |
| **EP06** | `episodes/ep06-planned-obsolescence/longform` | Why Modern Products Break Right After the Warranty Ends | `gh workflow run render-longform.yml -f episode_path=episodes/ep06-planned-obsolescence/longform` |
| **EP07** | `episodes/ep07-supermarket-psychology/longform` | The Invisible Psychology Controlling Everything You Buy | `gh workflow run render-longform.yml -f episode_path=episodes/ep07-supermarket-psychology/longform` |
| **EP08** | `episodes/ep08-airline-loyalty-banks/longform` | Airlines Aren't Travel Companies — They're Secret Banks | `gh workflow run render-longform.yml -f episode_path=episodes/ep08-airline-loyalty-banks/longform` |
| **EP09** | `episodes/ep09-container-shipping-empire/longform` | How a Simple Metal Box Built the Modern Global Economy | `gh workflow run render-longform.yml -f episode_path=episodes/ep09-container-shipping-empire/longform` |
| **EP10** | `episodes/ep10-credit-card-rewards-trap/longform` | Who Actually Pays for Your Credit Card Cashback? | `gh workflow run render-longform.yml -f episode_path=episodes/ep10-credit-card-rewards-trap/longform` |
| **EP11** | `episodes/ep11-attention-economy-machine/longform` | How Algorithms Turned Human Attention Into a $600 Billion Asset | `gh workflow run render-longform.yml -f episode_path=episodes/ep11-attention-economy-machine/longform` |

*(EP01 `episodes/ep01-free-apps-trap/longform` is already rendered & published at `https://youtu.be/2d9BsmnQJag`.)*

---

## 20 Independent Standalone Viral Shorts (9:16 `1080x1920`)

Render **5 Shorts simultaneously in parallel** (~5 min per batch, `$0` cost):

### Batch 1 (`gh workflow run render-batch-shorts.yml -f batch=batch-1`)
- `shorts/s01-costco-hotdog-loss-leader` — Why Costco Still Sells a $1.50 Hot Dog
- `shorts/s02-printer-ink-liquid-gold` — Why Printer Ink Costs More Than Human Blood
- `shorts/s03-luxury-brand-burning` — Why Luxury Brands Destroy Unsold Stock
- `shorts/s04-ikea-maze-psychology` — Why IKEA Is Built Like a One-Way Maze
- `shorts/s05-movie-theater-popcorn` — Why Movie Theaters Don't Actually Sell Movies

### Batch 2 (`gh workflow run render-batch-shorts.yml -f batch=batch-2`)
- `shorts/s06-swiss-watch-quartz-crisis` — How a $20 Battery Nearly Killed Swiss Watches
- `shorts/s07-free-shipping-illusion` — The Math Trick Behind "Free Shipping"
- `shorts/s08-mcdonalds-real-estate` — McDonald's Isn't a Burger Company
- `shorts/s09-razors-and-blades-model` — The 120-Year Trap Behind Cheap Razors
- `shorts/s10-bottled-water-markup` — How Tap Water Became a 2,000% Markup Empire

### Batch 3 (`gh workflow run render-batch-shorts.yml -f batch=batch-3`)
- `shorts/s11-dynamic-surge-pricing` — How Apps Quietly Charge You More When You're Desperate
- `shorts/s12-casino-no-clocks-design` — Why Casinos Never Have Clocks or Windows
- `shorts/s13-eyewear-monopoly-luxottica` — Why Every Designer Frame Costs $300
- `shorts/s14-gym-membership-math` — The Dark Math Keeping Cheap Gyms Alive
- `shorts/s15-decoy-pricing-starbucks` — Why the Medium Size Exists Only to Trick You

### Batch 4 (`gh workflow run render-batch-shorts.yml -f batch=batch-4`)
- `shorts/s16-private-label-illusion` — Why Store Brands Come From the Same Factory
- `shorts/s17-subscription-car-features` — Why Cars Now Charge Rent for Heated Seats
- `shorts/s18-ticket-fee-drip-pricing` — How a $40 Concert Ticket Becomes $85 at Checkout
- `shorts/s19-stock-index-trillions` — How Three Companies Control $20 Trillion of Index Funds
- `shorts/s20-undersea-internet-cables` — 99% of the Internet Runs Through Wires Under the Ocean
