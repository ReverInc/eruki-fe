# Changelog

This file lists what changed for people who use eruki.walver.dev. Versions follow [SemVer](https://semver.org) prereleases, `1.0.0-alpha.N`. A version ships when a batch of user-visible changes deploys. Changes to docs, tests, CI or repository settings don't get a version of their own.

## 1.0.0-alpha.5

### Catalogue

- Popular web series are listed next to TV series, so Blue Box starts at season 1 and Cyberpunk: Edgerunners has a page (#54).

### Home

- Continue watching keeps a title after an episode ends and offers the next episode, or the next season once it's out. A title you're caught up with waits off the row until something airs (#49).
- A For you row suggests titles close to what this browser has watched or saved. It appears once there are at least four good matches (#51).
- The home hero only offers episodes that are out, and leaves out titles you're caught up with (#53).

### Browse

- One Browse page replaces Search and Seasonal, with filters for genre, theme, season and year. Old Seasonal links open the same season there. Genres and tags on a title page open Browse with that filter (#52).

### Title pages

- A Watch order list shows the whole series, films and specials included, and marks the title you're on. A later season links to the first one (#50).
- Going straight from one title page to another no longer keeps the first title's progress (#48).

## 1.0.0-alpha.4

### Search

- Search sorts by best match by default: exact titles and titles that start with what you typed come first (#36).
- Search results can be narrowed to one genre (#40).

### Title and watch pages

- Each title has one canonical address, so search engines no longer see its English, romaji and slugless addresses as separate pages (#37).
- Title pages describe the title as a TV series for search engines (#43).
- The season on a title page links to that season's list (#42).
- Shift+N and Shift+P go to the next and previous episode (#44). The player shortcuts, T, F, Shift+N and Shift+P, work with focus anywhere on the watch page, not only on the player (#46).

### Library and schedule

- Continue watching shows a finished title again when its next episode has aired, marked "New episode" (#39).
- You can import a library file from Export, in this or another browser. It adds to what you have, and Undo puts it back (#38).
- Clearing History or Saved happens at once and offers Undo, instead of a browser dialog (#45).
- The schedule can show only your shows, the titles in your History or Saved (#41).

## 1.0.0-alpha.3

### Title and watch pages

- The home hero shows only titles that have a banner, so the first slide is no longer a stretched cover. The watch page cover is sharper on high-density screens (#26).
- Episode rows on the title page show a still and a two-line summary when the catalogue has them. From 25 episodes up you can switch between a list and a grid of episode numbers, and past 50 episodes the grid opens first. "Hide spoilers" now works: episodes after your next one blur until you hover or focus them (#27).
- Episode rows with stills stay in one column on wide screens (#28).
- When the server list fails to load, the player says so and asks you to reload, instead of saying no server has the episode (#34).

### Copy

- Interface copy is shorter and more direct. Errors say what failed and what to do next, the error page no longer shows raw error text, and "show" is now "title" throughout. DESIGN.md has a Copy section (#29).
- Numbers group thousands ("1,180 aired"), dates are day first, episode ranges use an en dash, and one episode reads "1 ep". Headings and paragraphs wrap more evenly (#30).

### Interaction

- Removing a title from History or Saved shows an Undo toast, and focus moves to the next item instead of the top of the page. Toasts pause while you hover or focus them, or while the tab is hidden (#31).
- Theater mode keeps keyboard focus inside the player and returns it to the Theater button when you leave. Player shortcuts ignore modifier keys and IME input, and Escape in search keeps what you typed (#32).
- The home page no longer jumps when Continue watching appears. The navigation bar shows only for slow page loads, and the Settings popover grows from its button (#33).

## 1.0.0-alpha.2

### Brand

- The header and footer use a new wordmark. The site has a new favicon, an Apple touch icon and a web app manifest (#6).

### Fixes

- The home hero moves to the next title every 8 seconds. It pauses on hover, on focus or in a hidden tab. It stops after you use the pager, and it doesn't start under reduced motion (#9).
- In theater mode, the player and its exit button sit above the site header at every window size (#10).
- A hero title that wraps to two lines no longer touches the site header (#11).
- The player remembers the server you pick and uses it for later episodes when the title offers that server. On phones, Server 2 can pause when Primary can't (#13).

### Design system

- Spacing uses seven named steps. Sections are 56px apart, or 40px on phones (#14).
- Stacking order uses six named layers. Theater mode now covers the settings popover (#15).
- Hover styles show only on devices that can hover. Small buttons are 44px on touch screens, fields share one focus ring, and disabled controls are 40% opacity everywhere (#16).
- Each text tier is one shade quieter than the tier above it. Blue marks only the main action, progress, focus and the current item (#17).
- Text sizes come from 13 role tokens. Card and row titles are 15px, and the header search field is 16px so iOS doesn't zoom in (#18).
- Corners use three radius steps and full (#19).
- Animations use duration and easing tokens. Under reduced motion, spinners fade instead of turning (#20).
- Page widths come from container tokens. On phones, the watch player stays pinned until the episode list scrolls past, and fields no longer make iOS zoom in (#21).
- Covers are 2:3 and banners are 16:9 everywhere. Loading skeletons match the lists that replace them and tell screen readers that content is loading (#22).

### Repository

- The end-to-end tests match the current pages (#7). The repository has a license, contributor docs and issue templates (#23, #24).

## 1.0.0-alpha.1

- First version under this scheme, after the redesign. The footer shows the version and the commit it was built from (#5).
