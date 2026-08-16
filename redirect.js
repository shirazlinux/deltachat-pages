
function getLanguageFolder() {
  // This branch is the Persian-only site for deltachat.ir
  return 'fa';
}

function getRedirectFile() {
  var metaTag = document.querySelector('meta[http-equiv="refresh"]');
  if (!metaTag) {
    return '';
  }
  var content = metaTag.getAttribute('content') || '';

  var urlMatch = content.match(/url\s*=\s*(?:fa|en)\/([^;]+)/i);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1].trim();
  }

  return '';
}

var newLocation = getLanguageFolder() + '/' + getRedirectFile() + window.location.hash;
window.location.href = newLocation;
