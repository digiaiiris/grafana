import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { GrafanaConfig, locationUtil } from '@grafana/data';

import { DashboardModel } from '../../state/DashboardModel';

import IirisServiceInfoWikiButton from './IirisServiceInfoWikiButton';

describe('IirisServiceInfoWikiButton', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    locationUtil.initialize({
      config: { appSubUrl: '/grafana' } as GrafanaConfig,
      getVariablesUrlParams: jest.fn(),
      getTimeRangeForUrl: jest.fn(),
    });
    Object.defineProperty(window, 'location', {
      value: { href: '', origin: originalLocation.origin },
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', { value: originalLocation, writable: true });
  });

  function renderButton(serviceInfoWikiUrl: string, serviceInfoWikiUrlIsExternal = false) {
    const dashboard = { serviceInfoWikiUrl, serviceInfoWikiUrlIsExternal } as DashboardModel;
    render(<IirisServiceInfoWikiButton dashboard={dashboard} key="wiki" />);
  }

  it('opens a relative Iiris path inside Iiris so that the frontend drills down', async () => {
    renderButton('/logs/streams/abc/search?q=api');

    await userEvent.click(screen.getByRole('button'));

    expect(window.location.href).toBe('/grafana/logs/streams/abc/search?q=api');
  });

  it('opens an external URL in a new tab', async () => {
    const open = jest.spyOn(window, 'open').mockImplementation(() => null);
    renderButton('https://wiki.example.com/page', true);

    await userEvent.click(screen.getByRole('button'));

    expect(open).toHaveBeenCalledWith('https://wiki.example.com/page', '_blank');
    expect(window.location.href).toBe('');
    open.mockRestore();
  });
});
