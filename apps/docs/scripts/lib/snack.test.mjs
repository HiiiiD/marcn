import { test } from 'node:test';
import assert from 'node:assert/strict';
import { snackDependencies } from './snack.mjs';

const items = [
  { name: 'icon', dependencies: ['lucide-react-native@1.53.0', 'react-native-svg@15.15.4'] },
  { name: 'input-group' },
  { name: 'chart', dependencies: ['victory-native@41.0.0'] },
];

test('versions come from the registry, with Snack overrides and SDK-bundled packages left bare', () => {
  assert.deepEqual(snackDependencies(items, new Set(['icon']), ''), [
    ['lucide-react-native', '0.544.0'],
    ['react-native-svg', null],
  ]);
});

test('packages the example imports directly are included, with the peers their item lists', () => {
  const example = "import { Search } from 'lucide-react-native';\nimport { View } from 'react-native';\nimport { InputGroup } from '@/components/ui/input-group';\nimport x from 'victory-native/lib';";
  assert.deepEqual(snackDependencies(items, new Set(['input-group']), example), [
    ['lucide-react-native', '0.544.0'],
    ['react-native-svg', null],
    ['victory-native', '41.0.0'],
  ]);
});
