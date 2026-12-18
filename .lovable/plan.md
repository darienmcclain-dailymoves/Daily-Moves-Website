

# Add Player Portal Link to Portal Navigation

## What
Add a "Player Portal" link to all navigation locations (desktop sidebar, mobile hamburger menu, mobile sliding nav, and bottom tab bar) so users can easily access `/player-portal` from within the existing portal.

## Changes

### 1. `src/components/portal/PortalNav.tsx`
- Import `Gamepad2` icon from lucide-react
- Add `{ name: "Player Portal", path: "/player-portal", icon: Gamepad2 }` to all role-based nav arrays (freeNavItems, userNavItems, memberNavItems, coachNavItems, adminNavItems) -- place it near the bottom, before Settings for admin

### 2. `src/components/portal/PortalSlidingNav.tsx`
- Import `Gamepad2` icon
- Add Player Portal to the `navItems` array (no role restriction so all users see it)

### 3. `src/pages/portal/PortalLayout.tsx`
- Import `Gamepad2` icon
- Add `{ name: "Player Portal", path: "/player-portal", icon: Gamepad2 }` to the `mobileNavItems` array in the hamburger drawer

