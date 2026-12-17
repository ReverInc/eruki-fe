# Changelog

This file lists what changed for people who use eruki.walver.dev. Versions follow [SemVer](https://semver.org) prereleases, `1.0.0-alpha.N`. A version ships when a batch of user-visible changes deploys. Changes to docs, tests, CI or repository settings don't get a version of their own.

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
