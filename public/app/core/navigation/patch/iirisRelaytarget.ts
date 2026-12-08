// IIRIS-LEGACY-RELAYTARGET: temporary support for legacy "?relaytarget=" drill-down links.
// Remove this file, its test and every IIRIS-LEGACY-RELAYTARGET usage once all dashboards use
// relative /logs, /messages and /analytics drill-down links.
//
// A relaytarget link (eg. "?relaytarget=logs&relayparams=streams/<id>/search") asks the Iiris frontend
// (the parent window) to drill down to logs, messages or web analytics.
import { locationUtil, urlUtil } from '@grafana/data';

type RelaytargetParams = Record<string, unknown>;

// Builds the message for the Iiris frontend: relayparams is the uri path, and possible url parameters
// in it (after '?') are added as their own keys
export function buildRelaytargetMessage(params: RelaytargetParams): Record<string, unknown> {
  const messageObj: Record<string, unknown> = {
    relaytarget: params.relaytarget,
    relayparams: params.relayparams,
  };
  if (typeof messageObj.relayparams === 'string' && messageObj.relayparams.indexOf('?') > -1) {
    const [uriPath, queryString] = messageObj.relayparams.split('?');
    queryString.split('&').forEach((item) => {
      messageObj[item.split('=')[0]] = item.split('=')[1];
    });
    messageObj.relayparams = uriPath;
  }
  return messageObj;
}

// Sends the drill-down message to the Iiris frontend if the url parameters contain relaytarget
export function sendRelaytargetMessage(params: RelaytargetParams | undefined): boolean {
  if (!params || !params.relaytarget) {
    return false;
  }
  window.top?.postMessage(buildRelaytargetMessage(params), '*');
  return true;
}

// Handles a clicked Grafana link: returns true if it was a relaytarget link and the drill-down message was sent.
// Without this, Grafana would route the link to its home page, which drops the relaytarget parameters.
export function handleIirisRelaytargetLink(href: string): boolean {
  if (href.indexOf('relaytarget=') === -1) {
    return false;
  }
  const strippedHref = locationUtil.stripBaseFromUrl(href);
  if (strippedHref.indexOf('://') > 0) {
    // Link to another site
    return false;
  }
  const queryString = strippedHref.split('?')[1]?.split('#')[0];
  return sendRelaytargetMessage(urlUtil.parseKeyValue(queryString ?? ''));
}
