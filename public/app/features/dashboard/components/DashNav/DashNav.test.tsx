import { screen } from '@testing-library/react';
import { getDashboardModel } from 'test/helpers/getDashboardModel';
import { render } from 'test/test-utils';

import { contextSrv } from 'app/core/core';

import ConnectedDashNav from './DashNav';

jest.mock('app/core/components/AppChrome/AppChromeUpdate', () => ({
  AppChromeUpdate: ({ actions }: { actions: React.ReactNode }) => <div>{actions}</div>,
}));

describe('DashNav dashboard logo', () => {
  const originalTheme = contextSrv.user.theme;

  afterEach(() => {
    contextSrv.user.theme = originalTheme;
  });

  it.each(['light', 'dark'] as const)('shows the dashboard logo in the %s theme', (theme) => {
    contextSrv.user.theme = theme;
    const dashboard = getDashboardModel({ dashboardLogo: '/logo.svg', templating: { list: [] } });

    render(<ConnectedDashNav dashboard={dashboard} title="Dashboard" isFullscreen={false} hideTimePicker={true} />);

    expect(screen.getByRole('img', { name: 'Dashboard logo' })).toHaveAttribute('src', '/logo.svg');
  });

  it('does not render a logo when none is configured', () => {
    const dashboard = getDashboardModel({ templating: { list: [] } });

    render(<ConnectedDashNav dashboard={dashboard} title="Dashboard" isFullscreen={false} hideTimePicker={true} />);

    expect(screen.queryByRole('img', { name: 'Dashboard logo' })).not.toBeInTheDocument();
  });
});
