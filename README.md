# CentauriWebUI

Custom LAN dashboard for monitoring and controlling an Elegoo Centauri Carbon printer with live status, file management, camera feed, and direct print controls.

Forked from `voidsshadows/CarbonControl` and adapted for local deployment and day-to-day use.

## Features

- Connect to the printer by IP over the SDCP WebSocket API
- Live status for print progress, temperatures, fans, and lights
- File list with upload, delete, and print actions
- Camera feed panel
- Manual printer discovery support
- LAN-friendly deployment behind a local reverse proxy or direct Node runtime

## Look (teptin nova)

- UI uses the shared Teptin design system "nova" (`Custom apps/teptin-design/nova/`): `/design/nova/nova-boot.js` in `<head>` sets the mode (Auto / Papír / Noc / Růže, shared with the portal), `/design/nova/nova-base.css` is linked at runtime.
- `app/globals.css` also imports `../../teptin-design/nova/nova-base.css` at build time as a fallback. The build therefore needs the `teptin-design` checkout next to this repo.
- `tailwind.config.ts` maps the shadcn colors straight to `--nx-*` tokens (no HSL variables, no `.dark`), radius is 0.

## Deploy on teptin.local

The server builds in place (`/var/www/carboncontrol`, `next start` via `carboncontrol.service`, port `127.0.0.1:18081`):

1. Copy changed files to `/var/www/carboncontrol/` and make sure `/var/www/teptin-design/nova/` exists (the build-time `@import` resolves to `../../teptin-design/nova/`), e.g. sync `Custom apps/teptin-design/nova/` there.
2. `cd /var/www/carboncontrol && NEXT_PUBLIC_BASE_PATH=/carboncontrol npm run build`
3. `chown -R www-data:www-data .next && systemctl restart carboncontrol`
4. Check `curl -k https://teptin.local/carboncontrol`.

## Notes

- This project is not affiliated with Elegoo.
- Some discovery behavior depends on local network constraints and browser limitations.

## License

MIT
