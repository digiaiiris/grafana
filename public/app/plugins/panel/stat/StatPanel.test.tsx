import { FieldConfigSource, getDefaultTimeRange, LoadingState, PanelProps } from '@grafana/data';
import { BigValueColorMode, BigValueGraphMode, BigValueJustifyMode, BigValueTextMode } from '@grafana/schema';

import { StatPanel } from './StatPanel';
import { Options } from './panelcfg.gen';

function createPanel(fieldConfig: FieldConfigSource) {
  const props = {
    data: { series: [], state: LoadingState.Done, timeRange: getDefaultTimeRange() },
    options: {
      reduceOptions: { calcs: ['lastNotNull'], values: false },
      colorMode: BigValueColorMode.Value,
      graphMode: BigValueGraphMode.None,
      justifyMode: BigValueJustifyMode.Auto,
      textMode: BigValueTextMode.Auto,
    },
    fieldConfig,
    replaceVariables: (value: string) => value.replace('$host', 'server1'),
    timeZone: 'utc',
  } as unknown as PanelProps<Options>;

  return new StatPanel(props);
}

describe('StatPanel', () => {
  it('keeps default data links clickable when there is no value', () => {
    const panel = createPanel({
      defaults: { noValue: 'N/A', links: [{ title: 'Details for $host', url: 'http://example.com/$host' }] },
      overrides: [],
    });

    const [value] = panel.getValues();

    expect(value.display.text).toBe('N/A');
    expect(value.hasLinks).toBe(true);
    expect(value.getLinks!()).toEqual([
      expect.objectContaining({ title: 'Details for server1', href: 'http://example.com/server1' }),
    ]);
  });

  it('does not add links to no value display when no links are configured', () => {
    const panel = createPanel({ defaults: { noValue: 'N/A' }, overrides: [] });

    const [value] = panel.getValues();

    expect(value.hasLinks).toBe(false);
    expect(value.getLinks).toBeUndefined();
  });
});
