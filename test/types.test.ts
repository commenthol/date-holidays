import Holidays, { HolidayRule, type HolidaysTypes } from 'date-holidays';
import { EasterCalendarPlugin } from 'date-holidays-parser/plugins/EasterCalendarPlugin';

type Equal<T, U> = (<V>() => V extends T ? 1 : 2) extends (<V>() => V extends U ? 1 : 2) ? true : false;
const expectType = <T extends true>() => {};

const hd = new Holidays('AD');
const pluginOptions: HolidaysTypes.Options = { plugins: [EasterCalendarPlugin] };
new Holidays('AD', pluginOptions);

const initResult = hd.init('US');
expectType<Equal<typeof initResult, void>>();

const newYearHoliday = hd.isHoliday(new Date('2019-01-01'));
expectType<Equal<typeof newYearHoliday, HolidaysTypes.Holiday[] | false>>();
const februaryHoliday = hd.isHoliday(new Date('2019-02-01'));
expectType<Equal<typeof februaryHoliday, HolidaysTypes.Holiday[] | false>>();

const holidays = hd.getHolidays();
expectType<Equal<typeof holidays, HolidaysTypes.Holiday[]>>();

// #759: `HolidayRule` must stay a type-only export.
// Importing it as a value never worked at runtime, so the compiler must
// reject value usage while type usage continues to work.
const rules = hd.getRules();
expectType<Equal<typeof rules, HolidayRule[]>>();
const rule = rules[0];
expectType<Equal<typeof rule.rule, string>>();
expectType<Equal<typeof rule.name, HolidaysTypes.HolidayOptions['name']>>();
rule.disableIn(2027);
rule.disableIn(2027, 1);
// @ts-expect-error - HolidayRule is not available as a runtime value
new HolidayRule({ rule: '01-01', name: 'New Year' });
// @ts-expect-error - HolidayRule is not available as a runtime value
typeof HolidayRule;
