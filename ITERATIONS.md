# Parkside development log

## Gameplay, passes 1–10

| Pass | Change | Verification |
| --- | --- | --- |
| 1 | Added isometric lots, eight ride footprints and terrain boundaries. | Checked overlap, bounds and occupied plots. |
| 2 | Charged for immediate construction and added depreciating sale refunds. | Verified ₹80,000 carousel purchase, ₹72,000 resale and permit return. |
| 3 | Traced walkable paths from the entrance. | Validated the initial network and isolated the gate to check that visits stop. |
| 4 | Made rides individually closable, with standby costs for idle attractions. | Compared visitor forecasts for an open and closed wheel. |
| 5 | Added shop income, garden bonuses and operating costs. | Compared forecasts with and without food stalls. |
| 6 | Added a paid capacity and appeal upgrade plus permit expansion. | Compared the upgraded wheel’s demand with the original. |
| 7 | Introduced a daily clock, monthly settlement and conversion of older saves. | Verified day and month boundaries, cash settlement and a four-ride migration. |
| 8 | Added direct map selection, construction, panning, zooming and multi-tile paving. | Checked projection round trips, drag costs and browser placement. |
| 9 | Connected the management panels to prices, cash, loans, ride controls and undo. | Verified borrow and repayment, ticket elasticity and undo after closing a ride. |
| 10 | Added the session controls, feedback, monthly reports and autosave. | Checked the statement against the forecast and reloaded a saved game. |

## Strategy and replayability, passes 11–15

| Pass | Change | Verification |
| --- | --- | --- |
| 11 | Added attendance, profit and ride variety goals plus free play. | Tested both markets and an empty starting park. |
| 12 | Added holiday and monsoon demand changes with a three-month outlook. | Compared holiday, baseline and monsoon demand. |
| 13 | Added two one-month advertising options with different costs and reach. | Checked spending, attendance and expiry at closing. |
| 14 | Added permanent challenge outcomes and continued play after the deadline. | Verified victory, timeout and free play. A passive starter park originally won both attendance scenarios. City-specific targets now require intervention. |
| 15 | Stored personal bests per city, starting layout and challenge. | Checked the record after a win and simulated 130 months in each city. |

## Graphics, passes 16–20

| Pass | Change | Verification |
| --- | --- | --- |
| 16 | Drew a tiled landscape with winding shores, shaded woodland and paved routes. | Checked the map at phone, tablet and desktop widths. |
| 17 | Drew animated ride models, track supports, gondolas, horses and a travelling train. | Inspected the moving starter rides and catalogue thumbnails. |
| 18 | Added walking visitors, balloons, kiosks, lamps, a fountain and an entrance arch. | Checked guest movement, ride closure and gate visibility. |
| 19 | Added the illustrated toolbar, live placement grid, cash feedback and management drawers. | Placed a carousel, checked the new balance and forecast, then undid it. |
| 20 | Refined the camera, compact controls, high-density rendering and paused redraws. | Checked 390 × 844, 820 × 700 and 1280 × 720. Reframed the wheel and entrance to clear the toolbars. |

## References

The [Forest Frontiers walkthrough transcript](https://www.dailymotion.com/video/x920kb6) covers admission and weather around 09:49, paths and ride operation around 13:33, and scenery around 22:43. The [Classic getting-started guide’s chapter list](https://www.youtube.com/watch?v=uAQ90upnQOQ) calls out admission models, ride placement, path textures and pausing. [Atari’s overview](https://atari.com/products/rollercoaster-tycoon-classic) provided additional context for scenery, management and scenarios. The park layout, interface, icons and Canvas graphics were drawn for this project. No game artwork or video frames are bundled.

## Small park gameplay, passes 21–30

The previous simulation booked a whole month using the closing layout. A player could leave the park alone for 29 days without losing any opportunity. The target for these passes was a complete, profitable month of active play on one carousel.

| Pass | Change | Check |
| --- | --- | --- |
| 21 | Rotate twelve groups and conditions in six-day shifts. Show the next group when planning. | Verified 48 schedule seeds cover all twelve groups and the preview matches the next arrival. |
| 22 | Settle cash, visits and costs five times a month. Carry the settled figures into reports and projections. | Compared 30 individual days against skipping a month. Closing after day six kept the first shift’s guests and income. |
| 23 | Give each ride persistent Gentle, Regular and Turbo settings. Vary guest preferences and animation speed. | Tested Turbo demand and Gentle wear on the same carousel. |
| 24 | Give the player one crew to host, dispatch or service. | Moved the crew between two rides and verified only the last assignment applied. |
| 25 | Estimate waits from demand and capacity, draw queues and offer optional tour bookings. | In the browser a bus raised the wait to 24 minutes. Dispatch brought it to 6, turning an ₹8,500 penalty into a ₹3,500 fee. |
| 26 | Accumulate wear and provide preventive service, downtime and paid emergency repairs. | Forced a worn ride through each route and checked expenses and remaining wear. |
| 27 | Give each visitor group a request and a growing streak bonus. Show rain, evening lighting, party confetti and crew labels on the map. | Met five different requests without expanding. The first school group paid the correct bonus in the browser. |
| 28 | Add a three-balloon search on entrance-connected paths. | Tested payouts, fourth-catch rejection and progress across a save and reload. |
| 29 | Exchange fan points for a parade, workshop or market lasting one shift. | Tested the point cost, expiry, one-special limit and effect of each choice. |
| 30 | Build Pocket Park as a separate one- or two-ride save with a recurring monthly cup. | Verified isolated saves, desktop and phone layouts, and a gold cup with one ride. |

In the opening-month test a passive carousel park earned ₹55,066. The same layout earned ₹1,03,436 with five requests completed and the birthday balloons returned. Both runs used the default ticket price and no bus bookings. These are deterministic simulation checks, not a prediction for every run.
