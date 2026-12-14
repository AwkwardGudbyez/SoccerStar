# SoccerStar changelog

November 30–December 9, 2026 · Dates follow the project's Central Time commit history. Versions 01–51 match the screenshot gallery. Later entries follow the GitHub release history.

## November 30, 2026 · Mobile prototype and first refinements

1. **Version 01 · Mobile training prototype.** Built the dashboard, training plan library, custom plan builder and preview, guided drills with timers, and weekly progress tracking. Players could save a session and log its difficulty and notes.
2. **Version 02 · Progress spacing.** Matched the spacing below **Recent Activity** to the spacing below **This Week**.
3. **Version 03 · Drill demonstration videos.** Added animated demonstrations for all 12 built-in exercises in guided sessions.
4. **Version 04 · SoccerStar branding.** Added the soccer-ball-and-star logo beside the app name and used it for the browser and home-screen icons.
5. **Version 05 · Transparent header logo.** Removed the badge background so the star and ball sit directly against the header.
6. **Version 06 · Multiple and custom training focuses.** Let users combine built-in focuses in a plan and add their own.
7. **Version 07 · Optional warm-up.** Added a shared two-minute warm-up with instructions and a demonstration video.
8. **Version 08 · Plan sorting and management.** Added sorting and controls to mark a plan complete or remove it from the active list. Archived plans could be restored.
9. **Version 09 · Swipe actions.** Replaced visible management buttons on active plan cards with a left swipe that reveals **Mark complete** and **Remove**.
10. **Version 10 · Keep your place in lists.** Preserved scroll position when restoring, completing, removing, sorting, and filtering plans. The archive stayed open when it still contained items.
11. **Version 11 · Dark Mode and Light Mode.** Added a header toggle between two themes that share the same saved training data.
12. **Version 12 · Weekly goal celebration.** Added a congratulations dialog and dashboard message when a user reached the weekly session goal, which initially defaulted to five sessions.
13. **Version 13 · Developer Mode reset.** Added a confirmed reset for session history, weekly progress, saved sessions, and plan statuses on the current browser.
14. **Version 14 · Guided session layout, timer, and sign-out.** Moved the exercise demonstration below the optional warm-up, opened the timer in full screen on start with **Pause** available, and added a local sign-out flow and signed-out welcome screen.
15. **Version 15 · Weekly encouragement.** Added dashboard messages that changed as users progressed toward their weekly goal.
16. **Version 16 · Encouragement near the greeting.** Moved the weekly milestone message to the top of the dashboard, beneath the greeting.
17. **Version 17 · Plan thumbnails and skill levels.** Added focus-based thumbnails to **My Training** and highlighted plan difficulty with badges.
18. **Version 18 · Expandable plan overviews.** Made plan names tappable so users could see a short goal description on the card.
19. **Version 19 · Equipment lists.** Added a plan-specific popup for items such as cones, a wall, or a rebound board. The list leaves out basics such as a ball.
20. **Version 20 · Create plan plus button.** Replaced the text button with a high-contrast plus.
21. **Version 21 · Plus beside the heading.** Moved the plus to the right of the training plan library heading.
22. **Version 22 · View plan contrast.** Increased the visibility of plan-view buttons in both themes.
23. **Version 23 · Solid view buttons.** Strengthened contrast again with solid lime in Dark Mode and deep green in Light Mode.
24. **Version 24 · Workout completion and weekly repeats.** Added a congratulations dialog after logging a finished plan. Plans already trained that week moved down the list and used a muted card background.
25. **Version 25 · Weekly completion checkmark.** Replaced the usual Plans card icon with a checkmark for a plan already trained that week.
26. **Version 26 · Clearer app copy.** Removed redundant headings and clarified estimated training time, browser-local data, drill actions, and what happens when starting a workout would replace a saved session.
27. **Version 27 · Advanced difficulty and color-coded badges.** Added **Advanced** alongside Beginner, Returning, and Intermediate, with a distinct badge color for each level.
28. **Version 28 · Grouped focus checklist.** Put focus checkboxes in one dropdown with separate groups for default and custom focuses.
29. **Version 29 · Beyond the weekly goal.** Counted sessions above the goal and added a dashboard message recognizing the extra training.
30. **Version 30 · Darker Light Mode background.** Deepened the sage background and briefly matched the bottom navigation to it.
31. **Version 31 · Match the top bar.** Applied the page background to the profile and theme-toggle bar and restored the previous bottom navigation styling.
32. **Version 32 · Seamless top bar.** Removed the divider beneath the top bar.
33. **Version 33 · Thin top-bar divider.** Added a solid one-pixel line below the top bar in both themes.

The first screenshot history was published at this point with **81 PNGs across 33 versions** and a downloadable ZIP.

34. **Version 34 · Expanded training thumbnail.** Enlarged and centered the thumbnail below the description when a plan card opened.
35. **Version 35 · Sharper, left-aligned thumbnail.** Moved the expanded image to the left edge of the card and used a higher-resolution source.
36. **Version 36 · Return to plans from Progress.** Added a button to reopen the training plan library after logging a workout.

[View the early screenshot history](https://awkwardgudbyez.github.io/SoccerStar/gallery/#change-01)

## December 2, 2026 · Drills, workout plans, and the GitHub launch

37. **Version 37 · Workout and session terminology.** Used *workout* for a routine users can repeat and *session* for one instance of training.
38. **Version 38 · Separate drills and workouts.** Introduced a standalone **Drills** library for individual exercises and a **Workouts** library for guided sequences of timed drills.
39. **Version 39 · Library subtitles.** Explained on each page how a single drill differs from a workout made up of several drills.
40. **Version 40 · Workout Plans heading.** Renamed the Workouts library to **Workout Plans**.
41. **Version 41 · Plans tab.** Shortened the bottom navigation label to **Plans** and kept **Workout Plans** as the page heading.
42. **Version 42 · Training tab.** Changed **My Training** to **Training** in the page heading and bottom navigation.
43. **Version 43 · Plan card details.** Put the drill count before the duration on Workout Plans cards.
44. **Version 44 · Multi-focus drill filtering.** Let users select several focuses at once in the Drills library.
45. **Version 45 · Custom drills.** Added drill creation and editing with a name, focus, duration, instructions, and optional equipment.
46. **Version 46 · Drill swipe actions.** Gave drill cards the same complete, remove, and restore controls as workout plans.
47. **Version 47 · Shorter return button.** Changed the Progress return button after a workout to **Back to plans**, matching the short **Back to drills** label for drill sessions.
48. **Version 48 · Account settings.** Added display name and position, weekly goals, skill and focus preferences, preferred workout length, timer sound and full-screen options, theme selection, and training data export.
49. **Version 49 · Recommendations.** Added **Recommended drills** and **Recommended plans** sections that use the player's training preferences.
50. **Version 50 · Shared custom focuses.** Made custom focuses available across drill and plan builders, relevant library filters, and training preferences.
51. **Version 51 · Easier workout access and progress by focus.** Moved **Start session** and **Resume session** above the warm-up. Added a weekly breakdown of completed drills by focus, including custom focuses and existing logs.

### GitHub and GitHub Pages

- **GitHub source.** Published the app and its assets as the initial commit on `main`. [Commit `a0bc93d`](https://github.com/AwkwardGudbyez/SoccerStar/commit/a0bc93d)
- **GitHub Pages launch fix.** Added a root entry page that opened the app from `dist/`, resolving the root URL's 404. [Commit `f8b5bc5`](https://github.com/AwkwardGudbyez/SoccerStar/commit/f8b5bc5)
- **App at the repository root.** Moved the app files and asset folders out of `dist/` and removed the redirect. The main GitHub Pages URL now loads the app directly. [Commit `96bedb8`](https://github.com/AwkwardGudbyez/SoccerStar/commit/96bedb8)

[View the later prototype screenshots](https://awkwardgudbyez.github.io/SoccerStar/gallery/#change-37)

## December 7, 2026 · Screenshot gallery updates

- **Expanded screenshot history.** Added 26 new captures for versions 34–51, bringing the gallery and ZIP to **107 PNGs across 51 versions**. The screenshots use sample training data. [Download the PNG archive](https://awkwardgudbyez.github.io/SoccerStar/gallery/soccerstar-screenshots.zip)
- **Gallery on GitHub Pages.** Added the gallery at `gallery/`, with version navigation, a screenshot viewer, the PNG archive, and a link back to the app. The app initially linked to it from the welcome screen and dashboard. [Commit `4bff3b4`](https://github.com/AwkwardGudbyez/SoccerStar/commit/4bff3b4)
- **Gallery inside Developer Mode.** Moved the in-app link to **Account settings → Developer Mode → Screenshot gallery**. [Commit `55eadc2`](https://github.com/AwkwardGudbyez/SoccerStar/commit/55eadc2)

## December 9, 2026 · Drill selection, Clarity, and A/B testing

- **Microsoft Clarity.** Installed Clarity project tag `zqmdek0swl` in the GitHub Pages app and screenshot gallery. [Commit `39cbc49`](https://github.com/AwkwardGudbyez/SoccerStar/commit/39cbc49)
- **Add drills to a generated plan.** Added a checklist for appending built-in or custom drills to a generated sequence. The preview included the added drills and their time. [Commit `0b8864a`](https://github.com/AwkwardGudbyez/SoccerStar/commit/0b8864a)
- **Choose the exact workout drills.** Expanded the builder so users can keep or remove the drills suggested by their selected focuses, add drills from elsewhere in the library, or build a plan entirely from handpicked drills. The preview shows the sequence and updated total duration. [Commit `04a0212`](https://github.com/AwkwardGudbyez/SoccerStar/commit/04a0212)
- **Version A and Version B.** Saved the baseline as `version-a` and tagged the experimental build as `version-b`. Version A keeps **Complete drill** below the timer. Version B puts it above the timer during guided workouts. Added Clarity tracking for creating and completing the same plan. [Commit `fcfe11d`](https://github.com/AwkwardGudbyez/SoccerStar/commit/fcfe11d)
- **Random, persistent assignment.** The main app link now gives each new browser a 50/50 chance of receiving Version A or B and remembers its assignment for return visits. The direct version links still let testers open a specific layout. Clarity records the layout under `soccerstar_version`. [Commit `267e563`](https://github.com/AwkwardGudbyez/SoccerStar/commit/267e563)
- **Completion event and timing.** Renamed the Clarity success event from `workout_plan_created_and_completed` to `completed`. It fires the first time a tester logs the plan they created in the assigned version. The `time_to_complete` tag measures elapsed time from opening the plan builder to logging that same plan, using `0-10s`, `10-30s`, `30-60s`, or `60s+`. Earlier plans without a recorded start time can send `completed` without a timing bucket. [Commit `4c745d1`](https://github.com/AwkwardGudbyez/SoccerStar/commit/4c745d1)

## Project links

- [SoccerStar on GitHub Pages](https://awkwardgudbyez.github.io/SoccerStar/)
- [Version A](https://awkwardgudbyez.github.io/SoccerStar/?version=A) · [Version B](https://awkwardgudbyez.github.io/SoccerStar/?version=B)
- [Screenshot gallery](https://awkwardgudbyez.github.io/SoccerStar/gallery/)
- [GitHub commit history](https://github.com/AwkwardGudbyez/SoccerStar/commits/main/)
