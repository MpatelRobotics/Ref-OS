# Rough 3D Model

This is a manual shape editor using existing robot photos as visual references. It does not infer geometry from pixels. There is no AI service, paid generation, CAD upload, GLB upload, new package, or secret. Shared JSON settings use the existing Supabase database allowance.

## Setup

1. Run all of `supabase/robot-rough-models.sql` in the Supabase SQL Editor. It is safe to run again. No existing photos, inspection settings, or records are changed.
2. Publish the web changes through your normal process when ready. No Edge Function deployment or Microsoft Store package is required for this feature.
3. Open Robots, select a team, and expand Rough 3D Model. Choose existing Front, Back, Left, and Right references. Existing Side photos must be assigned Left or Right explicitly. The regular and elimination photo interfaces remain unchanged.
4. Open the viewer and adjust the starting template. Add boxes or cylinders, set dimensions/positions/turn/color, and hide individual parts. Dimensions are relative drawing units, not measurements.
5. Save rough model to share the configuration across the team's event. The model is event/team-wide, including divisions and league sessions; current photo choices depend on the selected Robots view. Unsaved drafts remain only in this browser. Venue mode permits local drafts but not shared Cloud saving.

## Windows CMD

No package installation, key setup, or function deployment commands are needed. Do not set FAL_KEY or add any secret/VITE variable for this feature.

## Manual checks

- Admin: choose an existing front photo, assign a Side photo as Left, edit shapes, and save. Reload; confirm shapes and photo references return. Verify original photos remain unchanged.
- Phone: open the viewer, rotate with one finger, pinch with two, and use zoom/reset buttons. Test Front/Back/Left/Right/Top views, visibility, and Pull apart. The accuracy disclaimer must remain above the viewer.
- Keyboard: focus the scene and use arrow keys and +/-; verify all controls have labels.
- Non-Admin Referee/Inspector/Division Manager: edit and save. Emcee/Judge Advisor: view saved models with editing disabled. Skills Display: no access to Robots or model rows.
- Second event: use the same team number, confirm it has a separate model, and attempt a direct read/write of the first event without membership; RLS must reject it.
- Conflicting saves: edit the same model in two browsers. Save one, then the other; the second should request reload instead of silently overwriting.
- Offline/failed save: disconnect, change shapes, try saving, and verify a readable error. Reopen after reconnecting and confirm the local draft can be restored and saved.
- Add/remove shapes, change sizes/positions, and ensure 40 is the maximum part count. Removing a shape must never remove a photo or team.
- Navigate to Matches, Teams, violation logging, and inspection workflows; no rough-model viewer should appear there and existing behavior should remain unchanged.
- Before opening the rough viewer, confirm the scene module is not requested in the browser network panel. No third-party AI/model network requests should occur.

The initial draft was kept local as requested. On the subsequent deployment request, the SQL was applied, the production build passed, and rollback-only database checks verified Admin saving/loading and rejection of unrelated event access. Browser/phone interaction checks above remain manual. No new package, external AI service, or secret is required.
