import assert from 'assert'
import Holidays from '../src/index.js'

// A Latin letter inside a Cyrillic word looks right but breaks search and sorting
const MIXED_SCRIPT = /[Ѐ-ӿ][A-Za-z]|[A-Za-z][Ѐ-ӿ]/u

describe('#Holiday names', function () {
  it('do not mix Latin and Cyrillic letters in one word', function () {
    const mixed = []
    const countries = Object.keys(new Holidays().getCountries())
    for (const country of countries) {
      const hd = new Holidays(country)
      for (const language of hd.getLanguages()) {
        hd.setLanguages(language)
        for (const { name } of hd.getHolidays(2025)) {
          if (MIXED_SCRIPT.test(name)) mixed.push(`${country} ${language}: ${name}`)
        }
      }
    }
    assert.deepStrictEqual(mixed, [])
  })
})
