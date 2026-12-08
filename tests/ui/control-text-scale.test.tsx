import { render, screen } from '@testing-library/react-native';
import { Pressable } from 'react-native';
import { Button } from '@/registry/marcn/ui/button';
import { ButtonGroup, ButtonGroupText } from '@/registry/marcn/ui/button-group';
import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxInput, ComboboxTrigger } from '@/registry/marcn/ui/combobox';
import { Input } from '@/registry/marcn/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/marcn/ui/input-group';
import { InputOTP, InputOTPSlot } from '@/registry/marcn/ui/input-otp';
import { PortalHost } from '@/registry/marcn/ui/portal';
import { Select, SelectTrigger, SelectValue } from '@/registry/marcn/ui/select';
import { Text } from '@/registry/marcn/ui/text';
import { Textarea } from '@/registry/marcn/ui/textarea';
import { Toggle } from '@/registry/marcn/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/registry/marcn/ui/toggle-group';
import { CONTROL_MAX_FONT_SCALE } from '@/registry/marcn/lib/theme';

const capped = { maxFontSizeMultiplier: CONTROL_MAX_FONT_SCALE, numberOfLines: 1 };

test('the cap is 1.5', () => {
  expect(CONTROL_MAX_FONT_SCALE).toBe(1.5);
});

test.each([
  ['Button', <Button>label</Button>],
  ['Toggle', <Toggle>label</Toggle>],
  ['ToggleGroupItem', <ToggleGroup type="single"><ToggleGroupItem value="a">label</ToggleGroupItem></ToggleGroup>],
  ['Select trigger', <Select><SelectTrigger><Text>label</Text></SelectTrigger></Select>],
  ['ButtonGroupText', <ButtonGroup><ButtonGroupText>label</ButtonGroupText></ButtonGroup>],
  ['InputGroupAddon', <InputGroup><InputGroupAddon>label</InputGroupAddon><InputGroupInput /></InputGroup>],
  ['ComboboxTrigger', <Combobox items={[]}><ComboboxTrigger><Text>label</Text></ComboboxTrigger></Combobox>],
  ['ComboboxChip', <Combobox items={[]} multiple><ComboboxChips><ComboboxChip value="a">label</ComboboxChip></ComboboxChips></Combobox>],
  ['Button render path', <Button render={<Pressable />}>label</Button>],
  ['Toggle render path', <Toggle render={<Pressable />}>label</Toggle>],
])('%s label is capped and single-line', (_name, ui) => {
  render(<PortalHost>{ui}</PortalHost>);
  const label = screen.getByText('label');
  expect(label.props).toMatchObject({ ...capped, ellipsizeMode: 'tail' });
});

test('Button render function children reach Text with the cap', () => {
  render(<Button render={(props) => <Pressable {...props} />}>label</Button>);
  expect(screen.getByText('label').props).toMatchObject(capped);
});

test('InputOTPSlot characters are capped', () => {
  render(<InputOTP maxLength={4} defaultValue="12"><InputOTPSlot index={0} /></InputOTP>);
  expect(screen.getByText('1', { includeHiddenElements: true }).props).toMatchObject(capped);
});

test('select value stays capped', () => {
  render(<PortalHost><Select><SelectTrigger><SelectValue placeholder="pick" /></SelectTrigger></Select></PortalHost>);
  expect(screen.getByText('pick').props.maxFontSizeMultiplier).toBe(CONTROL_MAX_FONT_SCALE);
});

test('link and inline buttons are not capped', () => {
  render(
    <>
      <Button variant="link">a link</Button>
      <Button size="inline">inline</Button>
    </>,
  );
  for (const text of ['a link', 'inline']) {
    expect(screen.getByText(text).props.maxFontSizeMultiplier).toBeUndefined();
    expect(screen.getByText(text).props.numberOfLines).toBeUndefined();
  }
});

test('a link button inside a capped control stays uncapped', () => {
  render(<Toggle><Button variant="link">a link</Button></Toggle>);
  expect(screen.getByText('a link').props.maxFontSizeMultiplier).toBeUndefined();
});

test('block addons are not capped', () => {
  render(<InputGroup><InputGroupAddon align="block-start">head</InputGroupAddon><InputGroupInput /></InputGroup>);
  expect(screen.getByText('head').props.maxFontSizeMultiplier).toBeUndefined();
});

test('plain Text outside a control is not capped', () => {
  render(<Text>body</Text>);
  expect(screen.getByText('body').props.maxFontSizeMultiplier).toBeUndefined();
  expect(screen.getByText('body').props.numberOfLines).toBeUndefined();
});

test('props on a Text inside a control win', () => {
  render(<Button><Text maxFontSizeMultiplier={3} numberOfLines={2}>label</Text></Button>);
  expect(screen.getByText('label').props).toMatchObject({ maxFontSizeMultiplier: 3, numberOfLines: 2 });
});

test('single-line inputs are capped, textarea is not', () => {
  render(
    <>
      <Input placeholder="one" />
      <Input placeholder="over" maxFontSizeMultiplier={2} />
      <Textarea placeholder="many" />
      <Input placeholder="multi" multiline />
    </>,
  );
  expect(screen.getByPlaceholderText('one').props.maxFontSizeMultiplier).toBe(CONTROL_MAX_FONT_SCALE);
  expect(screen.getByPlaceholderText('over').props.maxFontSizeMultiplier).toBe(2);
  expect(screen.getByPlaceholderText('many').props.maxFontSizeMultiplier).toBeUndefined();
  expect(screen.getByPlaceholderText('multi').props.maxFontSizeMultiplier).toBeUndefined();
});

test('combobox inputs and the otp input are capped', () => {
  render(
    <>
      <Combobox items={[]}><ComboboxInput placeholder="combo" /></Combobox>
      <Combobox items={[]} multiple><ComboboxChips><ComboboxChipsInput placeholder="chips" /></ComboboxChips></Combobox>
    </>,
  );
  expect(screen.getByPlaceholderText('combo').props.maxFontSizeMultiplier).toBe(CONTROL_MAX_FONT_SCALE);
  expect(screen.getByPlaceholderText('chips').props.maxFontSizeMultiplier).toBe(CONTROL_MAX_FONT_SCALE);
});
