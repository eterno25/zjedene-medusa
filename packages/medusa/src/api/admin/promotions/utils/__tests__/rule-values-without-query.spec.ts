import { shapeRuleValuesWithoutQuery } from "../rule-values-without-query"

describe("shapeRuleValuesWithoutQuery", () => {
  it("collapses a number rule to its first value as a scalar", () => {
    expect(
      shapeRuleValuesWithoutQuery(
        { id: "customer_account_age_days", field_type: "number" },
        [{ value: "14" }]
      )
    ).toEqual("14")
  })

  it("returns an empty scalar for a number rule with no values", () => {
    expect(
      shapeRuleValuesWithoutQuery(
        { id: "customer_order_count", field_type: "number" },
        []
      )
    ).toEqual("")
  })

  it("labels time rules as HH:MM while keeping the raw minutes as value", () => {
    expect(
      shapeRuleValuesWithoutQuery(
        { id: "current_minutes", field_type: "time" },
        [{ value: "570" }]
      )
    ).toEqual([{ value: "570", label: "09:30" }])
  })

  it("labels static-option rules with their option label", () => {
    expect(
      shapeRuleValuesWithoutQuery(
        { id: "current_day_of_week", field_type: "multiselect" },
        [{ value: "1" }, { value: "0" }]
      )
    ).toEqual([
      { value: "1", label: "Monday" },
      { value: "0", label: "Sunday" },
    ])
  })

  it("falls back to the raw value as label (e.g. free-text city)", () => {
    expect(
      shapeRuleValuesWithoutQuery(
        { id: "city", field_type: "multiselect" },
        [{ value: "Bratislava" }, { value: null }]
      )
    ).toEqual([{ value: "Bratislava", label: "Bratislava" }])
  })
})
