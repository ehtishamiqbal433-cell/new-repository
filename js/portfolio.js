// Builds a LinkedIn "share" link pointing at this page's live URL.
// LinkedIn's share-offsite endpoint just needs the page URL --
// no API key or app approval required for a simple share button.
const shareUrl = encodeURIComponent(window.location.href);
document.getElementById('linkedinShare').href =
  `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`;
