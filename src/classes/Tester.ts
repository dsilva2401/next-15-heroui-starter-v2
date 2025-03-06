import { expect } from "chai"

interface TestStruct {
  description: string
  handler: () => Promise<void>
}

export default class Tester {

  _name: string
  _tests: TestStruct[] = []
  _testers: Tester[] = []

  constructor ({ name }: {
    name: string
  }) {
    this._name = name
  }

  get name () {
    return this._name
  }

  addTest (description: string, handler: TestStruct['handler']) {
    this._tests.push({
      description,
      handler
    })
  }

  addTester (tester: Tester) {
    this._testers.push(tester)
  }

  async runTests () {
    if (!!this._tests.length) {
      console.log(`============================`)
      console.log(`*** ${this._name} ***\n`)
      for (const test of this._tests) {
        console.log(`Test: ${test.description}`)
        try {
          await test.handler()
          console.log(`Test passed!`)
        } catch (err) {
          console.log(`Test failed: `+err)
        }
        console.log('')
      }
      console.log(`============================`)
    }
    for (const tester of this._testers) {
      tester.runTests()
    }
  }

  expect (value: any) {
    return expect(value)
  }

}