// Count the request independently of the direct download, even when the page closes.
function countDownload(event) {
  if (!event.isTrusted || event.defaultPrevented || event.button > 1) return;
  const link = event.target.closest('a[download], a[href$=".dmg"]');
  if (!link || link.origin !== location.origin) return;
  const version = link.pathname.match(/^\/downloads\/ShotBasket-(\d+\.\d+-\d+)\.dmg$/)?.[1];
  if (version) navigator.sendBeacon?.('https://shotbasket-delivery.shotbasket.workers.dev/download/' + version);
}
document.addEventListener('click', countDownload);
document.addEventListener('auxclick', countDownload);
