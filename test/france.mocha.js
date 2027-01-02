import assert from 'node:assert/strict'
import Holidays from '../src/index.js'

describe("Mother's Day in France", function () {
  const holidays = new Holidays('FR', { languages: 'en' })

  function date (year, calendar = holidays) {
    return calendar.getHolidays(year).find(holiday => holiday.name === "Mother’s Day")?.date
  }

  it('moves to the first Sunday of June when Pentecost falls on the last Sunday of May', function () {
    assert.equal(date(2023), '2023-06-04 00:00:00')
  })

  it('stays on the last Sunday of May when Pentecost falls earlier', function () {
    assert.equal(date(2024), '2024-05-26 00:00:00')
  })

  it('also moves in Guadeloupe, where Pentecost is omitted from the calendar', function () {
    assert.equal(date(2023, new Holidays('GP', { languages: 'en' })), '2023-06-04 00:00:00')
  })
})
