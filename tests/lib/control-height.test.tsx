import { render, screen } from '@testing-library/react-native';
import { Button } from '@/registry/marcn/ui/button';
import { Input } from '@/registry/marcn/ui/input';
import { InputGroup, InputGroupButton, InputGroupInput } from '@/registry/marcn/ui/input-group';
import { InputOTP, InputOTPSlot } from '@/registry/marcn/ui/input-otp';
import { Select, SelectTrigger } from '@/registry/marcn/ui/select';
import { Toggle } from '@/registry/marcn/ui/toggle';
import { controlHeight } from '@/registry/marcn/lib/theme';

test('control heights are the documented scale', () => {
  expect(controlHeight).toEqual({ xs: 24, chip: 26, sm: 32, md: 36, lg: 40, xl: 44, '2xl': 48, '3xl': 52, '4xl': 56 });
});

test.each([
  ['default', 36],
  ['sm', 32],
  ['lg', 40],
])('Button %s keeps its height', (size, height) => {
  render(<Button testID="b" size={size as 'default'}>x</Button>);
  expect(screen.getByTestId('b')).toHaveStyle({ height });
});

test('icon Button is 36 square', () => {
  render(<Button testID="b" size="icon">x</Button>);
  expect(screen.getByTestId('b')).toHaveStyle({ height: 36, width: 36 });
});

test.each([
  ['default', 36],
  ['sm', 32],
  ['lg', 40],
])('Toggle %s keeps its height and min width', (size, h) => {
  render(<Toggle testID="t" size={size as 'default'}>x</Toggle>);
  expect(screen.getByTestId('t')).toHaveStyle({ height: h, minWidth: h });
});

test('Input is 36 tall', () => {
  render(<Input testID="i" />);
  expect(screen.getByTestId('i')).toHaveStyle({ height: 36 });
});

test('Select triggers are 36 and 32 tall', () => {
  render(
    <>
      <Select><SelectTrigger testID="d" /></Select>
      <Select><SelectTrigger testID="s" size="sm" /></Select>
    </>,
  );
  expect(screen.getByTestId('d')).toHaveStyle({ height: 36 });
  expect(screen.getByTestId('s')).toHaveStyle({ height: 32 });
});

test('InputGroup is 36 min and its buttons keep 24 and 32', () => {
  render(
    <InputGroup testID="g">
      <InputGroupInput />
      <InputGroupButton testID="xs">a</InputGroupButton>
      <InputGroupButton testID="sm" size="sm">a</InputGroupButton>
      <InputGroupButton testID="ixs" size="icon-xs">a</InputGroupButton>
      <InputGroupButton testID="isr" size="icon-sm">a</InputGroupButton>
    </InputGroup>,
  );
  expect(screen.getByTestId('g')).toHaveStyle({ minHeight: 36 });
  expect(screen.getByTestId('xs')).toHaveStyle({ height: 24 });
  expect(screen.getByTestId('sm')).toHaveStyle({ height: 32 });
  expect(screen.getByTestId('ixs')).toHaveStyle({ height: 24, width: 24 });
  expect(screen.getByTestId('isr')).toHaveStyle({ height: 32, width: 32 });
});

test('OTP slot is 40 square', () => {
  render(<InputOTP maxLength={2}><InputOTPSlot testID="s" index={0} /></InputOTP>);
  expect(screen.getByTestId('s', { includeHiddenElements: true })).toHaveStyle({ width: 40, height: 40 });
});
