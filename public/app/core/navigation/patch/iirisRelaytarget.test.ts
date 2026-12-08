// IIRIS-LEGACY-RELAYTARGET: remove together with iirisRelaytarget.ts
import { GrafanaConfig, locationUtil } from '@grafana/data';

import { buildRelaytargetMessage, handleIirisRelaytargetLink } from './iirisRelaytarget';

describe('iirisRelaytarget', () => {
  let postMessage: jest.SpyInstance;

  beforeEach(() => {
    locationUtil.initialize({
      config: { appSubUrl: '/grafana' } as GrafanaConfig,
      getVariablesUrlParams: jest.fn(),
      getTimeRangeForUrl: jest.fn(),
    });
    postMessage = jest.spyOn(window, 'postMessage').mockImplementation(() => {});
  });

  afterEach(() => {
    postMessage.mockRestore();
  });

  it('splits url parameters in relayparams into their own message keys', () => {
    expect(
      buildRelaytargetMessage({
        relaytarget: 'messages/support',
        relayparams: 'search?sDuration=week&sAmount=30',
      })
    ).toEqual({ relaytarget: 'messages/support', relayparams: 'search', sDuration: 'week', sAmount: '30' });
  });

  it('sends the drill-down message for a relative relaytarget link', () => {
    expect(handleIirisRelaytargetLink('?relaytarget=logs&relayparams=streams/abc/search%3Fq%3Dapi%253Adiscount')).toBe(
      true
    );

    expect(postMessage).toHaveBeenCalledWith(
      { relaytarget: 'logs', relayparams: 'streams/abc/search', q: 'api%3Adiscount' },
      '*'
    );
  });

  it('sends the drill-down message for an absolute text panel link to the same Grafana', () => {
    const href = `${window.location.origin}/grafana/?relaytarget=analytics`;

    expect(handleIirisRelaytargetLink(href)).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ relaytarget: 'analytics', relayparams: undefined }, '*');
  });

  it('ignores normal links and links to other sites', () => {
    expect(handleIirisRelaytargetLink('/d/abc/my-dashboard?orgId=2')).toBe(false);
    expect(handleIirisRelaytargetLink('https://other.example.com/?relaytarget=logs')).toBe(false);
    expect(postMessage).not.toHaveBeenCalled();
  });
});
